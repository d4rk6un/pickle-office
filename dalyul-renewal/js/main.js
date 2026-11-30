/* =========================================================
   main.js — 달율 리뉴얼 사이트 오케스트레이션
   6막 구조 · nightClock · 제품 전환 · 성분 궤도 · 모션 토글
   ========================================================= */

const CFG = window.DALYUL_CONFIG;
const T = () => window.DALYUL_I18N;
const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

const state = {
  product: "serum",
  motion: true,
  scene: null,
  lang: (window.DALYUL_I18N && window.DALYUL_I18N.lang) || "ko",
  stage: "hero",
  night: 0,
  step: 0,
  stepByUser: false
};

/* ---------------- 모션 설정 ---------------- */

function initialMotion() {
  let saved = null;
  try { saved = localStorage.getItem("dalyul-motion"); } catch (e) { saved = null; }
  if (saved === "0") return false;
  if (saved === "1") return true;
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function applyMotion(on, persist) {
  state.motion = !!on;
  document.body.classList.toggle("no-motion", !on);
  if (persist) {
    try { localStorage.setItem("dalyul-motion", on ? "1" : "0"); } catch (e) {}
  }
  const b1 = $("#motionBtn");
  if (b1) {
    b1.setAttribute("aria-pressed", on ? "true" : "false");
    const label = b1.querySelector("[data-i18n='ui.motion']");
    if (label) label.textContent = T().t("ui.motion");
  }
  const b2 = $("#motionBtn2");
  if (b2) b2.textContent = T().t(on ? "ui.motionOn" : "ui.motionOff");
  if (state.scene) state.scene.setMotion(on);
  if (window.__kinetic) window.__kinetic.setMotion(on);
}

/* ---------------- 제품 표기 ---------------- */

function productSpec(mode) {
  const p = CFG.products[mode] || CFG.products.serum;
  return { step: p.step, name: p.en, sub: p.sub, vol: p.volume, tone: p.tone, code: p.code };
}

function paintProduct(mode, opts) {
  const options = opts || {};
  if (!CFG.products[mode]) return;
  state.product = mode;
  const spec = productSpec(mode);

  $$("[data-product]").forEach((btn) => {
    const on = btn.getAttribute("data-product") === mode;
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });

  const box = $("#heroSpec");
  if (box) {
    box.style.opacity = "0";
    box.style.transform = "translateY(6px)";
    setTimeout(() => {
      const step = box.querySelector(".hs-step");
      const name = box.querySelector(".hs-name");
      const sub = box.querySelector(".hs-sub");
      const vol = box.querySelector(".hs-vol");
      if (step) step.textContent = spec.step;
      if (name) name.textContent = spec.name;
      if (sub) sub.textContent = spec.sub;
      if (vol) vol.textContent = spec.vol;
      box.style.opacity = "1";
      box.style.transform = "none";
    }, 150);
  }

  if (state.scene) state.scene.setProduct(mode);

  if (options.scrollToHero) {
    window.scrollTo({ top: 0, behavior: state.motion ? "smooth" : "auto" });
  }
}

/* ---------------- 달의 위상 ---------------- */

function moonPhaseIndex(date) {
  const synodic = 29.530588853;
  const newMoon = Date.UTC(2000, 0, 6, 18, 14);
  const days = (date.getTime() - newMoon) / 86400000;
  const age = ((days % synodic) + synodic) % synodic;
  return Math.round((age / synodic) * 8) % 8;
}

const PHASE_EN = ["NEW MOON", "WAXING CRESCENT", "FIRST QUARTER", "WAXING GIBBOUS", "FULL MOON", "WANING GIBBOUS", "LAST QUARTER", "WANING CRESCENT"];

function updatePhaseChip() {
  const now = new Date();
  const idx = moonPhaseIndex(now);
  const date = now.getFullYear() + "." + String(now.getMonth() + 1).padStart(2, "0") + "." + String(now.getDate()).padStart(2, "0");
  const name = T().t("phase." + idx);
  const text = T().t("phase.today").replace("{date}", date).replace("{name}", name);
  const chip = $("#phaseText");
  if (chip) chip.textContent = text;
  const close = $("#closePhase");
  if (close) close.textContent = name + " · " + PHASE_EN[idx];
}

/* ---------------- 성분 카드 ---------------- */

let lastIngredient = "hpr";
function currentIngredient() { return lastIngredient; }

function paintIngredient(id) {
  const list = CFG.ingredients;
  const index = list.findIndex((i) => i.id === id);
  if (index < 0) return;
  const item = list[index];
  const card = $("#ingCard");
  if (!card) return;

  $$(".ing").forEach((btn) => btn.classList.toggle("on", btn.getAttribute("data-ing") === id));

  card.classList.add("pulse");
  setTimeout(() => card.classList.remove("pulse"), 700);

  const k = card.querySelector(".ing-card-k");
  const t = card.querySelector(".ing-card-t");
  const d = card.querySelector(".ing-card-d");
  if (k) k.textContent = "0" + (index + 1) + " — " + item.label;
  if (t) t.textContent = T().t("ing." + id + ".t");
  if (d) d.textContent = T().t("ing." + id + ".d");

  if (state.scene) {
    state.scene.setFocus(id);
    state.scene.pulseIngredient(id);
  }
}

/* ---------------- 밤의 시계 / 타임라인 ---------------- */

const PHASES = [
  { shadow: -76, lit: 0.82, glow: 0.5 },
  { shadow: -46, lit: 0.92, glow: 0.62 },
  { shadow: -18, lit: 1.0, glow: 0.76 },
  { shadow: -110, lit: 1.0, glow: 1.0 },
  { shadow: -110, lit: 1.0, glow: 1.12 }
];

function minutesOf(hm) {
  const parts = String(hm).split(":");
  let v = Number(parts[0]) * 60 + Number(parts[1] || 0);
  if (v < 22 * 60) v += 24 * 60;
  return v;
}

/* 표시 시각은 타임라인 단계 사이를 보간합니다.
   22:00 → 22:05 → 22:10 → 03:00 → 07:00 (라벨과 표시가 어긋나지 않게) */
function fmtHour(clock) {
  const list = CFG.timeline;
  const c = clamp(clock, 0, 1);
  let total = minutesOf(list[list.length - 1].t);
  for (let i = 0; i < list.length - 1; i++) {
    const a = list[i];
    const b = list[i + 1];
    if (c <= b.phase) {
      const span = b.phase - a.phase || 1;
      const f = clamp((c - a.phase) / span, 0, 1);
      total = minutesOf(a.t) + (minutesOf(b.t) - minutesOf(a.t)) * f;
      break;
    }
  }
  const rounded = Math.round(total) % (24 * 60);
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}

function paintStep(index) {
  const steps = $$(".step");
  steps.forEach((btn, i) => {
    const on = i === index;
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-selected", on ? "true" : "false");
  });

  const conf = PHASES[index] || PHASES[0];
  const lit = $(".phase-lit");
  const shadow = $(".phase-shadow");
  const phase = $("#phase");
  if (lit) {
    lit.style.filter = "brightness(" + conf.lit + ")";
    lit.style.transform = "translateX(" + conf.shadow * -0.06 + "%)";
  }
  if (shadow) shadow.style.transform = "translateX(" + conf.shadow + "%)";
  if (phase) {
    phase.style.boxShadow =
      "0 0 " + (70 + conf.glow * 70).toFixed(0) + "px rgba(170,190,230," + (0.1 + conf.glow * 0.16).toFixed(2) + "), inset 0 0 60px rgba(0,0,0,0.9)";
  }

  const card = $("#rhythmCard");
  if (card) {
    const time = card.querySelector(".rc-time");
    const title = card.querySelector(".rc-title");
    const desc = card.querySelector(".rc-desc");
    if (time) time.textContent = CFG.timeline[index] ? CFG.timeline[index].t : "";
    if (title) title.textContent = T().t("act2.t" + index);
    if (desc) desc.textContent = T().t("act2.d" + index);
  }
}

function nearestStep(clock) {
  const phases = CFG.timeline.map((t) => t.phase);
  let best = 0;
  let dist = 9;
  phases.forEach((p, i) => {
    const d = Math.abs(p - clock);
    if (d < dist) { dist = d; best = i; }
  });
  return best;
}

function updateNight() {
  const act = $("#act2");
  if (!act) return;
  const rect = act.getBoundingClientRect();
  const span = Math.max(1, rect.height - window.innerHeight);
  const clock = clamp(-rect.top / span, 0, 1);
  state.night = clock;

  const on = rect.top < window.innerHeight * 0.55 && rect.bottom > window.innerHeight * 0.45;
  const rail = $("#rail");
  if (rail) {
    rail.classList.toggle("on", on);
    const dot = $("#railDot");
    if (dot) dot.style.top = (clock * 100).toFixed(2) + "%";
    const clockEl = $("#railClock");
    if (clockEl) clockEl.textContent = fmtHour(clock);
  }

  if (on) {
    if (state.scene) state.scene.setNight(clock);
    const big = $("#clockBig");
    if (big) big.textContent = fmtHour(clock);
    const step = nearestStep(clock);
    if (step !== state.step) {
      state.step = step;
      paintStep(step);
    }
  }
}

/* ---------------- 알림 (미리보기) ---------------- */

function wireNotify() {
  const form = $("#notify");
  if (!form) return;
  const input = $("#notifyEmail");
  const msg = $("#notifyMsg");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!input) return;
    const value = input.value.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
    if (!valid) {
      if (msg) msg.textContent = T().t("act6.needEmail");
      input.focus();
      return;
    }
    if (msg) msg.textContent = T().t("act6.success");
    form.classList.add("done");
    input.value = "";
  });
}

