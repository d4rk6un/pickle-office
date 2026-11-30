# DALYUL 달율 — 3D Kinetic Renewal

달율(月律) 공식 사이트의 3D 키네틱 리뉴얼. 빌드 없는 순수 HTML/CSS/ESM JavaScript + Three.js(CDN).

- 라이브: https://d4rk6un.github.io/pickle-office/dalyul-renewal/
- 레퍼런스: https://dalyul.com

> 처음에는 `d4rk6un/pickle-office` 의 하위 경로로 배포합니다(사용자 결정, 2026-11-30).
> 전용 저장소 `d4rk6un/dalyul-renewal` 이 만들어지면 이 폴더를 그대로 옮겨 루트로 배포하면 됩니다.
> 모든 경로는 문서 기준 상대 경로(`css/`, `js/`, `assets/`)라 하위 경로 배포에서도 그대로 동작합니다.

## 구성

| 파일 | 역할 |
| --- | --- |
| `index.html` | 페이지 구조 (KO/EN/JA 텍스트 노드) |
| `css/styles.css` | 타이포그래피·레이아웃·반응형·모션 접근성 |
| `js/config.js` | **제품명·표기 단일 설정 파일** (브랜드, STEP, 서브 네임, 용량, 성분, 타임라인) |
| `js/i18n.js` | 한국어 · English · 日本語 카피와 실시간 전환 |
| `js/scene.js` | Three.js 무대 — 달·제품 보틀(PBR 유리/도자기)·캡 분해·궤도 타이포·성분 궤도·조명·카메라 워킹 |
| `js/kinetic.js` | 스크롤 속도 기반 키네틱 타이포, 섹션 감지, 리빌, 패럴랙스 |
| `js/main.js` | 6막 구성, nightClock(22:00→07:00), 제품 전환, 성분 카드, 모션 토글, 부팅 |
| `assets/*.webp` | 실제 제품 이미지 (serum · cream · set · creamtex) |

## 제품명 바꾸기

`js/config.js` 의 `products` 블록만 수정하면 내비게이션·히어로 전환 스펙·3D 라벨·본문 표기가 함께 바뀝니다.

```js
serum: {
  step: "STEP 01",
  en: "NIGHT SERUM",                                  // 영문 표기
  name: { ko: "달빛 세럼", en: "NIGHT SERUM", ja: "ナイトセラム" },
  sub: "DALYUL Night Firming Serum",                  // 3D 라벨·서브 표기
  volume: "30 mL"
}
```

## 동작

- **히어로**: 3D 세럼 보틀/크림 자를 포인터 시차·드래그·스크롤에 반응해 회전. 제품 전환 시 카메라 워킹과 라이팅(블랙 문 → 화이트 문 → 이클립스) 실시간 전환.
- **궤도 타이포**: 스크롤 속도에 반응하는 3D 텍스트 링 3겹.
- **성분 궤도**: HPR · 흑삼 PDRN · 나이아신아마이드 · 아데노신 · NMN 노드를 클릭/호버하면 3D 궤도와 카드가 함께 반응.
- **밤의 리듬**: 22:00 → 07:00 타임라인과 달의 위상 시각화.
- **접근성**: `MOTION` 토글(자동 저장), `prefers-reduced-motion` 존중, WebGL 미지원 시 정적 이미지 폴백, 키보드 포커스·aria 상태.

## 로컬 실행

ES 모듈 + CDN(importmap) 구조라 파일을 직접 열면 동작하지 않습니다. 정적 서버로 실행하세요.

```bash
python3 -m http.server 8080
# http://localhost:8080
```

## 배포

`main` 브랜치 루트를 GitHub Pages 로 배포합니다. 별도 빌드 단계 없음.
