const STORAGE_KEY = "gcaf-travel-expense-records-v1";

const RULES = {
  inCity: {
    under4Hours: 10000,
    overOrEqual4Hours: 20000,
    officialCarDeduction: 10000
  },
  outCity: {
    perDiemPerDay: 25000,
    mealPerDay: 25000,
    mealDeductionPerProvidedMeal: 8300,
    lodgingCapPerNight: {
      seoul: 100000,
      metro: 80000,
      other: 70000
    }
  }
};

const OFFICE_ORIGINS = [
  {
    id: "hapcheon-hq",
    name: "본청(합천청사)",
    area: "합천",
    originCity: "합천",
    regulationRef: "규정집 p267 (24. 합천 청사 시설 관리 규정)",
    evidence: "합천 청사 시설 관리 규정의 적용 대상"
  },
  {
    id: "changwon-pulmu",
    name: "문화대장간 풀무",
    area: "창원",
    originCity: "창원",
    regulationRef: "규정집 p260 (23. 문화대장간 풀무 관리 및 운영 규정)",
    evidence: "경상남도 창원시 의창구 창원대로번길 3"
  },
  {
    id: "gimhae-content-business-center",
    name: "경남콘텐츠기업지원센터",
    area: "김해",
    originCity: "김해",
    regulationRef: "규정집 p301 (28. 경남콘텐츠기업지원센터 관리 및 운영 규정)",
    evidence: "경상남도 김해시 관동로 일대"
  },
  {
    id: "changwon-content-korealab",
    name: "경남콘텐츠코리아랩",
    area: "창원",
    originCity: "창원",
    regulationRef: "규정집 p337 (30. 경남콘텐츠코리아랩 관리 및 운영 규정)",
    evidence: "경상남도 창원시 성산구 창원대로 524"
  },
  {
    id: "jinju-webtoon-campus",
    name: "경남웹툰캠퍼스",
    area: "진주",
    originCity: "진주",
    regulationRef: "규정집 p355 (31. 경남웹툰캠퍼스 관리 및 운영 규정)",
    evidence: "진주권 운영 거점"
  },
  {
    id: "changwon-dongnam-art-center",
    name: "동남아트센터",
    area: "창원",
    originCity: "창원",
    regulationRef: "규정집 p374 (32. 동남아트센터 관리 및 운영 규정)",
    evidence: "경상남도 창원시 성산구 창원대로 524"
  },
  {
    id: "changwon-global-game-center",
    name: "경남글로벌게임센터",
    area: "창원(마산)",
    originCity: "마산",
    regulationRef: "규정집 p387 (33. 경남글로벌게임센터 관리 및 운영 규정)",
    evidence: "경상남도 창원시 마산합포구 경남대학로 7"
  },
  {
    id: "jinju-esports-stadium",
    name: "경남이스포츠경기장",
    area: "진주",
    originCity: "진주",
    regulationRef: "규정집 p407 (34. 경남이스포츠경기장 관리 및 운영 규정)",
    evidence: "경상남도 진주시 동진로 33"
  },
  {
    id: "gimhae-music-creation",
    name: "경남음악창작소",
    area: "김해",
    originCity: "김해",
    regulationRef: "규정집 p282 (27. 경남음악창작소 관리 및 운영 규정)",
    evidence: "김해권 운영 거점"
  },
  {
    id: "changwon-art-creation",
    name: "경남예술창작지원센터",
    area: "창원권",
    originCity: "창원",
    regulationRef: "규정집 p216 (19. 경남예술창작지원센터 설치 및 운영 규정)",
    evidence: "창원권 출발지 매핑"
  }
];

const BUS_FARE_REFERENCE = "여비.pdf p4 '(1) 지역별 시외버스 운임 비용 참고(2026.01. 기준)'";

const TAGO_CITY_FARE_FILE = "./tago_city_fares.json";

