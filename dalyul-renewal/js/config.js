/* =========================================================
   dalyul — config.js
   ---------------------------------------------------------
   제품명·표기 토큰표입니다. 이 표만 고치면 페이지 카피,
   3D 라벨, 히어로 스펙, 푸터 표기가 함께 바뀝니다.
   (공동대표 간 최종 제품명 확정 전 임시 표기)
   ========================================================= */

window.DALYUL_CONFIG = (function () {
  "use strict";

  var T = {
    COLLECTION_NAME: "만월",
    COLLECTION_NAME_EN: "Manwol",

    SERUM_CODE: "DALYUL SERUM 01",
    SERUM_STEP: "STEP 01",
    SERUM_LABEL: "NIGHT SERUM",
    SERUM_NAME_KO: "달빛 세럼",
    SERUM_NAME_EN: "Moonlight Night Serum",
    SERUM_NAME_JA: "ムーンライト セラム",
    SERUM_SUB: "DALYUL Night Firming Serum",
    SERUM_VOL: "30 mL / 1.01 fl. oz.",

    CREAM_CODE: "DALYUL CREAM 02",
    CREAM_STEP: "STEP 02",
    CREAM_LABEL: "DAILY CREAM",
    CREAM_NAME_KO: "은하수 크림",
    CREAM_NAME_EN: "Milky Glow Daily Cream",
    CREAM_NAME_JA: "ミルキー グロウ クリーム",
    CREAM_SUB: "DALYUL Milky Glow Daily Cream",
    CREAM_VOL: "50 mL / 1.69 fl. oz.",

    DUO_NAME_KO: "만월 세트",
    DUO_NAME_EN: "FULL MOON SET",
    DUO_NAME_JA: "フルムーン セット",
    DUO_SUB: "DALYUL Full Moon Duo",
    DUO_VOL: "30 mL + 50 mL",

    RITUAL_START: "22:00",
    RITUAL_SERUM: "22:05",
    RITUAL_CREAM: "22:10",
    RITUAL_PEAK: "03:00",
    RITUAL_END: "07:00"
  };

  return {
    brand: "DALYUL",
    brandKo: "달율",
    hanja: "月律",
    tagline: "THE RHYTHM OF THE MOON",
    defaultLang: "ko",
    year: 2026,
    tokens: T,

    /* 색 토큰 */
    palette: {
      umbra: "#060708",
      ink: "#0A0B0C",
      moonmilk: "#EDEFF2",
      dust: "#9A9FA8",
      stone: "#5B5E63",
      paper: "#F6F6F6",
      sun: "#FF5A1E",
      aurora: "#7FE3C0"
    },

    /* 제품 — 토큰에서 파생 */
    products: {
      serum: {
        step: T.SERUM_STEP,
        en: T.SERUM_LABEL,
        code: T.SERUM_CODE,
        name: { ko: T.SERUM_NAME_KO, en: T.SERUM_NAME_EN, ja: T.SERUM_NAME_JA },
        sub: T.SERUM_SUB,
        volume: T.SERUM_VOL,
        tone: "black"
      },
      cream: {
        step: T.CREAM_STEP,
        en: T.CREAM_LABEL,
        code: T.CREAM_CODE,
        name: { ko: T.CREAM_NAME_KO, en: T.CREAM_NAME_EN, ja: T.CREAM_NAME_JA },
        sub: T.CREAM_SUB,
        volume: T.CREAM_VOL,
        tone: "white"
      },
      duo: {
        step: "STEP 01 + 02",
        en: "FULL MOON",
        code: "DALYUL 01 + 02",
        name: { ko: T.DUO_NAME_KO, en: T.DUO_NAME_EN, ja: T.DUO_NAME_JA },
        sub: T.DUO_SUB,
        volume: T.DUO_VOL,
        tone: "eclipse"
      }
    },

    /* 성분 궤도 — 3D 궤도와 HTML 카드가 같은 데이터를 씁니다 */
    ingredients: [
      { id: "hpr", label: "HPR 5.0%", full: "Hydroxypinacolone Retinoate" },
      { id: "pdrn", label: "BLACK GINSENG PDRN", full: "Phyto Black Ginseng PDRN" },
      { id: "nia", label: "NIACINAMIDE 2.0%", full: "Niacinamide" },
      { id: "ado", label: "ADENOSINE 0.04%", full: "Adenosine" },
      { id: "nmn", label: "NMN", full: "Nicotinamide Mononucleotide" }
    ],

    /* 밤의 아홉 시간 */
    timeline: [
      { t: T.RITUAL_START, phase: 0.0 },
      { t: T.RITUAL_SERUM, phase: 0.18 },
      { t: T.RITUAL_CREAM, phase: 0.34 },
      { t: T.RITUAL_PEAK, phase: 0.72 },
      { t: T.RITUAL_END, phase: 1.0 }
    ]
  };
})();
