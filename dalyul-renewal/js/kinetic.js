/* =========================================================
   kinetic.js — 스크롤·포인터 기반 키네틱 모션과 장면 감지
   ========================================================= */

(function () {
  "use strict";

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  class Kinetic {
    constructor() {
      this.motion = true;
      this.revealed = [];
      this.velocity = 0;
      this.target = 0;
      this.lastY = window.scrollY || 0;
      this.lastT = performance.now();
      this.stage = "hero";
      this.progress = 0;
      this.raf = null;
      this.listeners = { stage: [], scroll: [], velocity: [] };
      this.textureImg = document.getElementById("texImg");
      this.head = document.getElementById("head");
      this.navLinks = Array.from(document.querySelectorAll(".nav a"));
      this.kineticEls = Array.from(document.querySelectorAll(".kinetic"));
      this.sections = Array.from(document.querySelectorAll("[data-stage]"));
      this.chars = [];
    }

    on(name, fn) {
      if (this.listeners[name]) this.listeners[name].push(fn);
      return this;
    }

    emit(name, value) {
      (this.listeners[name] || []).forEach((fn) => {
        try {
          fn(value);
        } catch (e) {
          /* ignore */
        }
      });
    }

    split(el) {
      const source = el.getAttribute("data-source");
      const html = source || el.innerHTML;
      if (!source) el.setAttribute("data-source", html);
      el.textContent = "";
      el.setAttribute("aria-label", html.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, ""));

      html.split(/<br\s*\/?>/i).forEach((line, li) => {
        if (li) el.appendChild(document.createElement("br"));
        const words = line.split(" ");
        words.forEach((word, wi) => {
          if (word !== "") {
            const w = document.createElement("span");
            w.className = "w";
            Array.from(word).forEach((ch) => {
              const c = document.createElement("span");
              c.className = "c";
              c.textContent = ch;
              w.appendChild(c);
            });
            el.appendChild(w);
          }
          if (wi < words.length - 1) el.appendChild(document.createTextNode(" "));
        });
      });

      Array.from(el.querySelectorAll(".c")).forEach((c, i) => {
        c.dataset.i = String(i);
      });
    }

    splitAll() {
      this.kineticEls.forEach((el) => {
        this.split(el);
      });
      this.chars = Array.from(document.querySelectorAll(".kinetic .c"));
      this.chars.forEach((c, i) => {
        c.dataset.i = String(i);
      });
    }

    init() {
      this.splitAll();

      /* reveal (로더가 닫힌 뒤 startReveals 로 시작) */
      this.revealIO = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in");
              this.revealIO.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
      );

      window.addEventListener("scroll", () => this.onScroll(), { passive: true });
      window.addEventListener("resize", () => this.onScroll(), { passive: true });
      this.onScroll();
      this.tick();
      return this;
    }

    onScroll() {
      const y = window.scrollY || 0;
      const now = performance.now();
      const dt = Math.max(16, now - this.lastT);
      const dy = y - this.lastY;
      const v = clamp((dy / dt) * 58, -3.2, 3.2);
      this.velocity = lerp(this.velocity, v, 0.35);
      this.lastY = y;
      this.lastT = now;

      if (this.head) this.head.classList.toggle("solid", y > 48);

      /* 현재 섹션 — 중첩된 data-stage 중 가장 작은(가장 안쪽) 것을 고릅니다 */
      const centre = window.innerHeight * 0.5;
      let active = this.stage;
      let progress = this.progress;
      let bestHeight = Infinity;
      for (let i = 0; i < this.sections.length; i++) {
        const el = this.sections[i];
        const rect = el.getBoundingClientRect();
        if (rect.top <= centre && rect.bottom >= centre) {
          if (rect.height < bestHeight) {
            bestHeight = rect.height;
            active = el.getAttribute("data-stage");
            if (rect.height > window.innerHeight) {
              progress = clamp(-rect.top / Math.max(1, rect.height - window.innerHeight), 0, 1);
            } else {
              progress = clamp((centre - rect.top) / Math.max(1, rect.height), 0, 1);
            }
          }
        }
      }
      if (window.scrollY < window.innerHeight * 0.6) {
        active = "hero";
      }

      if (active !== this.stage) {
        this.stage = active;
        this.emit("stage", active);
        this.navLinks.forEach((a) => {
          const href = a.getAttribute("href") || "";
          a.classList.toggle("on", href === "#" + active);
        });
      }
      this.progress = progress;
      this.emit("scroll", { stage: active, progress, velocity: this.velocity, y });

      /* 제형 이미지 패럴랙스 */
      if (this.textureImg && this.motion) {
        const rect = this.textureImg.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) {
          const p = clamp((window.innerHeight - rect.top) / (window.innerHeight + rect.height), 0, 1);
          this.textureImg.style.transform =
            "translate3d(0," + (-8 + p * 12).toFixed(2) + "%,0) scale(1.08)";
        }
      }
    }

    tick() {
      const self = this;
      function loop() {
        self.raf = requestAnimationFrame(loop);
        self.velocity = lerp(self.velocity, self.target, 0.12);
        if (self.motion && self.chars.length) {
          const v = self.velocity;
          const n = self.chars.length;
          for (let i = 0; i < n; i++) {
            const c = self.chars[i];
            const phase = (i % 9) / 9;
            const k = v * (0.5 + phase * 1.6);
            c.style.setProperty("--ky", (k * -2.4).toFixed(2) + "px");
            c.style.setProperty("--sk", (k * 0.55 * (i % 2 ? 1 : -1)).toFixed(3) + "deg");
          }
        }
      }
      loop();
    }

    startReveals() {
      if (!this.revealIO) return;
      document.querySelectorAll(".reveal").forEach((el) => {
        if (!el.classList.contains("in")) this.revealIO.observe(el);
      });
    }

    setMotion(on) {
      this.motion = !!on;
      if (!on) {
        this.target = 0;
        this.velocity = 0;
        this.chars.forEach((c) => {
          c.style.setProperty("--ky", "0px");
          c.style.setProperty("--sk", "0deg");
        });
        if (this.textureImg) this.textureImg.style.transform = "";
      }
    }

    refreshLanguage() {
      /* 언어 전환 후 타이틀 재분해 */
      document.querySelectorAll(".kinetic").forEach((el) => {
        el.removeAttribute("data-source");
      });
      this.splitAll();
      this.onScroll();
    }
  }

  window.DalyulKinetic = Kinetic;
})();