const REGULATION_FARE_SEGMENTS = [
  { from: "합천", to: "창원", oneWayFare: 11400, basis: "연번 1", source: "규정" },
  { from: "합천", to: "마산", oneWayFare: 10300, basis: "연번 2", source: "규정" },
  { from: "합천", to: "진주", oneWayFare: 8600, basis: "연번 3", source: "규정" },
  { from: "합천", to: "김해", oneWayFare: 13700, basis: "연번 4 (합천→마산→김해 참고 포함)", source: "규정" },
  { from: "합천", to: "사천", oneWayFare: 12200, basis: "연번 5", source: "규정" },
  { from: "창원", to: "장유", oneWayFare: 2300, basis: "연번 6", source: "규정" },
  { from: "창원", to: "진주", oneWayFare: 6500, basis: "연번 7", source: "규정" },
  { from: "김해", to: "진주", oneWayFare: 8200, basis: "연번 8", source: "규정" },
  { from: "김해", to: "창원", oneWayFare: 3400, basis: "연번 9 (창원(마산))", source: "규정" },
  { from: "김해", to: "마산", oneWayFare: 3400, basis: "연번 9 (창원(마산))", source: "규정" },
  { from: "진주", to: "장유", oneWayFare: 7200, basis: "연번 10", source: "규정" },
  { from: "진주", to: "마산", oneWayFare: 5800, basis: "연번 11", source: "규정" }
];

const CITY_ALIAS_RULES = [
  ["개양", "진주"],
  ["계양", "진주"],
  ["진주혁신", "진주"],
  ["혁신도시", "진주"],
  ["예하", "진주"]
];

const els = {
  form: document.querySelector("#expenseForm"),
  tripDate: document.querySelector("#tripDate"),
  tripType: document.querySelector("#tripType"),
  destination: document.querySelector("#destination"),
  purpose: document.querySelector("#purpose"),
  inCityFields: document.querySelector("#inCityFields"),
  outCityFields: document.querySelector("#outCityFields"),
  inCityHours: document.querySelector("#inCityHours"),
  inCityOfficialCar: document.querySelector("#inCityOfficialCar"),
  transportType: document.querySelector("#transportType"),
  manualFare: document.querySelector("#manualFare"),
  tripDays: document.querySelector("#tripDays"),
  nights: document.querySelector("#nights"),
  lodgingRegion: document.querySelector("#lodgingRegion"),
  actualLodging: document.querySelector("#actualLodging"),
  providedMeals: document.querySelector("#providedMeals"),
  extraCost: document.querySelector("#extraCost"),
  lodgingProvided: document.querySelector("#lodgingProvided"),
  busLiveFields: document.querySelector("#busLiveFields"),
  loadBusDataBtn: document.querySelector("#loadBusDataBtn"),
  applyBusFareBtn: document.querySelector("#applyBusFareBtn"),
  busLookupStatus: document.querySelector("#busLookupStatus"),
  officeOrigin: document.querySelector("#officeOrigin"),
  officeOriginHint: document.querySelector("#officeOriginHint"),
  destinationTerminal: document.querySelector("#destinationTerminal"),
  routeSearch: document.querySelector("#routeSearch"),
  busTripCount: document.querySelector("#busTripCount"),
  resultEmpty: document.querySelector("#resultEmpty"),
  resultPanel: document.querySelector("#resultPanel"),
  totalAmount: document.querySelector("#totalAmount"),
  breakdownList: document.querySelector("#breakdownList"),
  calcNotes: document.querySelector("#calcNotes"),
  saveRecordBtn: document.querySelector("#saveRecordBtn"),
  monthFilter: document.querySelector("#monthFilter"),
  clearMonthBtn: document.querySelector("#clearMonthBtn"),
  monthTotal: document.querySelector("#monthTotal"),
  recordsBody: document.querySelector("#recordsBody")
};

const state = {
  records: loadRecords(),
  lastResult: null,
  latestBusLookup: null,
  routePresets: [],
  tagoFareSegments: [],
  mergedFareSegments: [...REGULATION_FARE_SEGMENTS],
  fareTableMeta: {
    tagoLoaded: false,
    tagoRouteCount: 0,
    regulationRouteCount: REGULATION_FARE_SEGMENTS.length,
    mergedRouteCount: REGULATION_FARE_SEGMENTS.length,
    tagoUpdatedAt: ""
  }
};

init().catch((error) => {
  console.error("초기화 실패:", error);
  setBusStatus("초기화 중 오류가 발생했습니다. 앱을 다시 실행하세요.", true);
});