/* ---------------- 로더 ---------------- */

function hideLoader() {
  const loader = $("#loader");
  if (!loader) return;
  loader.classList.add("done");
  document.body.classList.remove("is-loading");
  setTimeout(() => loader.setAttribute("hidden", ""), 1100);
}

/* ---------------- 배선 ---------------- */

function wireLanguage() {
  $$("[data-lang-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const lang = btn.getAttribute("data-lang-btn");
      if (lang === state.lang) return;
      T().setLang(lang);
    });
  });

  document.addEventListener("dalyul:lang", (event) => {
    state.lang = event.detail.lang;
    if (window.__kinetic) window.__kinetic.refreshLanguage();
    if (state.scene) state.scene.setProduct(state.product);
    paintIngredient(lastIngredient);
    paintStep(state.step);
    updatePhaseChip();
    updateNight();
    const b2 = $("#motionBtn2");
    if (b2) b2.textContent = T().t(state.motion ? "ui.motionOn" : "ui.motionOff");
    document.title = CFG.brand + " " + CFG.brandKo + " — " + T().t("act1.title").replace(/<[^>]+>/g, "");
  });
}

function wireProducts() {
  $$("[data-product]").forEach((btn) => {
    btn.addEventListener("click", () => paintProduct(btn.getAttribute("data-product")));
  });
  $$("[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      paintProduct(btn.getAttribute("data-view"), { scrollToHero: true });
    });
  });
}

