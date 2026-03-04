#!/usr/bin/env python3
import argparse
import collections
import json
import re
from datetime import datetime, timedelta, timezone
from pathlib import Path
import time
from typing import Dict, Iterable, List, Optional, Tuple
from urllib.parse import urlencode
from urllib.request import urlopen

TAGO_BASE = "https://apis.data.go.kr/1613000/SuburbsBusInfoService"
DEFAULT_KEY_FILE = "tago_service_key.txt"
DEFAULT_OUTPUT_FILE = "tago_city_fares.json"
DEFAULT_UNITS_FILE = "sigungu_units.json"
KST = timezone(timedelta(hours=9))

ORIGIN_TERMINAL_GROUPS = {
    "합천": ["NAI5023301"],
    "창원": ["NAI5139301"],
    "마산": ["NAI5135601"],
    "김해": ["NAI5093801"],
    # 진주권은 인근 터미널(개양/계양/혁신도시/예하 포함)을 동일 출발권역으로 묶어 집계한다.
    "진주": [
        "NAI5275901",  # 진주
        "NAI5275902",  # 진주
        "NAI5275903",  # 진주
        "NAI5275907",  # 진주
        "NAI5275908",  # 진주
        "NAI5275910",  # 진주
        "NAI5282202",  # 개양(진주)
        "NAI5283101",  # 진주혁신도시
        "NAI5284701",  # 예하(진주시)
        "NAI5293135",  # 계양
        "NAI5293155",  # 개양(경남)
    ],
}

ALIAS_RULES: List[Tuple[str, str]] = [
    ("동서울", "서울"),
    ("서울남부", "서울"),
    ("서울", "서울"),
    ("부산서부", "부산"),
    ("사상", "부산"),
    ("부산", "부산"),
    ("동대구", "대구"),
    ("서대구", "대구"),
    ("대구", "대구"),
    ("인천", "인천"),
    ("광주", "광주"),
    ("대전", "대전"),
    ("울산", "울산"),
    ("세종", "세종"),
    ("제주", "제주"),
    ("창원", "창원"),
    ("마산", "마산"),
    ("진주", "진주"),
    ("개양", "진주"),
    ("계양", "진주"),
    ("진주혁신", "진주"),
    ("혁신도시", "진주"),
    ("예하", "진주"),
    ("김해", "김해"),
    ("합천", "합천"),
    ("사천", "사천"),
    ("통영", "통영"),
    ("거제", "거제"),
    ("거창", "거창"),
    ("남해", "남해"),
    ("밀양", "밀양"),
    ("산청", "산청"),
    ("의령", "의령"),
    ("창녕", "창녕"),
    ("함안", "함안"),
    ("함양", "함양"),
    ("고성", "고성"),
    ("양산", "양산"),
    ("장유", "장유"),
    ("고양", "고양"),
    ("수원", "수원"),
    ("성남", "성남"),
    ("안양", "안양"),
    ("부천", "부천"),
    ("안산", "안산"),
    ("용인", "용인"),
    ("평택", "평택"),
    ("시흥", "시흥"),
    ("화성", "화성"),
    ("의정부", "의정부"),
    ("파주", "파주"),
    ("춘천", "춘천"),
    ("원주", "원주"),
    ("강릉", "강릉"),
    ("속초", "속초"),
    ("삼척", "삼척"),
    ("청주", "청주"),
    ("충주", "충주"),
    ("제천", "제천"),
    ("천안", "천안"),
    ("아산", "아산"),
    ("공주", "공주"),
    ("논산", "논산"),
    ("전주", "전주"),
    ("군산", "군산"),
    ("익산", "익산"),
    ("남원", "남원"),
    ("목포", "목포"),
    ("순천", "순천"),
    ("여수", "여수"),
    ("광양", "광양"),
    ("나주", "나주"),
    ("포항", "포항"),
    ("경주", "경주"),
    ("구미", "구미"),
    ("안동", "안동"),
    ("문경", "문경"),
]

BLOCK_WORDS = [
    "역",
    "병원",
    "학교",
    "초",
    "중",
    "고",
    "대학",
    "휴게소",
    "휴게",
    "IC",
    "TG",
    "읍",
    "면",
    "리",
    "동",
    "사거리",
    "삼거리",
    "마을",
    "아파트",
    "입구",
    "공단",
    "정류장",
    "정류소",
    "가든",
]


