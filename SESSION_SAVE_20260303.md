# GCAF 출장 여비 계산기 저장 상태 (2026-03-03 최신)

## 현재 운영 모드
- **오프라인 프리셋 모드**로 전환 완료
- 실시간 TAGO API 호출 사용 안 함
- 도착지는 터미널 전체 목록이 아니라 **계산 가능한 지역 노선 프리셋** 기반

## 핵심 반영
- `여비.pdf` PAGE 4 `(1) 지역별 시외버스 운임 비용 참고(2026.01)` 기준으로 운임표 내장
- 경유 허용: 표에 있는 구간을 그래프로 구성해 **최저 경로 운임 자동 계산**
- 본청(합천청사) 출발은 `합천` 출발권역 기준
- API 한도초과/네트워크 이슈 영향 제거

## 주요 파일
- 앱 로직: `/Users/rapport/Desktop/gcaf codex/app.js`
- 화면: `/Users/rapport/Desktop/gcaf codex/index.html`
- 실행/빌드 가이드: `/Users/rapport/Desktop/gcaf codex/README.md`
- Windows exe 런처: `/Users/rapport/Desktop/gcaf codex/desktop_launcher.py`
- Windows exe 빌드 스크립트: `/Users/rapport/Desktop/gcaf codex/build_windows_exe.bat`

## 테스트 실행
- 로컬 실행: `python3 desktop_launcher.py`
- 현재 확인된 실행 URL(이번 세션): `http://127.0.0.1:57787`

## Windows exe 빌드
- Windows에서 `build_windows_exe.bat` 실행
- 결과물: `dist\GCAF_TravelExpense_Offline.exe`

## 다음 테스트 체크리스트
1. 출발 사업소 선택
2. `노선 프리셋 새로고침` 클릭
3. 도착 지역/노선 선택 후 `노선 요금 적용`
4. 운임 자동 반영(편도/왕복) 확인
5. `여비 계산` 및 월별 저장 확인