function wireIngredients() {
  $$(".ing").forEach((btn) => {
    const id = btn.getAttribute("data-ing");
    const select = () => {
      lastIngredient = id;
      paintIngredient(id);
    };
    btn.addEventListener("mouseenter", select);
    btn.addEventListener("focus", select);
    btn.addEventListener("click", select);
  });
}

function wireRhythm() {
  const act = $("#act2");
  $$(".step").forEach((btn, i) => {
    btn.addEventListener("click", () => {
      state.step = i;
      state.stepByUser = true;
      paintStep(i);
      if (!act) return;
      const top = act.offsetTop;
      const span = Math.max(1, act.offsetHeight - window.innerHeight);
      const target = top + span * CFG.timeline[i].phase;
      window.scrollTo({ top: target, behavior: state.motion ? "smooth" : "auto" });
    });
    btn.addEventListener("mouseenter", () => {
      if (!state.motion) return;
      state.step = i;
      paintStep(i);
    });
  });
}

function wireMotion() {
  const toggle = () => applyMotion(!state.motion, true);
  const b1 = $("#motionBtn");
  const b2 = $("#motionBtn2");
  if (b1) b1.addEventListener("click", toggle);
  if (b2) b2.addEventListener("click", toggle);
}

function wirePointer() {
  let hoverId = null;
  let dragging = false;
  let startX = 0;
  let startY = 0;

  const interactive = (target) =>
    target && target.closest && target.closest("a, button, input, select, textarea, label");

  window.addEventListener(
    "pointermove",
    (event) => {
      if (!state.scene) return;
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = (event.clientY / window.innerHeight) * 2 - 1;
      state.scene.setPointer(nx, ny);

      if (dragging) {
        const dy = event.clientY - startY;
        const horizontal = Math.abs(event.clientX - startX) > Math.abs(dy);
        if (event.pointerType !== "touch" || horizontal) {
          state.scene.dragMove(event.clientX, event.clientY);
        }
      }

      const now = performance.now();
      if (state.scene.stage !== "ingredients") return;
      if (now - (wirePointer.lastHit || 0) < 90) return;
      wirePointer.lastHit = now;
      const id = state.scene.hitTest(event.clientX, event.clientY);
      if (id !== hoverId) {
        hoverId = id;
        if (id) {
          lastIngredient = id;
          paintIngredient(id);
          $$(".ing").forEach((b) => b.classList.toggle("on", b.getAttribute("data-ing") === id));
        }
      }
    },
    { passive: true }
  );

  window.addEventListener("pointerdown", (event) => {
    if (interactive(event.target) || !state.scene) return;
    dragging = true;
    startX = event.clientX;
    startY = event.clientY;
    state.scene.dragStart(event.clientX, event.clientY);
  });

  const end = () => {
    if (!dragging) return;
    dragging = false;
    if (state.scene) state.scene.dragEnd();
  };
  window.addEventListener("pointerup", end);
  window.addEventListener("pointercancel", end);
  window.addEventListener("pointerleave", end);
}

