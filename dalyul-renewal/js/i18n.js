/* =========================================================
   i18n.js — KO / EN / JA 실시간 전환
   ========================================================= */
(function () {
  "use strict";

  var CFG = window.DALYUL_CONFIG;
  var P = CFG.products;

  var DICT = {
    ko: {
      "a11y.skip": "본문으로 바로가기",
      "loader.text": "달이 뜨는 중",
      "nav.ritual": "밤의 아홉 시간",
      "nav.serum": "세럼",
      "nav.cream": "크림",
      "nav.moon": "만월",
      "ui.motion": "MOTION",
      "ui.motionOn": "모션 켜짐",
      "ui.motionOff": "모션 꺼짐",
      "ui.scroll": "SCROLL",
      "ui.drag": "끌어서 돌려 보세요",

      "act1.eyebrow": "月律 — RHYTHM",
      "act1.title": "달의 리듬으로, 다시 빛나다",
      "act1.sub": "22:00, 달이 뜨는 시간에 시작되는 두 단계의 밤 루틴.",
      "act1.cta1": "밤의 아홉 시간",
      "act1.cta2": "제품 보기",

      "act2.eyebrow": "THE NINE HOURS",
      "act2.title": "밤의 아홉 시간",
      "act2.sub": "22:00 달이 뜨고, 03:00 가장 깊은 밤, 07:00 만월의 아침. 피부는 그 사이에 조용히 다음 날을 준비합니다.",
      "act2.clocknote": "지금의 밤",
      "act2.s0": "달이 뜨는 시간",
      "act2.s1": "달빛 세럼",
      "act2.s2": "은하수 크림",
      "act2.s3": "가장 깊은 밤",
      "act2.s4": "만월의 아침",
      "act2.t0": "달이 뜨는 시간",
      "act2.t1": "달빛 세럼",
      "act2.t2": "은하수 크림",
      "act2.t3": "가장 깊은 밤",
      "act2.t4": "만월의 아침",
      "act2.d0": "하루를 닫고, 밤의 리듬을 켭니다.",
      "act2.d1": "밤의 첫 단계는 한 방울로 엽니다.",
      "act2.d2": "세럼 위에 한 겹, 밤새 마르지 않게.",
      "act2.d3": "달은 가장 높이, 밤은 가장 고요하게.",
      "act2.d4": "은은한 윤광으로 깨어납니다.",
      "act2.storyeyebrow": "月律 — RHYTHM",
      "act2.quote": "달은 모양이 바뀌지 않습니다.<br>빛이 닿는 자리가 옮겨 갈 뿐입니다.",
      "act2.storybody": "달이 차고 기울듯 피부도 제 주기를 따라 천천히 흐릅니다. 달율은 그 리듬에 조용히 박자를 맞춥니다. 신월의 검은 달과 만월의 하얀 달, 두 위상이 한 컬렉션에 담겼습니다.",
      "act2.f1": "HPR · 차세대 레티노이드",
      "act2.f2": "22:00 — 07:00, 밤의 루틴",
      "act2.f3": "세럼 다음 크림, 두 단계",

      "p.volume": "용량",
      "p.usage": "사용",
      "p.key": "핵심",
      "p.view3d": "3D로 보기",
      "p.real": "실물",

      "act3.eyebrow": "STEP 01 · BLACK MOON",
      "act3.title": "검은 달, 한 방울",
      "act3.sub": "밤하늘처럼 검고, 가볍게 스며듭니다. HPR과 흑삼 PDRN을 밤의 리듬에 맞춰.",
      "act3.desc": "밤의 첫 단계는 세럼 한 방울로 엽니다. 검은 유리병의 구(球) 캡을 돌려 열면, 가벼운 제형이 밤의 리듬을 따라 스며듭니다.",
      "act3.usage": "밤에만 사용합니다 · 세안 후 첫 단계",
      "act3.micro": "세럼 → 3분 → 크림",

      "ing.eyebrow": "다섯 개의 궤도 · INGREDIENT ORBIT",
      "ing.title": "달의 궤도를 도는 다섯 가지",
      "ing.lede": "세럼 한 병에 담은 다섯 성분. 궤도를 눌러 하나씩 확인해 보세요.",
      "ing.hpr.t": "가장 빠른 밤의 리듬",
      "ing.hpr.d": "레티노이드 계열의 HPR을 5.0%. 밤 동안 피부 결을 다듬는 첫 단계입니다.",
      "ing.pdrn.t": "검은 뿌리에서 온 밤",
      "ing.pdrn.d": "흑삼에서 얻은 PDRN이 밤의 리듬을 받쳐 줍니다.",
      "ing.nia.t": "톤의 균형",
      "ing.nia.d": "나이아신아마이드 2.0%가 밤새 피부 톤의 균형을 잡습니다.",
      "ing.ado.t": "조용한 탄력",
      "ing.ado.d": "아데노신 0.04%가 느린 밤 동안 탄력의 결을 정돈합니다.",
      "ing.nmn.t": "밤을 버티는 에너지",
      "ing.nmn.d": "NMN이 피부의 에너지 대사를 도와 다음 아침을 준비합니다.",

      "act4.eyebrow": "STEP 02 · WHITE MOON",
      "act4.title": "하얀 달, 한 겹",
      "act4.sub": "세럼 위에 은하수 한 겹. 밤새 마르지 않고, 아침엔 은은한 윤광만 남깁니다.",
      "act4.desc": "하얀 도자기 병에 담은 한 겹. 세럼이 스민 뒤 얇게 펴 발리며, 아침까지 보습의 막을 남깁니다.",
      "act4.usage": "세럼 다음, 밤의 마지막 단계",
      "act4.key": "보습 · 윤광 레이어링 · 달빛향",
      "act4.micro": "50 mL · 세럼 다음 단계",

      "tex.eyebrow": "제형 · TEXTURE",
      "tex.title": "희고, 윤이 흐르는<br>제형",
      "tex.body": "세럼 위에 한 겹. 크림은 가볍게 펴 발리고, 아침까지 얇은 윤광 막을 남깁니다.",
      "tex.scentk": "달빛향",
      "tex.scentd": "차갑고 보송한, 달빛 같은 향. 세럼과 크림에 같은 향을 담았습니다.",
      "tex.cap": "AI로 생성한 연출 이미지입니다",

      "act5.eyebrow": "TWO MOONS · ONE FULL MOON",
      "act5.title": "두 개의 달, 하나의 만월",
      "act5.sub": "검은 달이 뜨고, 하얀 달이 포개지면. 따로, 그러나 같은 향으로 완성되는 하나의 밤.",
      "act5.duotitle": "검은 달이 뜨고, 하얀 달이 포개지면",
      "act5.duodesc": "세럼이 먼저 스며들고, 크림이 그 위를 덮습니다. 두 위상이 겹쳐 하나의 만월이 되는 밤.",
      "act5.micro": "22:05 세럼 → 3분 → 22:10 크림 · 같은 향, 두 개의 질감",
      "act5.shorttitle": "만월 세트",

      "act6.eyebrow": "하현달 · LAST QUARTER",
      "act6.title": "곧, 만월이 뜹니다",
      "act6.sub": "만월이 뜨는 밤, 가장 먼저 알려드립니다. 한 통의 메일이면 충분합니다.",
      "act6.emailLabel": "이메일 주소",
      "act6.emailPh": "이메일 주소",
      "act6.notify": "만월 출시 알림 신청",
      "act6.micro": "미리보기 화면입니다 — 입력한 이메일은 저장되지 않습니다.",
      "act6.success": "미리보기입니다. 실제 알림은 출시 준비가 끝난 뒤 연결됩니다.",
      "act6.needEmail": "이메일 주소를 확인해 주세요.",

      "foot.tag": "오늘도, 달의 리듬으로.",
      "foot.company": "사업자 정보",
      "foot.menu": "메뉴",
      "foot.rights": "모든 권리 보유.",
      "foot.credit": "제품·연출 이미지: AI 생성·편집. 달 이미지: 절차적 렌더링.",

      "phase.0": "신월",
      "phase.1": "초승달",
      "phase.2": "상현달",
      "phase.3": "차오르는 달",
      "phase.4": "보름달",
      "phase.5": "기우는 달",
      "phase.6": "하현달",
      "phase.7": "그믐달",
      "phase.today": "{date} · {name}"
    },

    en: {
      "a11y.skip": "Skip to content",
      "loader.text": "The moon is rising",
      "nav.ritual": "Nine hours",
      "nav.serum": "Serum",
      "nav.cream": "Cream",
      "nav.moon": "Full moon",
      "ui.motion": "MOTION",
      "ui.motionOn": "Motion on",
      "ui.motionOff": "Motion off",
      "ui.scroll": "SCROLL",
      "ui.drag": "Drag to turn",

      "act1.eyebrow": "月律 — RHYTHM",
      "act1.title": "The rhythm of the moon, shining once more",
      "act1.sub": "A two-step night ritual that begins at 22:00, when the moon rises.",
      "act1.cta1": "The nine hours",
      "act1.cta2": "See the products",

      "act2.eyebrow": "THE NINE HOURS",
      "act2.title": "Nine hours of night",
      "act2.sub": "Moonrise at 22:00, the deepest hour at 03:00, a full-moon morning at 07:00. In between, skin quietly prepares for the day.",
      "act2.clocknote": "the hour",
      "act2.s0": "Moonrise",
      "act2.s1": "Moonlight serum",
      "act2.s2": "Milky cream",
      "act2.s3": "The deepest hour",
      "act2.s4": "A full-moon morning",
      "act2.t0": "Moonrise",
      "act2.t1": "The moonlight serum",
      "act2.t2": "The milky cream",
      "act2.t3": "The deepest hour",
      "act2.t4": "A full-moon morning",
      "act2.d0": "Close the day and switch on the rhythm of the night.",
      "act2.d1": "The first step of the night opens with one drop.",
      "act2.d2": "One veil over the serum, nothing dries till morning.",
      "act2.d3": "The moon at its highest, the night at its quietest.",
      "act2.d4": "You wake with a soft glow.",
      "act2.storyeyebrow": "月律 — RHYTHM",
      "act2.quote": "The moon never changes shape.<br>Only the lit part moves.",
      "act2.storybody": "As the moon waxes and wanes, skin moves at its own pace too. DALYUL keeps quiet time with that rhythm. The black moon of the new phase and the white moon of the full — two phases in one collection.",
      "act2.f1": "HPR · next-generation retinoid",
      "act2.f2": "22:00 — 07:00, one ritual",
      "act2.f3": "Serum, then cream",

      "p.volume": "Volume",
      "p.usage": "How to use",
      "p.key": "Key",
      "p.view3d": "View in 3D",
      "p.real": "Actual",

      "act3.eyebrow": "STEP 01 · BLACK MOON",
      "act3.title": "The black moon, in a single drop",
      "act3.sub": "Night-sky black, light as air. HPR and black ginseng PDRN, in step with the night.",
      "act3.desc": "The first step of the night opens with a single drop. Twist the sphere cap of the black glass bottle and a light texture sinks in with the rhythm of the night.",
      "act3.usage": "Night only · first step after cleansing",
      "act3.micro": "Serum → 3 min → Cream",

      "ing.eyebrow": "FIVE ORBITS · INGREDIENT ORBIT",
      "ing.title": "Five things in the moon's orbit",
      "ing.lede": "Five ingredients in one bottle. Press an orbit to see each one.",
      "ing.hpr.t": "The fastest rhythm of the night",
      "ing.hpr.d": "HPR, a retinoid, at 5.0%. The first step that smooths texture through the night.",
      "ing.pdrn.t": "A night from a black root",
      "ing.pdrn.d": "PDRN from black ginseng holds the rhythm of the night.",
      "ing.nia.t": "Balance of tone",
      "ing.nia.d": "Niacinamide at 2.0% keeps tone even through the night.",
      "ing.ado.t": "Quiet firmness",
      "ing.ado.d": "Adenosine at 0.04% settles the feel of firmness over the slow hours.",
      "ing.nmn.t": "Energy to carry the night",
      "ing.nmn.d": "NMN supports the skin's energy metabolism for the next morning.",

      "act4.eyebrow": "STEP 02 · WHITE MOON",
      "act4.title": "The white moon, one veil",
      "act4.sub": "A veil of Milky Way over the serum. Nothing dries till morning — only a soft glow by dawn.",
      "act4.desc": "One veil in a white porcelain bottle. After the serum it spreads thin, and leaves a film of moisture until morning.",
      "act4.usage": "After the serum, the last step",
      "act4.key": "Moisture · glow layering · moonlight scent",
      "act4.micro": "50 mL · step two",

      "tex.eyebrow": "TEXTURE",
      "tex.title": "White, and slow to glow",
      "tex.body": "One layer over the serum. The cream spreads light and leaves a thin film of glow until morning.",
      "tex.scentk": "Moonlight scent",
      "tex.scentd": "Cool, powdery, like moonlight. One scent in both the serum and the cream.",
      "tex.cap": "AI-generated visual",

      "act5.eyebrow": "TWO MOONS · ONE FULL MOON",
      "act5.title": "Two moons, one full moon",
      "act5.sub": "The black moon rises; the white moon settles over it. Two steps, one scent, one night.",
      "act5.duotitle": "The black moon rises, the white moon folds over",
      "act5.duodesc": "The serum sinks in first, the cream covers it. A night when two phases overlap into one full moon.",
      "act5.micro": "22:05 serum → 3 min → 22:10 cream · one scent, two textures",
      "act5.shorttitle": "Full moon set",

      "act6.eyebrow": "LAST QUARTER",
      "act6.title": "The full moon is almost here",
      "act6.sub": "Be first on the night the full moon rises. One email is enough.",
      "act6.emailLabel": "Email address",
      "act6.emailPh": "Email address",
      "act6.notify": "Notify me when Manwol launches",
      "act6.micro": "Preview only — the email you type is not stored.",
      "act6.success": "This is a preview. The launch note will be connected when it is ready.",
      "act6.needEmail": "Please check the email address.",

      "foot.tag": "Today, too, by the rhythm of the moon.",
      "foot.company": "Company information",
      "foot.menu": "Menu",
      "foot.rights": "All rights reserved.",
      "foot.credit": "Product and staged imagery: AI-generated and edited. Moon: procedural render.",

      "phase.0": "New moon",
      "phase.1": "Waxing crescent",
      "phase.2": "First quarter",
      "phase.3": "Waxing gibbous",
      "phase.4": "Full moon",
      "phase.5": "Waning gibbous",
      "phase.6": "Last quarter",
      "phase.7": "Waning crescent",
      "phase.today": "{date} · {name}"
    },

    ja: {
      "a11y.skip": "本文へスキップ",
      "loader.text": "月が昇っています",
      "nav.ritual": "夜の九時間",
      "nav.serum": "セラム",
      "nav.cream": "クリーム",
      "nav.moon": "満月",
      "ui.motion": "MOTION",
      "ui.motionOn": "モーション オン",
      "ui.motionOff": "モーション オフ",
      "ui.scroll": "SCROLL",
      "ui.drag": "ドラッグして回す",

      "act1.eyebrow": "月律 — RHYTHM",
      "act1.title": "月のリズムで、もう一度輝く",
      "act1.sub": "22:00、月が昇る時間に始まる二段階の夜のリチュアル。",
      "act1.cta1": "夜の九時間",
      "act1.cta2": "製品を見る",

      "act2.eyebrow": "THE NINE HOURS",
      "act2.title": "夜の九時間",
      "act2.sub": "22:00 月が昇り、03:00 いちばん深い夜、07:00 満月の朝。肌はそのあいだに静かに翌日を準備します。",
      "act2.clocknote": "いまの夜",
      "act2.s0": "月が昇る時間",
      "act2.s1": "月光セラム",
      "act2.s2": "天の川クリーム",
      "act2.s3": "いちばん深い夜",
      "act2.s4": "満月の朝",
      "act2.t0": "月が昇る時間",
      "act2.t1": "月光のセラム",
      "act2.t2": "天の川のクリーム",
      "act2.t3": "いちばん深い夜",
      "act2.t4": "満月の朝",
      "act2.d0": "一日を閉じて、夜のリズムを灯します。",
      "act2.d1": "夜の第一段階は、一滴から。",
      "act2.d2": "セラムの上にひと層、朝まで乾かないように。",
      "act2.d3": "月はもっとも高く、夜はもっとも静かに。",
      "act2.d4": "柔らかなツヤとともに目覚めます。",
      "act2.storyeyebrow": "月律 — RHYTHM",
      "act2.quote": "月はかたちを変えません。<br>光の当たる場所が移るだけです。",
      "act2.storybody": "月が満ちて欠けるように、肌もまた自分の周期でゆっくり流れます。タリュルはそのリズムに静かに拍を合わせます。新月の黒い月と満月の白い月、二つの位相をひとつのコレクションに。",
      "act2.f1": "HPR · 次世代レチノイド",
      "act2.f2": "22:00 — 07:00、夜のリチュアル",
      "act2.f3": "セラムの次にクリーム",

      "p.volume": "容量",
      "p.usage": "使い方",
      "p.key": "キー",
      "p.view3d": "3Dで見る",
      "p.real": "実物",

      "act3.eyebrow": "STEP 01 · BLACK MOON",
      "act3.title": "黒い月、一滴",
      "act3.sub": "夜空のように黒く、軽く浸透します。HPR と黒参 PDRN を夜のリズムに合わせて。",
      "act3.desc": "夜の第一段階はセラムの一滴から。黒いガラス瓶の球のキャップを回して開けると、軽いテクスチャーが夜のリズムに沿って浸透します。",
      "act3.usage": "夜のみ · 洗顔後の最初に",
      "act3.micro": "セラム → 3分 → クリーム",

      "ing.eyebrow": "五つの軌道 · INGREDIENT ORBIT",
      "ing.title": "月の軌道をめぐる五つの成分",
      "ing.lede": "一本のセラムに五つの成分。軌道を押して、ひとつずつ確かめてください。",
      "ing.hpr.t": "夜のいちばん速いリズム",
      "ing.hpr.d": "レチノイドの HPR を 5.0%。夜のあいだに肌のきめを整える第一段階です。",
      "ing.pdrn.t": "黒い根から来る夜",
      "ing.pdrn.d": "黒参から得た PDRN が、夜のリズムを支えます。",
      "ing.nia.t": "トーンのバランス",
      "ing.nia.d": "ナイアシンアミド 2.0% が、夜のあいだ肌のトーンを整えます。",
      "ing.ado.t": "静かなハリ",
      "ing.ado.d": "アデノシン 0.04% が、ゆっくりした夜にハリのきめを整えます。",
      "ing.nmn.t": "夜を支えるエネルギー",
      "ing.nmn.d": "NMN が肌のエネルギー代謝を助け、次の朝を準備します。",

      "act4.eyebrow": "STEP 02 · WHITE MOON",
      "act4.title": "白い月、ひと層",
      "act4.sub": "セラムの上に天の川をひと層。朝まで乾かず、夜明けには柔らかなツヤだけが残ります。",
      "act4.desc": "白い陶器の瓶にひと層。セラムが浸透したあと薄く伸び、朝までうるおいの膜を残します。",
      "act4.usage": "セラムの次、夜の最後に",
      "act4.key": "保湿 · ツヤのレイヤリング · 月光の香り",
      "act4.micro": "50 mL · 二番目のステップ",

      "tex.eyebrow": "テクスチャー · TEXTURE",
      "tex.title": "白く、ツヤが流れる<br>テクスチャー",
      "tex.body": "セラムの上にひと層。クリームは軽く伸び、朝まで薄いツヤの膜を残します。",
      "tex.scentk": "月光の香り",
      "tex.scentd": "冷たく、ふんわりとした、月のような香り。セラムとクリームに同じ香りを。",
      "tex.cap": "AI で生成した演出画像です",

      "act5.eyebrow": "TWO MOONS · ONE FULL MOON",
      "act5.title": "二つの月、ひとつの満月",
      "act5.sub": "黒い月が昇り、白い月が重なるとき。別々に、しかし同じ香りで完成するひとつの夜。",
      "act5.duotitle": "黒い月が昇り、白い月が重なるとき",
      "act5.duodesc": "セラムが先に浸透し、クリームがその上を覆います。二つの位相が重なり、ひとつの満月になる夜。",
      "act5.micro": "22:05 セラム → 3分 → 22:10 クリーム · 同じ香り、二つの質感",
      "act5.shorttitle": "フルムーン セット",

      "act6.eyebrow": "下弦の月 · LAST QUARTER",
      "act6.title": "もうすぐ、満月が昇ります",
      "act6.sub": "満月が昇る夜、いちばん早くお知らせします。一通のメールで十分です。",
      "act6.emailLabel": "メールアドレス",
      "act6.emailPh": "メールアドレス",
      "act6.notify": "満月の販売開始を知らせる",
      "act6.micro": "プレビュー画面です — 入力したメールは保存されません。",
      "act6.success": "プレビューです。実際のお知らせは公開準備が整ってからつながります。",
      "act6.needEmail": "メールアドレスをご確認ください。",

      "foot.tag": "今日も、月のリズムで。",
      "foot.company": "事業者情報",
      "foot.menu": "メニュー",
      "foot.rights": "All rights reserved.",
      "foot.credit": "製品・演出画像: AI 生成・編集。月: プロシージャルレンダリング。",

      "phase.0": "新月",
      "phase.1": "三日月",
      "phase.2": "上弦の月",
      "phase.3": "満ちていく月",
      "phase.4": "満月",
      "phase.5": "欠けていく月",
      "phase.6": "下弦の月",
      "phase.7": "有明月",
      "phase.today": "{date} · {name}"
    }
  };

  /* 제품명은 config.js 토큰표에서 주입 — 표만 고치면 세 언어 표기가 함께 바뀝니다 */
  Object.keys(DICT).forEach(function (lang) {
    ["serum", "cream", "duo"].forEach(function (id) {
      var p = P[id];
      DICT[lang]["p." + id + ".name"] = p.name[lang] || p.name.ko;
      DICT[lang]["p." + id + ".en"] = p.en;
      DICT[lang]["p." + id + ".step"] = p.step === "STEP 01 + 02" ? (lang === "ko" ? "SET" : p.step) : p.step;
    });
  });

  var LANGS = ["ko", "en", "ja"];
  var saved = null;
  try { saved = window.localStorage.getItem("dalyul-lang"); } catch (e) { saved = null; }
  var lang = LANGS.indexOf(saved) > -1 ? saved : (CFG.defaultLang || "ko");

  function t(key) {
    var pack = DICT[lang] || DICT.ko;
    if (pack[key] != null) return pack[key];
    if (DICT.ko[key] != null) return DICT.ko[key];
    return "";
  }

  function paint(el, key) {
    var value = t(key);
    if (value === "") return;
    if (value.indexOf("<") > -1) el.innerHTML = value;
    else el.textContent = value;
  }

  function setLang(next) {
    if (LANGS.indexOf(next) < 0) return;
    lang = next;
    try { window.localStorage.setItem("dalyul-lang", next); } catch (e) {}
    document.documentElement.setAttribute("lang", next);
    document.documentElement.setAttribute("data-lang", next);

    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) paint(nodes[i], nodes[i].getAttribute("data-i18n"));

    var phNodes = document.querySelectorAll("[data-i18n-ph]");
    for (var p = 0; p < phNodes.length; p++) {
      var ph = t(phNodes[p].getAttribute("data-i18n-ph"));
      if (ph) phNodes[p].setAttribute("placeholder", ph);
    }

    var ariaNodes = document.querySelectorAll("[data-i18n-aria]");
    for (var j = 0; j < ariaNodes.length; j++) {
      var label = t(ariaNodes[j].getAttribute("data-i18n-aria"));
      if (label) ariaNodes[j].setAttribute("aria-label", label);
    }

    var btns = document.querySelectorAll("[data-lang-btn]");
    for (var k = 0; k < btns.length; k++) {
      var on = btns[k].getAttribute("data-lang-btn") === next;
      btns[k].classList.toggle("on", on);
      btns[k].setAttribute("aria-pressed", on ? "true" : "false");
    }

    document.dispatchEvent(new CustomEvent("dalyul:lang", { detail: { lang: next } }));
  }

  window.DALYUL_I18N = {
    t: t,
    setLang: setLang,
    get lang() { return lang; },
    langs: LANGS
  };

  setLang(lang);
})();