async function init() {
  await loadFareTables();
  renderOfficeOptions();
  updateOfficeHint();
  refreshRoutePresets();

  const today = new Date();
  const isoToday = toISODate(today);
  const isoMonth = isoToday.slice(0, 7);
  els.tripDate.value = isoToday;
  els.monthFilter.value = isoMonth;

  updateTripTypeVisibility();
  updateTransportVisibility();
  renderRecords();

  els.tripType.addEventListener("change", updateTripTypeVisibility);
  els.transportType.addEventListener("change", updateTransportVisibility);
  els.form.addEventListener("submit", handleSubmit);
  els.saveRecordBtn.addEventListener("click", saveCurrentResult);
  els.monthFilter.addEventListener("change", renderRecords);
  els.clearMonthBtn.addEventListener("click", clearSelectedMonth);

  els.officeOrigin.addEventListener("change", () => {
    updateOfficeHint();
    refreshRoutePresets();
  });
  els.routeSearch.addEventListener("input", renderRoutePresetOptions);
  els.loadBusDataBtn.addEventListener("click", refreshRoutePresets);
  els.applyBusFareBtn.addEventListener("click", applyPresetBusFare);
  els.busTripCount.addEventListener("change", reapplyLatestFareByTripCount);
}

function renderOfficeOptions() {
  els.officeOrigin.innerHTML = OFFICE_ORIGINS.map((office) => {
    const label = `${office.name} (${office.area})`;
    return `<option value="${office.id}">${escapeHtml(label)}</option>`;
  }).join("");
}

function updateOfficeHint() {
  const office = getSelectedOffice();
  els.officeOriginHint.textContent =
    `규정 근거: ${office.regulationRef} / 소재지: ${office.evidence} / 출발권역: ${office.originCity}`;
}

function updateTripTypeVisibility() {
  const isInCity = els.tripType.value === "inCity";
  els.inCityFields.classList.toggle("hidden", !isInCity);
  els.outCityFields.classList.toggle("hidden", isInCity);
}

function updateTransportVisibility() {
  const isBus = els.transportType.value === "bus";
  els.busLiveFields.classList.toggle("hidden", !isBus);
}

async function loadFareTables() {
  const { segments: tagoSegments, meta } = await loadTagoCityFareSegments();
  const normalizedTago = normalizeFareSegments(tagoSegments, "TAGO");
  const normalizedRegulation = normalizeFareSegments(REGULATION_FARE_SEGMENTS, "규정");

  state.tagoFareSegments = normalizedTago;
  state.mergedFareSegments = mergeFareSegments(normalizedTago, normalizedRegulation);
  state.fareTableMeta = {
    tagoLoaded: normalizedTago.length > 0,
    tagoRouteCount: normalizedTago.length,
    regulationRouteCount: normalizedRegulation.length,
    mergedRouteCount: state.mergedFareSegments.length,
    tagoUpdatedAt: meta.updatedAt || ""
  };
}

async function loadTagoCityFareSegments() {
  try {
    const response = await fetch(`${TAGO_CITY_FARE_FILE}?v=${Date.now()}`, { cache: "no-store" });
    if (!response.ok) {
      return { segments: [], meta: {} };
    }

    const payload = await response.json();
    if (Array.isArray(payload)) {
      return { segments: payload, meta: {} };
    }

    if (payload && Array.isArray(payload.routes)) {
      return { segments: payload.routes, meta: payload.meta || {} };
    }

    return { segments: [], meta: {} };
  } catch (error) {
    return { segments: [], meta: {} };
  }
}

function normalizeFareSegments(segments, defaultSource) {
  return (segments || [])
    .map((item) => {
      const from = normalizeCityName(item.from);
      const to = normalizeCityName(item.to);
      const oneWayFare = Math.max(0, asInteger(item.oneWayFare, 0));
      if (!from || !to || from === to || oneWayFare <= 0) {
        return null;
      }
      return {
        from,
        to,
        oneWayFare,
        basis: cleanText(item.basis) || "",
        source: cleanText(item.source) || defaultSource
      };
    })
    .filter(Boolean);
}

function normalizeCityName(value) {
  const name = cleanText(value);
  if (!name) {
    return "";
  }
  for (const [prefix, normalized] of CITY_ALIAS_RULES) {
    if (name.startsWith(prefix)) {
      return normalized;
    }
  }
  return name;
}

