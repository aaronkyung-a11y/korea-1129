# 1129일

1950년 6월 25일부터 1953년 7월 27일까지, 6·25 전쟁을 열세 장으로 걷는 1인칭 캠페인 게임. 수첩 한 권과 거기서 찢어 준 종이가 아홉 사람의 손을 거친다. 브라우저에서 바로 열리고, 홈 화면에 설치하면 앱처럼 쓴다.

**https://aaronkyung-a11y.github.io/korea-1129/**

| 장 | 때와 곳 | 하는 일 |
|---|---|---|
| 1. 새벽 네 시 | 1950. 6. 25, 춘천 소양강 | 참호 방어, 57mm 대전차포, 피란민과 다리 철수 |
| 2. 포탄 백 발 | 1950. 6. 25 밤, 대한해협 | 백두산함의 3인치 포로 무장 수송선과 맞서기 |
| 3. 주먹밥 두 개 | 1950. 8, 다부동 328고지 | 야간 방어, 새벽 정상 탈환 |
| 4. 사흘 치 식량 | 1950. 9. 14, 경북 영덕 장사리 | 좌초한 배에서 밧줄을 따라 상륙, 토치카, 7번 국도, 200고지 |
| 5. 만조 | 1950. 9. 15, 인천 적색 해안 | 상륙정, 해변 돌격, 공장 지대, 언덕 |
| 6. 태극기 | 1950. 9. 27, 서울 중앙청 | 큰길과 뒷길 시가전, T-34, 태극기 게양 |
| 7. 선교리의 지붕 | 1950. 10. 19, 평양 대동강 남쪽 | 전차 네 대를 따라가는 시가지 진격, 아파트 지붕의 기관총, 대동교 |
| 8. 영하 삼십 도 | 1950. 11. 27, 장진호 유담리 | 추위와 야습, 포위 돌파 |
| 9. 마지막 부두 | 1950. 12, 함경남도 흥남 | 마지막 줄의 밤, 피란민 아이 찾기, 부두 폭파 |
| 10. 동그라미 안 | 1951. 2, 양평 지평리 | 에워싸인 마을 방어, 낙하산 보급품, 남쪽 고지 |
| 11. 새벽 두 시 | 1951. 6, 양구 도솔산 | 낮 공격, 총을 쏘지 않는 야습, 정상 |
| 12. 삼구오 | 1952. 10, 백마고지 | 돌격, 벙커, 포격 요청 |
| 13. 이십이 시 | 1953. 7. 27, 중부 전선 | 총 없이 명령서를 들고 뛰기 |

## 조작

| | 터치 | 자판과 마우스 |
|---|---|---|
| 이동 · 시점 | 왼쪽을 끈다 · 오른쪽을 끈다 | WASD · 마우스 |
| 달리기 | 스틱을 위로 끝까지 | Shift |
| 사격 · 조준 | 오른쪽 단추. 간편 사격을 켜면 겨눌 때 저절로 쏜다 | 왼쪽 클릭 · 오른쪽 클릭 |
| 장전 · 수류탄 · 붕대 | 단추 | R · G · F |
| 앉기 · 뛰어넘기 | 단추 | C · 스페이스 |
| 백병전 | 적이 가까우면 뜨는 빨간 단추 | V |
| 상호작용 · 무기 바꾸기 | 가까이 가면 뜨는 단추 · 단추 | E · Q |

## 사실과 지어낸 것

전투의 날짜·부대·장소, 정전 시각, 인명 피해 합계는 자료를 따랐다. 지형과 거리, 적의 수, 싸움의 세부는 게임에 맞게 줄이고 바꾸었다. 인천 적색 해안은 실제로는 돌로 쌓은 해벽이었고, 게임에서는 모래톱과 무너진 해벽으로 바꾸었다. 등장인물과 대사는 모두 지어낸 것이다. 평양 시가전의 자세한 기록은 찾지 못해, 지붕의 기관총과 T-34와의 싸움은 지어낸 장면이다. 흥남의 밤 싸움과 아이 찾기, 지평리의 보급품 나르기, 도솔산의 보초 셋도 지어낸 장면이다. 대한해협 장의 끝에 적은 전병익, 김창학 두 분은 실제 전사자다.

## 폴더

- `index.html` 게임(만들어진 파일), `sw.js` 오프라인 저장, `manifest.webmanifest` 앱 정보
- `lib/` three.js r160(MIT), `fonts/` 송명·나눔손글씨 펜·IBM Plex Sans KR에서 쓰는 글자만 담은 것(OFL)
- `assets/` 사람(얼굴 열여섯, 옷, 손)과 사진 질감. 사람은 MakeHuman 인체 자료와 피부 사진(CC0, npm `ara3d-data` 1.4.0, files.makehumancommunity.org), 벽·나무·쇠·천은 ambientCG(CC0) 사진, 하늘·땅·나무·풀·바위·소품은 Poly Haven(CC0) 사진과 스캔을 고쳐 만들었다. 옷 주름과 연기·불·폭발은 직접 셈해 만들었다(`dev/assets-tools/drape.py`, `dev/assets-tools/fx/`). 걸음과 서 있는 몸짓은 CMU 모션 캡처 자료에서 뽑아 옮겼다(`dev/assets-tools/moc/`). The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. 몸의 틈에 지는 그늘은 `dev/assets-tools/ao/`에서 구웠다. 표정은 MakeHuman 얼굴 근육 자료(faceunits01, CC0)를 섞었다. 재장전 소리는 OpenGameArt에 CC0로 공개된 녹음(BMacZero의 Gun Reload Sound Effects, Handgun Reload Sound Effect, Equipment Clicks II·III, Gun reload sounds, 100 CC0 metal and wood SFX, 80 CC0 RPG SFX)을 잘라 겹쳐 만들었다(`dev/assets-tools/snd/`). 폭발과 포성도 같은 곳의 CC0 녹음(Chunky Explosion, Explosions(compufox), 25 CC0 bang / firework SFX, Battle at sea, Cannon fire, Tiny Naval Battle Sounds Set, Explosion somewhere far, 100 CC0 SFX #2)을 겹쳤고, 떨어지는 휘파람은 셈해서 만들었다. 실제 인물을 본뜬 얼굴은 없다
- `dev/` 소스와 만드는 도구. `dev/assets-tools/`는 `assets/`를 만든 스크립트. `python3 dev/build_pwa.py dev/src dev/pwa .`
- `versions/` 버전별 화면, `CHANGELOG.md` 변경 기록
