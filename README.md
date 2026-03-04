# 출장 여비 계산기 (오프라인 프리셋)

`여비.pdf`와 `규정집.pdf` 기준으로 만든 오프라인 여비 계산기입니다.
실시간 API(TAGO)를 쓰지 않고, 내부 고정 운임표로 시외버스 운임을 계산합니다.

## 핵심 변경

- API 호출 제거 (한도 초과/네트워크 이슈 없음)
- 도착지 목록을 터미널 단위가 아닌 계산 가능한 시/군/광역 노선 프리셋으로 축소
- 경유 허용: 표에 있는 구간을 합산해 최저 경로 운임 자동 계산
- 본청(합천)은 `합천` 출발권역 기준으로 계산
- `tago_city_fares.json`(TAGO 요금표) + `여비.pdf` 규정표를 자동 병합(동일 구간 TAGO 우선)
- 진주 출발권역은 `진주/개양/계양/혁신도시/예하` 인근 터미널을 `진주`로 통합 집계

## 로컬 실행 (macOS/Linux/Windows 공통)

```bash
python3 desktop_launcher.py
```

- 기본 접속: `http://127.0.0.1:4174`
- 브라우저가 자동으로 열립니다.

## Windows `.exe` 빌드

1. Windows에서 이 프로젝트 폴더를 엽니다.
2. `cmd` 또는 PowerShell을 **해당 폴더에서** 실행합니다.
   - `Python >>>` 프롬프트 창(파이썬 셸)에 입력하면 안 됩니다.
3. 아래 명령 중 하나를 입력합니다.

CMD:

```bat
build_windows_exe.bat
```

PATH 문제가 있으면 아래처럼 Python 경로를 고정해서 실행:

```bat
set "PYEXE=C:\Users\Administrator\AppData\Local\Programs\Python\Python314\python.exe"
build_windows_exe.bat
```

PowerShell:

```powershell
.\build_windows_exe.bat
```

또는 `build_windows_exe.cmd`를 더블클릭해도 됩니다.

자동 탐지 오류가 반복되면 강제 경로 스크립트 사용:

```bat
build_windows_exe_force.cmd "C:\Users\Administrator\AppData\Local\Programs\Python\Python314\python.exe"
```

결과물:

- `dist\GCAF_TravelExpense_Offline.exe`
- 폴더명에 공백(예: `gcaf codex`)이 있어도 최신 빌드 스크립트는 절대경로로 처리하므로 그대로 사용 가능합니다.

## 커밋 + PR 워크플로우 (Windows)

브랜치 생성(기본: `codex/work-YYYYMMDD-HHMM`):

```bat
create_pr_branch.cmd
```

원하는 브랜치명으로 생성:

```bat
create_pr_branch.cmd codex/your-topic
```

수정 후:

```bat
git add -A
git commit -m "작업 내용"
push_and_open_pr.cmd
```

- `push_and_open_pr.cmd`는 현재 브랜치를 `origin`으로 push하고 PR 생성 페이지를 브라우저로 엽니다.

### 자주 발생하는 오류

- `내부 또는 외부 명령...`:
  - 현재 폴더가 프로젝트 폴더가 아닐 때 발생합니다.
  - 먼저 `build_windows_exe.bat` 파일이 보이는 폴더로 이동해서 실행하세요.
- `py/python not found`:
  - Python 3.10+ 설치 후, 설치 옵션 `Add Python to PATH` 체크 필요.
  - 최신 `build_windows_exe.bat`는 기본 설치 경로도 자동 탐색합니다.
- Python 3.14 사용 중 실패:
  - 스크립트가 `--pre pyinstaller`를 먼저 시도합니다.
  - 그래도 실패하면 Python 3.12 또는 3.13을 추가 설치 후 다시 실행하세요.
- `WinError 5 액세스 거부`:
  - 이전 exe가 실행 중이라 덮어쓰기를 못한 경우입니다.
  - 최신 스크립트는 자동 종료 후 재빌드합니다.

### exe 동작 확인(진단)

브라우저가 `127.0.0.1:4174`만 뜨고 페이지가 안 열리면, 먼저 아래 파일로 실행 확인:

- `run_offline_windows.bat`

이 파일은 exe 대신 Python 런처로 서버를 띄워 원인 확인이 쉽습니다.

실행파일은 내부에 `index.html`, `styles.css`, `app.js`를 포함해 오프라인으로 동작합니다.
(`tago_city_fares.json` 포함)

## 시외버스 운임 기준 (여비.pdf)

출처:

- `여비.pdf` PAGE 4
- `(1) 지역별 시외버스 운임 비용 참고(2026.01. 기준)`

적용 구간(편도):

- 합천↔창원: 11,400
- 합천↔마산: 10,300
- 합천↔진주: 8,600
- 합천↔김해: 13,700
- 합천↔사천: 12,200
- 창원↔장유: 2,300
- 창원↔진주: 6,500
- 김해↔진주: 8,200
- 김해↔창원(마산): 3,400
- 진주↔장유: 7,200
- 진주↔마산: 5,800

앱은 위 구간을 그래프로 구성해, 경유 포함 최저 편도 요금을 계산한 뒤
왕복/편도 횟수를 곱해 자동 반영합니다.

## 운임 업데이트 방법

운임이 바뀌면 아래만 수정하면 됩니다.

- 파일: `app.js`
- 상수: `REGULATION_FARE_SEGMENTS`

TAGO 시/군/광역 요금표를 갱신하려면:

- 파일: `tago_city_fares.json`
- 형식: `routes` 배열에 `{ from, to, oneWayFare, basis?, source? }`
- 앱은 TAGO 요금표와 규정표를 자동 합산해 노선을 만듭니다.

### TAGO 자동 수집 (2026년 전체)

관리자 PC에서 아래 실행:

```bash
python3 -u update_tago_city_fares.py \
  --start-date 20260101 \
  --end-date 20261231 \
  --output tago_city_fares.json \
  --units-file sigungu_units.json
```

- 출발지는 본청/사업소 권역(합천, 창원, 마산, 김해, 진주) 기준으로 조회됩니다.
- 진주권은 인근 터미널(개양/계양/혁신도시/예하 포함) 데이터를 `진주` 출발로 합산합니다.
- 2026년 전체 날짜를 순회해 수집하고, 동일 노선은 `일반등급 우선 최빈 운임`으로 대표값을 저장합니다.
- 시/군/광역 단위 필터는 `sigungu_units.json`을 사용합니다.

수정 후 앱 재실행 또는 브라우저 강력 새로고침.

## 출발 사업소 프리셋(규정집 반영)

- 본청(합천청사)
- 문화대장간 풀무(창원)
- 경남콘텐츠기업지원센터(김해)
- 경남콘텐츠코리아랩(창원)
- 경남웹툰캠퍼스(진주권)
- 동남아트센터(창원)
- 경남글로벌게임센터(창원/마산)
- 경남이스포츠경기장(진주)
- 경남음악창작소(김해권)
- 경남예술창작지원센터(창원권)

## 기타

- 월별 기록은 브라우저 `LocalStorage`에 저장됩니다.
- 계산 근거 문서는 아래 추출본 참고:
  - `extracted/yeobi_pages.txt`
  - `extracted/regulation_yeobi_section.txt`