function mergeFareSegments(primarySegments, fallbackSegments) {
  const merged = new Map();

  function upsert(segment, isPrimary) {
    const pair = [segment.from, segment.to].sort((a, b) => a.localeCompare(b, "ko"));
    const key = `${pair[0]}||${pair[1]}`;
    const normalized = {
      from: pair[0],
      to: pair[1],
      oneWayFare: segment.oneWayFare,
      basis: segment.basis,
      source: segment.source,
      isPrimary
    };

    if (!merged.has(key)) {
      merged.set(key, normalized);
      return;
    }

    if (isPrimary) {
      merged.set(key, normalized);
    }
  }

  for (const segment of primarySegments) {
    upsert(segment, true);
  }
  for (const segment of fallbackSegments) {
    upsert(segment, false);
  }

  return Array.from(merged.values());
}

function getEffectiveFareSegments() {
  return state.mergedFareSegments.length
    ? state.mergedFareSegments
    : normalizeFareSegments(REGULATION_FARE_SEGMENTS, "규정");
}

function refreshRoutePresets() {
  const office = getSelectedOffice();
  setBusStatus("노선 프리셋을 불러오는 중입니다...");

  const presets = buildRoutePresets(office.originCity);
  state.routePresets = presets;
  renderRoutePresetOptions();

  if (!presets.length) {
    setBusStatus("선택한 출발권역에서 계산 가능한 노선이 없습니다.", true);
    return;
  }

  const example = presets.slice(0, 3).map((item) => item.destinationCity).join(", ");
  const fareMeta = state.fareTableMeta;
  const sourceText = fareMeta.tagoLoaded
    ? `TAGO ${fareMeta.tagoRouteCount}건 + 규정 보완 포함(총 ${fareMeta.mergedRouteCount}건)`
    : `규정 노선 ${fareMeta.regulationRouteCount}건`;
  const updatedText = fareMeta.tagoUpdatedAt ? ` / TAGO 기준일: ${fareMeta.tagoUpdatedAt}` : "";
  setBusStatus(`노선 프리셋 ${presets.length}건 준비 완료 (예: ${example}) / ${sourceText}${updatedText}`);
}

function renderRoutePresetOptions() {
  if (!state.routePresets.length) {
    els.destinationTerminal.innerHTML = "<option value=\"\">선택 가능한 노선이 없습니다</option>";
    return;
  }

  const searchTerm = cleanText(els.routeSearch.value).toLowerCase();
  const filtered = state.routePresets
    .map((preset, index) => ({ preset, index }))
    .filter(({ preset }) => {
      if (!searchTerm) return true;
      return (
        preset.destinationCity.toLowerCase().includes(searchTerm) ||
        preset.pathCities.join(" ").toLowerCase().includes(searchTerm)
      );
    });

  if (!filtered.length) {
    els.destinationTerminal.innerHTML = "<option value=\"\">검색 결과가 없습니다</option>";
    return;
  }

  els.destinationTerminal.innerHTML = filtered
    .map(({ preset, index }) => {
      const viaText = preset.viaCities.length ? `경유 ${preset.viaCities.join("·")}` : "직통";
      const sourceText = preset.segmentSources?.length ? `출처 ${preset.segmentSources.join("+")}` : "출처 미상";
      const label = `${preset.destinationCity} | 편도 ${formatWon(preset.oneWayFare)} | ${viaText} | ${sourceText}`;
      return `<option value="${index}">${escapeHtml(label)}</option>`;
    })
    .join("");
}

function buildRoutePresets(originCity) {
  const allCities = getAllFareCities();
  const destinations = allCities.filter((city) => city !== originCity);

  const presets = destinations
    .map((destinationCity) => {
      const route = findBestRoute(originCity, destinationCity);
      if (!route) {
        return null;
      }
      return {
        originCity,
        destinationCity,
        oneWayFare: route.oneWayFare,
        pathCities: route.pathCities,
        viaCities: route.pathCities.slice(1, -1),
        segmentBases: route.segmentBases,
        segmentSources: route.segmentSources
      };
    })
    .filter(Boolean)
    .sort((a, b) => {
      if (a.oneWayFare !== b.oneWayFare) {
        return a.oneWayFare - b.oneWayFare;
      }
      return a.destinationCity.localeCompare(b.destinationCity, "ko");
    });

  return presets;
}

function getAllFareCities() {
  const set = new Set();
  for (const segment of getEffectiveFareSegments()) {
    set.add(segment.from);
    set.add(segment.to);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, "ko"));
}