const STAGE_PRODUCT = {
  serum: "serum",
  ingredients: "serum",
  cream: "cream",
  texture: "cream",
  dual: "duo"
};

function wireStage() {
  if (!window.__kinetic) return;
  window.__kinetic.on("stage", (stage) => {
    state.stage = stage;
    if (state.scene) state.scene.setStage(stage);
    const auto = STAGE_PRODUCT[stage];
    if (auto && state.product !== auto) paintProduct(auto);
    if (stage !== "ritual") state.stepByUser = false;
  });
  window.__kinetic.on("scroll", (info) => {
    if (state.scene) {
      state.scene.setStageProgress(info.progress);
      state.scene.setScrollVelocity(info.velocity * 0.55);
    }
    updateNight();
  });
}

/* ---------------- 부팅 ---------------- */

async function boot() {
  const kinetic = new window.DalyulKinetic();
  window.__kinetic = kinetic;
  kinetic.init();

  state.motion = initialMotion();
  applyMotion(state.motion, false);

  wireLanguage();
  wireProducts();
  wireIngredients();
  wireRhythm();
  wireMotion();
  wirePointer();
  wireNotify();
  wireStage();

  paintProduct("serum");
  paintIngredient("hpr");
  paintStep(0);
  updatePhaseChip();
  updateNight();
  document.title = CFG.brand + " " + CFG.brandKo + " — " + T().t("act1.title").replace(/<[^>]+>/g, "");

  const canvas = $("#gl");
  let sceneReady = false;

  try {
    const mod = await import("./scene.js?v=20261130t");
    const DalyulScene = mod.DalyulScene;
    const scene = new DalyulScene(canvas, {
      motion: state.motion,
      reduced: !state.motion,
      ingredients: CFG.ingredients,
      serumCode: CFG.products.serum.code,
      serumEn: CFG.products.serum.en,
      creamCode: CFG.products.cream.code,
      creamEn: CFG.products.cream.en,
      onContextLost: () => {
        document.body.classList.add("no-webgl");
        if (canvas) canvas.style.display = "none";
        const fb = $("#glFallback");
        if (fb) fb.removeAttribute("hidden");
      }
    });
    await scene.init();
    scene.setStage(state.stage);
    scene.setProduct(state.product, true);
    state.scene = scene;
    sceneReady = true;
  } catch (err) {
    if (window.__dalyulErrors) window.__dalyulErrors.push("scene: " + err.message);
    console.warn("[dalyul] WebGL 장면을 시작하지 못해 정적 이미지로 대체합니다.", err && err.message);
    document.body.classList.add("no-webgl");
    if (canvas) canvas.style.display = "none";
    const fb = $("#glFallback");
    if (fb) fb.removeAttribute("hidden");
  }

  const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  const timeout = new Promise((resolve) => setTimeout(resolve, 2600));
  await Promise.race([fonts, timeout]);

  if (sceneReady) await new Promise((resolve) => setTimeout(resolve, 420));

  hideLoader();
  if (window.__kinetic) setTimeout(() => window.__kinetic.startReveals(), 60);

  window.__dalyul = {
    ready: true,
    scene: state.scene,
    errors: window.__dalyulErrors || [],
    get product() { return state.product; },
    get motion() { return state.motion; },
    get stage() { return state.stage; },
    get night() { return state.night; }
  };
  document.documentElement.setAttribute("data-ready", "1");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