def call_tago(service_key: str, operation: str, retry: int = 3, sleep_sec: float = 0.2, **params) -> Dict:
    query = {"serviceKey": service_key, "_type": "json", **params}
    url = f"{TAGO_BASE}/{operation}?{urlencode(query)}"
    last_error: Optional[Exception] = None
    for _ in range(max(1, retry)):
        try:
            raw = urlopen(url, timeout=30).read()
            return json.loads(raw.decode("utf-8"))
        except Exception as error:  # noqa: BLE001
            last_error = error
            time.sleep(sleep_sec)
    if last_error is not None:
        raise last_error
    raise RuntimeError("TAGO call failed")


def normalize_destination(raw_name: str, allowed_units: set) -> Optional[str]:
    name = raw_name.strip()
    if not name:
        return None

    name = re.sub(r"\(.*?\)", "", name).strip()
    name = re.sub(r"(시외버스터미널|시외터미널|버스터미널|터미널|종합)$", "", name).strip()
    if not name:
        return None

    for prefix, normalized in ALIAS_RULES:
        if name.startswith(prefix):
            return normalized

    if re.search(r"[0-9/.,]", name):
        return None
    if any(word in name for word in BLOCK_WORDS):
        return None
    if len(name) < 2 or len(name) > 6:
        return None
    if not re.fullmatch(r"[가-힣]+", name):
        return None
    if name not in allowed_units:
        return None
    return name


def load_allowed_units(units_file: Path) -> set:
    if not units_file.exists():
        raise FileNotFoundError(f"units file not found: {units_file}")
    payload = json.loads(units_file.read_text(encoding="utf-8"))
    bare = payload.get("bare_names", [])
    if not isinstance(bare, list):
        raise ValueError("sigungu_units.json bare_names must be a list")
    return {str(x).strip() for x in bare if str(x).strip()}


def iter_route_items(service_key: str, dep_terminal_id: str, dep_date: str) -> Iterable[Dict]:
    page_no = 1
    num_rows = 500

    while True:
        payload = call_tago(
            service_key,
            "getStrtpntAlocFndSuberbsBusInfo",
            depTerminalId=dep_terminal_id,
            depPlandTime=dep_date,
            numOfRows=num_rows,
            pageNo=page_no,
        )

        response = payload.get("response", {})
        header = response.get("header", {})
        result_code = str(header.get("resultCode", ""))
        if result_code != "00":
            break

        body = response.get("body", {})
        if not isinstance(body, dict):
            break

        total_count = int(body.get("totalCount", 0) or 0)
        items_wrapper = body.get("items", {})
        if not isinstance(items_wrapper, dict):
            break

        items = items_wrapper.get("item", [])
        if isinstance(items, dict):
            items = [items]
        if not isinstance(items, list):
            break

        if not items:
            break

        for item in items:
            yield item

        if page_no * num_rows >= total_count:
            break
        page_no += 1


def iter_dates(start_date: str, end_date: str) -> Iterable[str]:
    start = datetime.strptime(start_date, "%Y%m%d")
    end = datetime.strptime(end_date, "%Y%m%d")
    cursor = start
    while cursor <= end:
        yield cursor.strftime("%Y%m%d")
        cursor += timedelta(days=1)


def choose_mode(counter: "collections.Counter[int]") -> int:
    # Higher frequency first; tie-break by higher fare to avoid underestimating official reimbursement.
    return sorted(counter.items(), key=lambda kv: (-kv[1], -kv[0]))[0][0]