function findBestRoute(originCity, destinationCity) {
  const graph = buildFareGraph();
  if (!graph.has(originCity) || !graph.has(destinationCity)) {
    return null;
  }

  const nodes = Array.from(graph.keys());
  const dist = new Map(nodes.map((node) => [node, Infinity]));
  const prev = new Map();
  const prevEdge = new Map();
  const visited = new Set();

  dist.set(originCity, 0);

  while (visited.size < nodes.length) {
    let current = null;
    let minDistance = Infinity;

    for (const node of nodes) {
      if (visited.has(node)) continue;
      const currentDist = dist.get(node);
      if (currentDist < minDistance) {
        minDistance = currentDist;
        current = node;
      }
    }

    if (!current || minDistance === Infinity) {
      break;
    }

    if (current === destinationCity) {
      break;
    }

    visited.add(current);
    const edges = graph.get(current) || [];
    for (const edge of edges) {
      if (visited.has(edge.to)) continue;
      const nextDistance = minDistance + edge.oneWayFare;
      if (nextDistance < dist.get(edge.to)) {
        dist.set(edge.to, nextDistance);
        prev.set(edge.to, current);
        prevEdge.set(edge.to, edge);
      }
    }
  }

  const totalFare = dist.get(destinationCity);
  if (!Number.isFinite(totalFare)) {
    return null;
  }

  const reversedPath = [destinationCity];
  const segmentBases = [];
  const segmentSources = [];
  let cursor = destinationCity;
  while (cursor !== originCity) {
    const parent = prev.get(cursor);
    if (!parent) {
      return null;
    }
    const edge = prevEdge.get(cursor);
    if (edge?.basis) {
      segmentBases.push(edge.basis);
    }
    if (edge?.source) {
      segmentSources.push(edge.source);
    }
    reversedPath.push(parent);
    cursor = parent;
  }

  return {
    oneWayFare: totalFare,
    pathCities: reversedPath.reverse(),
    segmentBases: Array.from(new Set(segmentBases.reverse())),
    segmentSources: Array.from(new Set(segmentSources.reverse()))
  };
}

function buildFareGraph() {
  const graph = new Map();

  function ensureNode(city) {
    if (!graph.has(city)) {
      graph.set(city, []);
    }
  }

  for (const segment of getEffectiveFareSegments()) {
    ensureNode(segment.from);
    ensureNode(segment.to);

    graph.get(segment.from).push({
      to: segment.to,
      oneWayFare: segment.oneWayFare,
      basis: segment.basis,
      source: segment.source
    });
    graph.get(segment.to).push({
      to: segment.from,
      oneWayFare: segment.oneWayFare,
      basis: segment.basis,
      source: segment.source
    });
  }

  return graph;
}

function applyPresetBusFare() {
  if (els.transportType.value !== "bus") {
    alert("교통수단을 시외버스로 선택한 뒤 사용하세요.");
    return;
  }

  const index = Number(els.destinationTerminal.value);
  if (!Number.isInteger(index) || !state.routePresets[index]) {
    alert("도착 노선을 선택하세요.");
    return;
  }

  const preset = state.routePresets[index];
  const tripCount = Math.max(1, asInteger(els.busTripCount.value, 2));
  const appliedFare = preset.oneWayFare * tripCount;

  els.manualFare.value = String(appliedFare);
  if (!cleanText(els.destination.value)) {
    els.destination.value = preset.destinationCity;
  }

  state.latestBusLookup = {
    originCity: preset.originCity,
    destinationCity: preset.destinationCity,
    pathCities: preset.pathCities,
    viaCities: preset.viaCities,
    oneWayFare: preset.oneWayFare,
    tripCount,
    appliedFare,
    segmentBases: preset.segmentBases,
    segmentSources: preset.segmentSources
  };

  const pathText = formatPath(preset.pathCities);
  const viaText = preset.viaCities.length ? ` (경유: ${preset.viaCities.join(" → ")})` : "";
  setBusStatus(
    `적용 완료: ${pathText}${viaText}, 편도 ${formatWon(preset.oneWayFare)} × ${tripCount}회 = ${formatWon(appliedFare)}`
  );
}

function reapplyLatestFareByTripCount() {
  if (!state.latestBusLookup) {
    return;
  }

  const tripCount = Math.max(1, asInteger(els.busTripCount.value, 2));
  const total = state.latestBusLookup.oneWayFare * tripCount;
  state.latestBusLookup.tripCount = tripCount;
  state.latestBusLookup.appliedFare = total;
  els.manualFare.value = String(total);

  setBusStatus(
    `이동 횟수 변경 반영: 편도 ${formatWon(state.latestBusLookup.oneWayFare)} × ${tripCount}회 = ${formatWon(total)}`
  );
}

