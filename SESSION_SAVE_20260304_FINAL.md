# SESSION SAVE (2026-03-04 Final)

## 현재 상태 요약
- 앱은 오프라인 운임 계산 방식이며 `tago_city_fares.json` + 규정 운임을 병합해 사용.
- 진주권은 인근 터미널(개양/계양/혁신도시/예하 포함)을 `진주` 권역으로 정규화.
- 도착지 프리셋은 시/군/광역 단위로 유지(정류소 전체 나열 방지).
- 런처는 오프라인 로컬 서버 방식(`127.0.0.1`)으로 동작.

## 이번 최종 보강
- Windows 빌드 스크립트가 **공백 경로**에서도 동작하도록 절대경로로 패키징:
  - `build_windows_exe.bat`
  - `build_windows_exe_force.cmd`
- Python 자동 탐지 실패 시 강제 Python 경로로 빌드 가능한 우회 스크립트 유지:
  - `build_windows_exe_force.cmd "C:\...\python.exe"`

## Windows 빌드 권장 명령
```bat
cd /d "C:\Users\Administrator\Desktop\gcaf codex"
build_windows_exe_force.cmd "C:\Users\Administrator\AppData\Local\Programs\Python\Python314\python.exe"
```

## 산출물
- `dist\GCAF_TravelExpense_Offline.exe`

## 참고
- TAGO 2026 전체 재수집이 필요하면:
```bat
"C:\Users\Administrator\AppData\Local\Programs\Python\Python314\python.exe" -u update_tago_city_fares.py --start-date 20260101 --end-date 20261231 --output tago_city_fares.json --units-file sigungu_units.json
```