def build_city_fares(service_key: str, start_date: str, end_date: str, allowed_units: set) -> Dict:
    pair_stats: Dict[Tuple[str, str], Dict] = {}
    raw_counts: Dict[str, int] = {origin: 0 for origin in ORIGIN_TERMINAL_GROUPS}
    normalized_counts: Dict[str, int] = {origin: 0 for origin in ORIGIN_TERMINAL_GROUPS}
    date_count = 0

    all_dates = list(iter_dates(start_date, end_date))
    total_dates = len(all_dates)

    for idx, dep_date in enumerate(all_dates, start=1):
        if idx == 1 or idx % 7 == 0 or idx == total_dates:
            print(f"[INFO] collecting {dep_date} ({idx}/{total_dates})")
        date_count += 1
        for origin_city, dep_terminal_ids in ORIGIN_TERMINAL_GROUPS.items():
            for dep_terminal_id in dep_terminal_ids:
                for item in iter_route_items(service_key, dep_terminal_id, dep_date):
                    raw_counts[origin_city] += 1

                    raw_destination = str(item.get("arrPlaceNm", "")).strip()
                    destination_city = normalize_destination(raw_destination, allowed_units)
                    if not destination_city or destination_city == origin_city:
                        continue

                    charge = int(item.get("charge") or 0)
                    if charge <= 0:
                        continue

                    normalized_counts[origin_city] += 1
                    grade = str(item.get("gradeNm", "")).strip()
                    key = tuple(sorted([origin_city, destination_city]))
                    stats = pair_stats.setdefault(
                        key,
                        {
                            "from": key[0],
                            "to": key[1],
                            "charge_counter_all": collections.Counter(),
                            "charge_counter_general": collections.Counter(),
                            "sample_basis": None,
                        },
                    )
                    stats["charge_counter_all"][charge] += 1
                    if "일반" in grade:
                        stats["charge_counter_general"][charge] += 1
                    if not stats["sample_basis"]:
                        stats["sample_basis"] = (
                            "TAGO getStrtpntAlocFndSuberbsBusInfo "
                            f"dep={origin_city}:{dep_terminal_id} arr={raw_destination} "
                            f"date={dep_date} grade={grade or '-'}"
                        )

    routes: List[Dict] = []
    for _, stats in pair_stats.items():
        chosen_counter = stats["charge_counter_general"] or stats["charge_counter_all"]
        chosen_fare = choose_mode(chosen_counter)
        routes.append(
            {
                "from": stats["from"],
                "to": stats["to"],
                "oneWayFare": chosen_fare,
                "basis": stats["sample_basis"] or "TAGO annual aggregation",
                "source": "TAGO",
            }
        )

    routes.sort(key=lambda x: (x["from"], x["to"]))

    return {
        "meta": {
            "source": "TAGO 시/군/광역 단위 요금표(자동 수집)",
            "updatedAt": datetime.now(KST).strftime("%Y-%m-%d %H:%M:%S"),
            "queryDateRange": f"{start_date}-{end_date}",
            "note": (
                "2026년 전체 조회 집계값(일반등급 우선 최빈 운임). "
                "앱에서 규정 운임표와 자동 합산하며 동일 구간은 TAGO 우선. "
                "진주권(개양/계양/혁신도시/예하 포함)은 진주 출발권역으로 통합 집계."
            ),
            "origins": ORIGIN_TERMINAL_GROUPS,
            "rawItemCountByOrigin": raw_counts,
            "normalizedItemCountByOrigin": normalized_counts,
            "dateCount": date_count,
            "routeCount": len(routes),
        },
        "routes": routes,
    }


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Update city-level TAGO fare table")
    parser.add_argument("--key-file", default=DEFAULT_KEY_FILE, help="TAGO service key file path")
    parser.add_argument("--output", default=DEFAULT_OUTPUT_FILE, help="output json path")
    parser.add_argument("--units-file", default=DEFAULT_UNITS_FILE, help="sigungu unit list json path")
    parser.add_argument("--start-date", default="20260101", help="start date YYYYMMDD")
    parser.add_argument("--end-date", default="20261231", help="end date YYYYMMDD")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    key_path = Path(args.key_file)
    out_path = Path(args.output)
    units_path = Path(args.units_file)

    if not key_path.exists():
        print(f"[ERROR] key file not found: {key_path}")
        return 1

    service_key = key_path.read_text(encoding="utf-8").strip()
    if not service_key:
        print(f"[ERROR] key file is empty: {key_path}")
        return 1

    allowed_units = load_allowed_units(units_path)
    result = build_city_fares(service_key, args.start_date, args.end_date, allowed_units)
    out_path.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[OK] wrote {out_path} (routes={result['meta']['routeCount']})")
    print(
        f"[INFO] queryDateRange={result['meta']['queryDateRange']} "
        f"dateCount={result['meta']['dateCount']} updatedAt={result['meta']['updatedAt']}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