function handleSubmit(event) {
  event.preventDefault();

  const common = {
    date: els.tripDate.value,
    destination: cleanText(els.destination.value),
    purpose: cleanText(els.purpose.value),
    type: els.tripType.value
  };

  const calcResult = common.type === "inCity"
    ? calculateInCity(common)
    : calculateOutCity(common);

  state.lastResult = calcResult;
  renderResult(calcResult);
}

function calculateInCity(common) {
  const hours = asNumber(els.inCityHours.value, 0);
  const useOfficialCar = els.inCityOfficialCar.checked;

  const base = hours >= 4 ? RULES.inCity.overOrEqual4Hours : RULES.inCity.under4Hours;
  const finalPerDiem = useOfficialCar
    ? Math.max(0, base - RULES.inCity.officialCarDeduction)
    : base;

  const notes = [];
  notes.push(hours < 4 ? "관내 출장 4시간 미만 기준 적용" : "관내 출장 4시간 이상 기준 적용");
  if (useOfficialCar) {
    notes.push("관용차 이용으로 일비 1만원 감액");
  }

  return {
    ...common,
    labelType: "관내",
    total: finalPerDiem,
    breakdown: [{ label: "관내 일비", value: finalPerDiem }],
    note: notes.join(" / ")
  };
}

function calculateOutCity(common) {
  const transportType = els.transportType.value;
  const manualFare = Math.max(0, asNumber(els.manualFare.value, 0));
  const tripDays = Math.max(1, asInteger(els.tripDays.value, 1));
  const nights = Math.max(0, asInteger(els.nights.value, 0));
  const lodgingRegion = els.lodgingRegion.value;
  const actualLodging = Math.max(0, asNumber(els.actualLodging.value, 0));
  const providedMeals = Math.max(0, asInteger(els.providedMeals.value, 0));
  const extraCost = Math.max(0, asNumber(els.extraCost.value, 0));
  const lodgingProvided = els.lodgingProvided.checked;

  const notes = [];
  let fare = 0;

  if (transportType === "officialCar") {
    fare = 0;
    notes.push("관용차 이용으로 운임 0원 처리");
  } else if (manualFare > 0) {
    fare = manualFare;
    notes.push("운임비 입력값 적용");

    if (transportType === "bus" && state.latestBusLookup) {
      const lookup = state.latestBusLookup;
      const pathText = formatPath(lookup.pathCities);
      const viaText = lookup.viaCities.length ? `, 경유 ${lookup.viaCities.join(" → ")}` : "";
      const basisText = lookup.segmentBases.length
        ? `, 근거 ${BUS_FARE_REFERENCE} (${lookup.segmentBases.join(", ")})`
        : `, 근거 ${BUS_FARE_REFERENCE}`;
      const sourceText = lookup.segmentSources?.length
        ? `, 요금표 출처 ${lookup.segmentSources.join(", ")}`
        : "";

      notes.push(
        `버스 프리셋 반영: ${pathText}${viaText}, 편도 ${formatWon(lookup.oneWayFare)} × ${lookup.tripCount}회${sourceText}${basisText}`
      );
    }
  } else {
    fare = 0;
    notes.push("운임비 미입력");
  }

  const basePerDiem = RULES.outCity.perDiemPerDay * tripDays;
  const perDiem = transportType === "officialCar"
    ? Math.round(basePerDiem * 0.5)
    : basePerDiem;
  if (transportType === "officialCar") {
    notes.push("관용차 규정으로 관외 일비 1/2 감액");
  }

  const mealBase = RULES.outCity.mealPerDay * tripDays;
  const mealDeduction = Math.min(
    mealBase,
    providedMeals * RULES.outCity.mealDeductionPerProvidedMeal
  );
  const meal = mealBase - mealDeduction;

  const capPerNight = RULES.outCity.lodgingCapPerNight[lodgingRegion] ?? RULES.outCity.lodgingCapPerNight.other;
  const lodgingCap = capPerNight * nights;
  let lodging = 0;

  if (lodgingProvided) {
    lodging = 0;
    notes.push("숙박 제공으로 숙박비 0원 처리");
  } else {
    lodging = Math.min(actualLodging, lodgingCap);
    if (actualLodging > lodgingCap) {
      notes.push("숙박비 상한 초과분 제외");
    }
  }

  const total = fare + perDiem + meal + lodging + extraCost;

  return {
    ...common,
    labelType: "관외",
    total,
    breakdown: [
      { label: "교통 운임", value: fare },
      { label: `일비 (${tripDays}일)`, value: perDiem },
      { label: `식비 기본 (${tripDays}일)`, value: mealBase },
      { label: `식비 공제 (${providedMeals}식 × 8,300원)`, value: -mealDeduction },
      { label: "숙박비", value: lodging },
      { label: "기타 경비", value: extraCost },
      { label: `숙박비 상한 (${nights}박 기준)`, value: lodgingCap, hint: true }
    ],
    note: notes.join(" / ")
  };
}

function renderResult(result) {
  els.resultEmpty.classList.add("hidden");
  els.resultPanel.classList.remove("hidden");

  els.totalAmount.textContent = formatWon(result.total);

  const rowHtml = result.breakdown
    .filter((item) => !item.hint || item.value > 0)
    .map((item) => {
      const suffix = item.hint ? " (참고)" : "";
      return `<li>${escapeHtml(item.label)}: <strong>${formatWon(item.value)}</strong>${suffix}</li>`;
    })
    .join("");

  els.breakdownList.innerHTML = rowHtml;
  els.calcNotes.textContent = result.note || "별도 참고사항 없음";
}

function saveCurrentResult() {
  if (!state.lastResult) {
    return;
  }

  const result = state.lastResult;
  const date = result.date || toISODate(new Date());
  const record = {
    id: `${Date.now()}-${Math.floor(Math.random() * 100000)}`,
    date,
    month: date.slice(0, 7),
    type: result.labelType,
    destination: result.destination || "(미입력)",
    total: result.total,
    purpose: result.purpose || ""
  };

  state.records.push(record);
  persistRecords();
  renderRecords();
}

function renderRecords() {
  const month = els.monthFilter.value;
  const visible = state.records
    .filter((record) => !month || record.month === month)
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  if (visible.length === 0) {
    els.recordsBody.innerHTML = "<tr><td colspan=\"4\" class=\"muted\">저장된 기록이 없습니다.</td></tr>";
    els.monthTotal.textContent = formatWon(0);
    return;
  }

  const total = visible.reduce((sum, record) => sum + asNumber(record.total, 0), 0);
  els.monthTotal.textContent = formatWon(total);

  els.recordsBody.innerHTML = visible.map((record) => {
    return `<tr>
      <td>${escapeHtml(record.date)}</td>
      <td>${escapeHtml(record.type)}</td>
      <td>${escapeHtml(record.destination)}</td>
      <td>${formatWon(record.total)}</td>
    </tr>`;
  }).join("");
}

function clearSelectedMonth() {
  const month = els.monthFilter.value;
  if (!month) {
    alert("삭제할 월을 먼저 선택하세요.");
    return;
  }

  const before = state.records.length;
  state.records = state.records.filter((record) => record.month !== month);
  const deleted = before - state.records.length;

  if (deleted === 0) {
    alert("선택한 월에 삭제할 기록이 없습니다.");
    return;
  }

  persistRecords();
  renderRecords();
}

function getSelectedOffice() {
  const selectedId = cleanText(els.officeOrigin.value);
  return OFFICE_ORIGINS.find((item) => item.id === selectedId) || OFFICE_ORIGINS[0];
}

function setBusStatus(message, isError = false) {
  els.busLookupStatus.textContent = message;
  els.busLookupStatus.style.borderColor = isError ? "#d9a4a4" : "#e5d5c4";
  els.busLookupStatus.style.background = isError ? "#fff1f1" : "#fbf7f2";
  els.busLookupStatus.style.color = isError ? "#7d2121" : "#5f6a78";
}

function formatPath(pathCities) {
  return pathCities.join(" → ");
}

function loadRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function persistRecords() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.records));
}

function asNumber(value, fallback) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function asInteger(value, fallback) {
  return Math.trunc(asNumber(value, fallback));
}

function formatWon(value) {
  const num = Number(value) || 0;
  return `${new Intl.NumberFormat("ko-KR").format(num)}원`;
}

function cleanText(text) {
  return (text || "").trim();
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&#39;");
}

function toISODate(date) {
  const offset = date.getTimezoneOffset() * 60000;
  const local = new Date(date.getTime() - offset);
  return local.toISOString().slice(0, 10);
}
