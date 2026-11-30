/* =========================================================
   scene.js — Three.js / WebGL 무대
   검은 달 · 하얀 달 · 궤도 타이포 · 성분 궤도 · 제품 모델
   ========================================================= */

import * as THREE from "three";

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

/* ---------------- 텍스처 생성 ---------------- */

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function moonTexture() {
  const c = makeCanvas(1024, 512);
  const g = c.getContext("2d");
  const base = g.createLinearGradient(0, 0, 0, 512);
  base.addColorStop(0, "#dfe3ea");
  base.addColorStop(1, "#c8cdd7");
  g.fillStyle = base;
  g.fillRect(0, 0, 1024, 512);

  let seed = 8123;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  /* 큰 바다(마리아) — 아주 옅은 얼룩 */
  for (let i = 0; i < 9; i++) {
    const x = rnd() * 1024;
    const y = 60 + rnd() * 392;
    const r = 90 + rnd() * 150;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, "rgba(112,124,144,0.24)");
    grd.addColorStop(0.6, "rgba(112,124,144,0.1)");
    grd.addColorStop(1, "rgba(122,132,150,0)");
    g.fillStyle = grd;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  }

  /* 크레이터 — 경계 없는 부드러운 음영만 */
  for (let i = 0; i < 420; i++) {
    const x = rnd() * 1024;
    const y = rnd() * 512;
    const r = 1.2 + Math.pow(rnd(), 2.6) * 16;
    const dark = g.createRadialGradient(x, y, 0, x, y, r);
    dark.addColorStop(0, "rgba(108,120,140," + (0.1 + rnd() * 0.12).toFixed(3) + ")");
    dark.addColorStop(1, "rgba(118,128,146,0)");
    g.fillStyle = dark;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();

    const lit = g.createRadialGradient(x - r * 0.25, y - r * 0.25, 0, x - r * 0.25, y - r * 0.25, r * 0.9);
    lit.addColorStop(0, "rgba(255,255,255," + (0.08 + rnd() * 0.1).toFixed(3) + ")");
    lit.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = lit;
    g.beginPath();
    g.arc(x - r * 0.25, y - r * 0.25, r * 0.9, 0, TAU);
    g.fill();
  }

  /* 미세 결 */
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = "rgba(255,255,255," + (0.01 + rnd() * 0.03).toFixed(3) + ")";
    g.fillRect(rnd() * 1024, rnd() * 512, 1.2, 1.2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function glowTexture(inner, outer) {
  const c = makeCanvas(256, 256);
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, inner || "rgba(226,236,255,0.95)");
  grd.addColorStop(0.35, "rgba(190,206,238,0.28)");
  grd.addColorStop(1, outer || "rgba(140,160,200,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function shadowTexture() {
  const c = makeCanvas(256, 256);
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(128, 128, 4, 128, 128, 126);
  grd.addColorStop(0, "rgba(0,0,0,0.85)");
  grd.addColorStop(0.55, "rgba(0,0,0,0.35)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function envTexture() {
  const c = makeCanvas(1024, 512);
  const g = c.getContext("2d");
  const base = g.createLinearGradient(0, 0, 0, 512);
  base.addColorStop(0, "#141b2b");
  base.addColorStop(0.45, "#0a0e17");
  base.addColorStop(1, "#04050a");
  g.fillStyle = base;
  g.fillRect(0, 0, 1024, 512);

  const key = g.createRadialGradient(250, 150, 8, 250, 150, 330);
  key.addColorStop(0, "rgba(235,243,255,0.95)");
  key.addColorStop(0.25, "rgba(190,208,240,0.55)");
  key.addColorStop(1, "rgba(120,140,180,0)");
  g.fillStyle = key;
  g.fillRect(0, 0, 1024, 512);

  const rim = g.createRadialGradient(800, 320, 6, 800, 320, 260);
  rim.addColorStop(0, "rgba(214,132,96,0.55)");
  rim.addColorStop(1, "rgba(160,90,60,0)");
  g.fillStyle = rim;
  g.fillRect(0, 0, 1024, 512);

  const top = g.createRadialGradient(520, 20, 10, 520, 20, 300);
  top.addColorStop(0, "rgba(255,255,255,0.5)");
  top.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = top;
  g.fillRect(0, 0, 1024, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* 원형 궤도에 놓이는 텍스트 플레인 텍스처 */
function ringWordTexture(text) {
  const w = 512;
  const h = 96;
  const c = makeCanvas(w, h);
  const g = c.getContext("2d");
  g.clearRect(0, 0, w, h);
  g.fillStyle = "rgba(226,232,242,0.92)";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "300 24px 'Cormorant Garamond', 'Noto Serif KR', serif";
  const spaced = text.split("").join("\u2009");
  g.fillText(spaced, w / 2, h / 2, w - 24);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* 제품 라벨 (보틀 앞면에 감기는 곡면) */
function labelTexture(code, name, vol, ink) {
  const c = makeCanvas(1024, 1024);
  const g = c.getContext("2d");
  g.clearRect(0, 0, 1024, 1024);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = ink;

  g.globalAlpha = 0.8;
  g.font = "500 34px 'JetBrains Mono', monospace";
  g.fillText(String(code).split("").join("\u2009"), 512, 320);

  g.globalAlpha = 1;
  g.font = "300 132px 'Cormorant Garamond', 'Noto Serif KR', serif";
  const brand = "DALYUL".split("").join("\u2009");
  g.fillText(brand, 512, 440);

  g.globalAlpha = 0.95;
  g.font = "400 46px 'Inter', 'Noto Sans KR', sans-serif";
  g.fillText(String(name).toUpperCase(), 512, 545);

  g.globalAlpha = 0.7;
  g.font = "300 34px 'Inter', sans-serif";
  g.fillText(vol, 512, 680);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/* 성분 궤도 라벨 스프라이트 */
function ingTexture(label, index, active) {
  const w = 512;
  const h = 128;
  const c = makeCanvas(w, h);
  const g = c.getContext("2d");
  g.clearRect(0, 0, w, h);

  g.fillStyle = active ? "rgba(192,112,76,0.95)" : "rgba(214,222,234,0.55)";
  g.beginPath();
  g.arc(26, h / 2, active ? 6 : 4, 0, TAU);
  g.fill();

  g.fillStyle = active ? "rgba(255,255,255,1)" : "rgba(226,232,242,0.82)";
  g.font = "300 34px 'Cormorant Garamond', 'Noto Serif KR', serif";
  g.textBaseline = "middle";
  g.fillText(label, 56, h / 2);

  g.fillStyle = "rgba(150,160,176,0.75)";
  g.font = "400 18px 'Inter', sans-serif";
  g.fillText("0" + (index + 1), w - 60, h / 2);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* ---------------- 무대 ---------------- */

export class DalyulScene {
  constructor(canvas, opts) {
    this.canvas = canvas;
    this.opts = opts || {};
    this.motion = this.opts.motion !== false;
    this.reduced = !!this.opts.reduced;
    this.stage = "hero";
    this.stageProgress = 0;
    this.productMode = "serum";
    this.scrollVel = 0;
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    this.drag = { active: false, lastX: 0, yaw: 0, yawTarget: 0, pitch: 0 };
    this.focusId = null;
    this.running = false;
    this.ready = false;
    this.mobile = window.innerWidth < 860;
    this.ingMeshes = [];
    this.ingSprites = [];
  }

  async init() {
    const renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
    if (!renderer || !renderer.getContext()) throw new Error("WebGL unavailable");

    this.renderer = renderer;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, this.mobile ? 1.8 : 2);
    renderer.setPixelRatio(this.pixelRatio);
    renderer.setClearColor(0x050609, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050609, 0.048);
    this.scene = scene;

    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
    this.camera.position.set(0, 0.1, 6.2);
    this.lookAt = new THREE.Vector3(0.2, 0, 0);
    this.camera.lookAt(this.lookAt);

    /* 환경 반사 */
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const env = envTexture();
    this.envRT = pmrem.fromEquirectangular(env);
    scene.environment = this.envRT.texture;
    env.dispose();
    pmrem.dispose();

    /* 조명 */
    this.ambient = new THREE.HemisphereLight(0x93a3c4, 0x05060a, 0.55);
    scene.add(this.ambient);

    this.keyLight = new THREE.DirectionalLight(0xdce7ff, 2.35);
    this.keyLight.position.set(-3.4, 4.2, 3.6);
    scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0xf4e8d6, 1.8);
    this.rimLight.position.set(4.4, 1.2, -2.6);
    scene.add(this.rimLight);

    this.fillLight = new THREE.PointLight(0xdfe9ff, 8, 14, 2);
    this.fillLight.position.set(1.6, -1.4, 3.2);
    scene.add(this.fillLight);

    /* 유리 표면의 세로 하이라이트 */
    this.stripLight = new THREE.DirectionalLight(0xffffff, 0.9);
    this.stripLight.position.set(-2.6, 2.2, 5.4);
    scene.add(this.stripLight);

    this.moonLight = new THREE.PointLight(0xbcd0ff, 14, 22, 2);
    this.moonLight.position.set(-2.4, 1.8, -6.4);
    scene.add(this.moonLight);

    /* 달 */
    this.moonRig = new THREE.Group();
    this.moonRig.position.set(-2.9, 1.5, -9.4);
    scene.add(this.moonRig);

    const moonGeo = new THREE.SphereGeometry(1, 64, 48);
    this.moonUniforms = {
      map: { value: moonTexture() },
      glow: { value: new THREE.Color(0xb9c9ea) }
    };
    const moonMat = new THREE.ShaderMaterial({
      uniforms: this.moonUniforms,
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vN;
        varying vec3 vV;
        void main() {
          vUv = uv;
          vN = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform sampler2D map;
        uniform vec3 glow;
        varying vec2 vUv;
        varying vec3 vN;
        varying vec3 vV;
        void main() {
          vec3 n = normalize(vN);
          vec3 v = normalize(vV);
          float limb = pow(max(dot(n, v), 0.0), 0.5);
          vec3 base = texture2D(map, vUv).rgb;
          float key = max(dot(n, normalize(vec3(-0.55, 0.5, 0.66))), 0.0);
          float shade = 0.34 + 0.66 * smoothstep(-0.15, 0.95, key);
          vec3 col = base * shade * (0.3 + 0.7 * limb);
          col += glow * (0.05 * limb + 0.22 * pow(1.0 - limb, 3.0));
          float edge = smoothstep(0.0, 0.2, limb);
          gl_FragColor = vec4(col * (0.55 + 0.45 * edge), 1.0);
        }
      `
    });
    this.moon = new THREE.Mesh(moonGeo, moonMat);
    this.moon.scale.setScalar(2.35);
    this.moonRig.add(this.moon);

    const glowSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture("rgba(226,236,255,0.9)"),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.62
      })
    );
    glowSprite.scale.setScalar(12);
    glowSprite.position.z = -0.6;
    this.moonRig.add(glowSprite);
    this.moonGlow = glowSprite;

    /* 별 */
    this.stars = new THREE.Group();
    const starCount = this.mobile ? 600 : 1100;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 22 + Math.random() * 46;
      const theta = Math.random() * TAU;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) * 0.7;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 14;
      const tint = Math.random();
      colors[i * 3] = 0.72 + tint * 0.28;
      colors[i * 3 + 1] = 0.78 + tint * 0.22;
      colors[i * 3 + 2] = 0.86 + tint * 0.14;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.13,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      vertexColors: true,
      map: glowTexture("rgba(255,255,255,0.95)"),
      blending: THREE.AdditiveBlending
    });
    this.starPoints = new THREE.Points(starGeo, starMat);
    this.stars.add(this.starPoints);
    scene.add(this.stars);

    /* 궤도 텍스트 링 */
    this.rings = new THREE.Group();
    this.rings.position.set(0, 0.15, -0.6);
    scene.add(this.rings);

    this.ringGroups = [];
    const ringDefs = [
      { r: 2.34, y: 0.05, tilt: -0.42, text: "DALYUL · THE RHYTHM OF THE MOON", count: 11, speed: 0.055, opacity: 0.34, size: 0.13 },
      { r: 3.0, y: 0.0, tilt: 0.34, text: "BLACK MOON · WHITE MOON · FULL MOON", count: 10, speed: -0.04, opacity: 0.18, size: 0.11 },
      { r: 3.56, y: 0.0, tilt: -0.14, text: "22:00 · 22:05 · 22:10 · 03:00 · 07:00", count: 12, speed: 0.028, opacity: 0.12, size: 0.095 }
    ];

    ringDefs.forEach((def, idx) => {
      const group = new THREE.Group();
      group.rotation.x = def.tilt;
      group.rotation.z = idx * 0.3;
      const tex = ringWordTexture(def.text);
      const geo = new THREE.PlaneGeometry(def.size * 9.2, def.size * 1.7);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: def.opacity,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      });
      for (let i = 0; i < def.count; i++) {
        const a = (i / def.count) * TAU;
        const m = new THREE.Mesh(geo, mat);
        m.position.set(Math.sin(a) * def.r, 0.05 + Math.sin(a * 3) * 0.03, Math.cos(a) * def.r);
        m.rotation.y = a;
        group.add(m);
      }
      const lineGeo = new THREE.RingGeometry(def.r - 0.002, def.r + 0.002, 220);
      const lineMat = new THREE.MeshBasicMaterial({
        color: 0x9fb0cc,
        transparent: true,
        opacity: def.opacity * 0.28,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const line = new THREE.Mesh(lineGeo, lineMat);
      line.rotation.x = -Math.PI / 2;
      group.add(line);
      this.rings.add(group);
      this.ringGroups.push({ group, def, speed: def.speed });
    });

    /* 제품 */
    this.productRig = new THREE.Group();
    scene.add(this.productRig);
    this.night = 0;
    this.dawnColor = new THREE.Color(0xffd9b0);
    this.coolColor = new THREE.Color(0xbcd0ff);
    this.nightMoonColor = new THREE.Color(0xbcd0ff);

    this.serum = this.buildBottle({
      bodyRadius: 0.6,
      bodyHeight: 1.62,
      sphereRadius: 0.52,
      bodyColor: 0x0b0c0e,
      glass: true,
      ink: "rgba(237,239,242,0.94)",
      code: this.opts.serumCode || "DALYUL SERUM 01",
      name: this.opts.serumEn || "NIGHT SERUM",
      vol: "30 ml / 1.01 fl. oz.",
      disc: 0xc9ced8
    });
    this.serum.position.x = -0.02;
    this.productRig.add(this.serum);

    this.cream = this.buildBottle({
      bodyRadius: 0.62,
      bodyHeight: 1.5,
      sphereRadius: 0.55,
      bodyColor: 0xedeeea,
      glass: false,
      ink: "rgba(20,22,26,0.88)",
      code: this.opts.creamCode || "DALYUL CREAM 02",
      name: this.opts.creamEn || "DAILY CREAM",
      vol: "50 ml / 1.69 fl. oz.",
      disc: 0xdadde2
    });
    this.cream.position.x = 0.66;
    this.cream.position.y = -0.02;
    this.productRig.add(this.cream);

    /* 세럼 방울 — 액트 3에서 캡이 열리면 맺히고 떨어집니다 */
    this.droplet = new THREE.Mesh(
      new THREE.SphereGeometry(1, 24, 18),
      new THREE.MeshPhysicalMaterial({
        color: 0x241609,
        roughness: 0.03,
        metalness: 0.2,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.3
      })
    );
    this.droplet.visible = false;
    this.droplet.material.userData.decal = true;
    this.droplet.position.set(0, 0.92, 0.1);
    this.serum.add(this.droplet);

    /* 접지 그림자 */
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 3.4),
      new THREE.MeshBasicMaterial({
        map: shadowTexture(),
        transparent: true,
        opacity: 0.75,
        depthWrite: false
      })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -1.12;
    this.shadow = shadow;
    this.productRig.add(shadow);

    /* 성분 궤도 */
    this.ingGroup = new THREE.Group();
    this.ingGroup.position.set(0, 0.1, -0.2);
    this.ingGroup.rotation.x = 0.16;
    scene.add(this.ingGroup);
    this.ingItems = [];

    const ingList = (this.opts.ingredients || []).slice(0, 6);
    ingList.forEach((ing, i) => {
      const tex = ingTexture(ing.label, i, false);
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        opacity: 0
      });
      const sprite = new THREE.Sprite(mat);
      sprite.scale.set(1.16, 0.29, 1);
      sprite.userData = { id: ing.id, index: i, base: tex };
      this.ingGroup.add(sprite);
      this.ingSprites.push(sprite);

      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 12, 10),
        new THREE.MeshBasicMaterial({ color: 0xdbe4f4, transparent: true, opacity: 0.9 })
      );
      this.ingGroup.add(dot);

      this.ingItems.push({ sprite, dot, angle: (i / ingList.length) * TAU, id: ing.id, index: i, hover: 0 });
    });

    const orbitLine = new THREE.Mesh(
      new THREE.RingGeometry(1.86, 1.875, 260),
      new THREE.MeshBasicMaterial({
        color: 0x9fb0cc,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    orbitLine.rotation.x = -Math.PI / 2;
    this.orbitLine = orbitLine;
    this.ingGroup.add(orbitLine);

    /* 미세 먼지 */
    const dustCount = this.mobile ? 100 : 200;
    const dustPos = new Float32Array(dustCount * 3);
    const dustSeed = [];
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 10;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 6;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 5;
      dustSeed.push(Math.random());
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    this.dust = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({
        size: 0.028,
        color: 0xcdd8ea,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        map: glowTexture("rgba(255,255,255,0.9)"),
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true
      })
    );
    this.dustSeed = dustSeed;
    scene.add(this.dust);

    /* 상태 목표값 */
    this.shots = this.buildShots();
    this.applyShot(this.stage, true);

    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();

    this.clock = new THREE.Clock();
    this.frameTimes = [];
    this.qualityStep = 0;
    this.renderScale = 1;
    this.resize();
    this.bind();
    this.setProduct("serum", true);
    this.ready = true;
    this.start();

    return this;
  }

  buildShots() {
    const desktop = {
      hero: {
        cam: [0, 0.12, 6.15], look: [0.5, 0.02, 0], rig: [1.05, -0.04, 0.2], rigScale: 0.95,
        rotY: -0.42, moon: [-1.2, 4.0, -14], moonScale: 0.6, ring: 1.0, ing: 0, dust: 0.9, product: 1
      },
      ritual: {
        cam: [0, 0.22, 7.6], look: [-0.8, 0.2, -1.2], rig: [2.6, -0.7, -1.9], rigScale: 0.8,
        rotY: 0.12, moon: [3.1, 3.1, -12], moonScale: 0.62, ring: 0.4, ing: 0, dust: 0.6, product: 0
      },
      serum: {
        cam: [0, 0.05, 6.1], look: [-0.3, 0.02, 0], rig: [-1.55, -0.05, 0.2], rigScale: 0.94,
        rotY: -0.35, moon: [4.1, 3.0, -11.5], moonScale: 0.5, ring: 0.28, ing: 0, dust: 0.5, product: 1
      },
      ingredients: {
        cam: [0, 0.25, 6.9], look: [0, 0.12, 0], rig: [0.6, 0, -0.4], rigScale: 0.55,
        rotY: -0.2, moon: [-3.8, 2.4, -11.5], moonScale: 0.55, ring: 0.18, ing: 1, dust: 0.45, product: 0.45
      },
      cream: {
        cam: [0, 0.05, 6.1], look: [0.3, 0.02, 0], rig: [1.55, -0.07, 0.2], rigScale: 0.94,
        rotY: 0.38, moon: [-4.1, 3.0, -11.5], moonScale: 0.5, ring: 0.28, ing: 0, dust: 0.5, product: 1
      },
      texture: {
        cam: [0, 0.3, 8.6], look: [0, 0.2, 0], rig: [3.4, -0.9, -3.2], rigScale: 0.8,
        rotY: 0.2, moon: [-4.2, 2.6, -12], moonScale: 0.7, ring: 0.1, ing: 0, dust: 0.35, product: 0.2
      },
      dual: {
        cam: [0, 0.1, 5.5], look: [0, 0, 0], rig: [0, -0.02, 0.5], rigScale: 1.0,
        rotY: -0.12, moon: [-0.4, 2.3, -10.5], moonScale: 0.7, ring: 0.25, ing: 0, dust: 0.5, product: 1
      },
      close: {
        cam: [0, 0.32, 8.4], look: [0, 0.15, 0], rig: [3.6, -0.9, -3.4], rigScale: 0.8,
        rotY: 0.25, moon: [-0.6, -0.2, -7.2], moonScale: 1.15, ring: 0.1, ing: 0, dust: 0.4, product: 0.18
      }
    };

    const mobile = {
      hero: {
        cam: [0, 0.05, 7.2], look: [0, -0.6, 0], rig: [0.2, -1.9, 0.5], rigScale: 0.56,
        rotY: -0.4, moon: [-1.6, 3.0, -11], moonScale: 0.5, ring: 0.8, ing: 0, dust: 0.7, product: 0.95
      },
      ritual: {
        cam: [0, 0.25, 8.4], look: [0, 0.2, -1], rig: [1.8, -0.8, -1.8], rigScale: 0.75,
        rotY: 0.1, moon: [2.2, 2.8, -11], moonScale: 0.55, ring: 0.4, ing: 0, dust: 0.55, product: 0
      },
      serum: {
        cam: [0, 0.1, 6.0], look: [0, 0.05, 0], rig: [0, 0.2, 0.4], rigScale: 1.05,
        rotY: -0.3, moon: [2.8, 2.2, -10.4], moonScale: 0.55, ring: 0.25, ing: 0, dust: 0.45, product: 1
      },
      ingredients: {
        cam: [0, 0.3, 7.8], look: [0, 0.1, 0], rig: [0, 0.45, -0.6], rigScale: 0.5,
        rotY: -0.2, moon: [-3.2, 2.6, -11], moonScale: 0.7, ring: 0.15, ing: 1, dust: 0.4, product: 0.35
      },
      cream: {
        cam: [0, 0.1, 6.0], look: [0, 0.05, 0], rig: [0, 0.2, 0.4], rigScale: 1.05,
        rotY: 0.35, moon: [-2.6, 2.2, -10.4], moonScale: 0.55, ring: 0.25, ing: 0, dust: 0.45, product: 1
      },
      texture: {
        cam: [0, 0.3, 8.6], look: [0, 0.2, 0], rig: [3.4, -0.8, -3.2], rigScale: 0.8,
        rotY: 0.2, moon: [-4.2, 2.6, -12], moonScale: 0.7, ring: 0.1, ing: 0, dust: 0.3, product: 0.2
      },
      dual: {
        cam: [0, 0.15, 7.4], look: [0, 0, 0], rig: [0, 0.1, 0.4], rigScale: 0.95,
        rotY: -0.12, moon: [-0.4, 2.4, -10], moonScale: 0.9, ring: 0.22, ing: 0, dust: 0.45, product: 1
      },
      close: {
        cam: [0, 0.35, 8.6], look: [0, 0.15, 0], rig: [3.6, -0.9, -3.4], rigScale: 0.8,
        rotY: 0.25, moon: [-0.6, 0.6, -6.6], moonScale: 1.35, ring: 0.1, ing: 0, dust: 0.35, product: 0.15
      }
    };

    return { desktop, mobile };
  }

  buildBottle(o) {
    const group = new THREE.Group();

    const bodyMat = o.glass
      ? new THREE.MeshPhysicalMaterial({
          color: o.bodyColor,
          roughness: 0.05,
          metalness: 0,
          clearcoat: 1,
          clearcoatRoughness: 0.04,
          ior: 1.52,
          specularIntensity: 1,
          envMapIntensity: 1.1
        })
      : new THREE.MeshPhysicalMaterial({
          color: o.bodyColor,
          roughness: 0.16,
          metalness: 0,
          clearcoat: 0.9,
          clearcoatRoughness: 0.12,
          sheen: 0.35,
          sheenColor: new THREE.Color(0xfff6e8),
          sheenRoughness: 0.6,
          envMapIntensity: 0.9
        });

    const h = o.bodyHeight;
    const r = o.bodyRadius;
    const top = h * 0.38;
    const bottom = -h * 0.5;
    const profile = [
      new THREE.Vector2(0.001, bottom),
      new THREE.Vector2(r * 0.55, bottom),
      new THREE.Vector2(r * 0.93, bottom + 0.02),
      new THREE.Vector2(r, bottom + 0.1),
      new THREE.Vector2(r, top - 0.12),
      new THREE.Vector2(r * 0.96, top),
      new THREE.Vector2(r * 0.82, top + 0.07),
      new THREE.Vector2(r * 0.5, top + 0.11),
      new THREE.Vector2(r * 0.34, top + 0.12),
      new THREE.Vector2(0.001, top + 0.12)
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 64), bodyMat);
    group.add(body);

    if (o.glass) {
      /* 세럼 액체 — 유리에 색을 입히지 않고 액체가 스스로 색을 갖습니다 */
      const liquid = new THREE.Mesh(
        new THREE.CylinderGeometry(r * 0.88, r * 0.88, h * 0.78, 32),
        new THREE.MeshPhysicalMaterial({
          color: 0x160f0a,
          roughness: 0.06,
          metalness: 0.15,
          clearcoat: 1,
          clearcoatRoughness: 0.08,
          envMapIntensity: 1.1
        })
      );
      liquid.position.y = bottom + h * 0.4;
      group.add(liquid);
    }

    const sphere = new THREE.Mesh(new THREE.SphereGeometry(o.sphereRadius, 44, 32), bodyMat);
    sphere.position.y = top + 0.14 + o.sphereRadius * 0.96;
    group.add(sphere);
    group.userData.cap = sphere;
    group.userData.capBaseY = sphere.position.y;

    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(o.sphereRadius * 0.4, o.sphereRadius * 0.46, 0.16, 48),
      bodyMat
    );
    neck.position.y = top + 0.1;
    group.add(neck);

    const metalMat = new THREE.MeshStandardMaterial({
      color: o.disc,
      metalness: 1,
      roughness: 0.24,
      envMapIntensity: 1.4
    });

    const disc = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.16, r * 1.16, 0.026, 56), metalMat);
    disc.position.y = bottom - 0.014;
    group.add(disc);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.14, 0.008, 8, 90), metalMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = bottom + 0.005;
    group.add(ring);

    const labelMat = new THREE.MeshBasicMaterial({
      map: labelTexture(o.code, o.name, o.vol, o.ink),
      transparent: true,
      depthWrite: false,
      opacity: 0.96,
      toneMapped: false
    });
    labelMat.userData.decal = true;
    const radius = r + 0.008;
    const labelHeight = Math.min(0.82, h * 0.52);
    const label = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, labelHeight, 64, 1, true, -0.52, 1.04),
      labelMat
    );
    label.position.y = -h * 0.04;
    group.add(label);

    const labelBack = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, labelHeight, 32, 1, true, Math.PI - 0.3, 0.6),
      new THREE.MeshBasicMaterial({
        map: labelTexture("", "", "", o.ink),
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        toneMapped: false
      })
    );
    labelBack.material.userData.decal = true;
    labelBack.position.y = -h * 0.04;
    group.add(labelBack);

    group.traverse((m) => {
      if (m.isMesh) m.frustumCulled = true;
    });

    return group;
  }

  /* ---------- 상태 ---------- */

  setStage(name) {
    if (!this.shots) return;
    if (this.stage === name) return;
    this.stage = name;
    this.stageProgress = 0;
    this.applyShot(name);
  }

  setStageProgress(p) {
    this.stageProgress = clamp(p, 0, 1);
  }

  /* 밤의 시계 0..1 — 달 고도 · 광원 색온도 · 노출을 함께 구동 */
  setNight(v) {
    this.night = clamp(v, 0, 1);
  }

  applyShot(name, instant) {
    const pack = this.mobile ? this.shots.mobile : this.shots.desktop;
    const shot = pack[name] || pack.hero;
    this.shot = shot;
    if (instant) {
      this.camPos = new THREE.Vector3().fromArray(shot.cam);
      this.lookAt = new THREE.Vector3().fromArray(shot.look);
      this.rigPos = new THREE.Vector3().fromArray(shot.rig);
      this.rigScale = shot.rigScale;
      this.rotY = shot.rotY;
      this.moonPos = new THREE.Vector3().fromArray(shot.moon);
      this.moonScale = shot.moonScale;
      this.ringOpacity = shot.ring;
      this.ingOpacity = shot.ing;
      this.dustOpacity = shot.dust;
      this.productOpacity = shot.product;
      this.applyInstant();
    }
  }

  applyInstant() {
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.lookAt);
    this.productRig.position.copy(this.rigPos);
    this.productRig.scale.setScalar(this.rigScale);
    this.productRig.rotation.y = this.rotY + this.drag.yaw;
    this.moonRig.position.copy(this.moonPos);
    this.moonRig.scale.setScalar(this.moonScale);
  }

  setProduct(mode, instant) {
    this.productMode = mode;
    const showSerum = mode !== "cream";
    const showCream = mode !== "serum";
    this.serum.visible = showSerum;
    this.cream.visible = showCream;

    if (mode === "duo") {
      this.serum.position.set(-0.58, 0.02, -0.1);
      this.serum.scale.setScalar(0.86);
      this.serum.rotation.y = 0.32;
      this.cream.position.set(0.62, -0.02, 0.12);
      this.cream.scale.setScalar(0.92);
      this.cream.rotation.y = -0.3;
      this.targetRigX = 0;
    } else if (mode === "cream") {
      this.serum.position.set(-0.02, 0, 0);
      this.serum.scale.setScalar(1);
      this.cream.position.set(0, 0, 0);
      this.cream.scale.setScalar(1.02);
      this.cream.rotation.y = 0;
    } else {
      this.serum.position.set(0, 0, 0);
      this.serum.scale.setScalar(1);
      this.serum.rotation.y = 0;
      this.cream.position.set(0.66, -0.02, 0);
      this.cream.scale.setScalar(1);
    }

    /* 라이팅 톤: 블랙 문 / 화이트 문 / 이클립스 */
    const tone = mode === "cream"
      ? { key: 0xfff4e8, rim: 0x8fb4e0, moon: 0xf0f3ff, exp: 1.0 }
      : mode === "duo"
        ? { key: 0xe6d6ff, rim: 0xff5a1e, moon: 0xc9d4ff, exp: 0.98 }
        : { key: 0xdce7ff, rim: 0xf4e8d6, moon: 0xbcd0ff, exp: 0.95 };

    this.lightTone = {
      key: new THREE.Color(tone.key),
      rim: new THREE.Color(tone.rim),
      moon: new THREE.Color(tone.moon),
      exp: tone.exp
    };
    this.punch = instant ? 0 : 1;
    if (instant) {
      this.keyLight.color.copy(this.lightTone.key);
      this.rimLight.color.copy(this.lightTone.rim);
      this.moonLight.color.copy(this.lightTone.moon);
      this.renderer.toneMappingExposure = tone.exp;
    }
  }

  setScrollVelocity(v) {
    this.scrollVel = clamp(v, -3.5, 3.5);
  }

  setPointer(x, y) {
    this.pointer.tx = clamp(x, -1, 1);
    this.pointer.ty = clamp(y, -1, 1);
  }

  dragStart(x, y) {
    this.drag.active = true;
    this.drag.lastX = x;
    this.drag.lastY = y;
  }

  dragMove(x, y) {
    if (!this.drag.active) return;
    const dx = x - this.drag.lastX;
    const dy = y - this.drag.lastY;
    this.drag.lastX = x;
    this.drag.lastY = y;
    this.drag.yawTarget += dx * 0.008;
    this.drag.pitch = clamp(this.drag.pitch + dy * 0.004, -0.35, 0.35);
  }

  dragEnd() {
    this.drag.active = false;
  }

  setMotion(on) {
    this.motion = !!on;
    if (!on) {
      this.scrollVel = 0;
      this.pointer.tx = 0;
      this.pointer.ty = 0;
    }
  }

  setFocus(id) {
    this.focusId = id;
    this.ingItems.forEach((item) => {
      const active = item.id === id;
      const tex = ingTexture(
        (this.opts.ingredients || [])[item.index]
          ? this.opts.ingredients[item.index].label
          : "",
        item.index,
        active
      );
      item.sprite.material.map.dispose();
      item.sprite.material.map = tex;
      item.sprite.material.needsUpdate = true;
      item.targetHover = active ? 1 : 0;
    });
  }

  pulseIngredient(id) {
    const item = this.ingItems.find((i) => i.id === id);
    if (item) item.pulse = 1;
  }

  hitTest(clientX, clientY) {
    if (!this.raycaster || !this.ingSprites.length) return null;
    const rect = this.canvas.getBoundingClientRect();
    this.ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const hits = this.raycaster.intersectObjects(this.ingSprites, false);
    if (hits.length) return hits[0].object.userData.id;
    return null;
  }

  bind() {
    this.onResize = () => this.resize();
    window.addEventListener("resize", this.onResize, { passive: true });

    this.onVisibility = () => {
      if (document.hidden) this.stop();
      else this.start();
    };
    document.addEventListener("visibilitychange", this.onVisibility);

    this.canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.stop();
      if (this.opts.onContextLost) this.opts.onContextLost();
    });
  }

  resize() {
    if (!this.renderer) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.mobile = w < 860;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(this.pixelRatio * (this.renderScale || 1));
    this.renderer.setSize(w, h, false);

    /* 모바일/데스크톱 샷이 다르므로 현재 섹션 샷을 다시 적용 */
    const pack = this.mobile ? this.shots.mobile : this.shots.desktop;
    this.shot = pack[this.stage] || pack.hero;
    if (this.shot) {
      const s = this.shot;
      this.camTarget = new THREE.Vector3().fromArray(s.cam);
      this.lookTarget = new THREE.Vector3().fromArray(s.look);
      this.rigTarget = new THREE.Vector3().fromArray(s.rig);
      this.rigScaleTarget = s.rigScale;
      this.moonTarget = new THREE.Vector3().fromArray(s.moon);
      this.moonScaleTarget = s.moonScale;
    }
    if (!this.running) this.renderFrame(0);
  }

  /* 프레임이 무거우면 해상도를 낮춰 부드러움을 지킵니다 */
  watchPerformance(dt) {
    if (!this.motion || this.qualityStep > 1) return;
    this.frameTimes.push(dt);
    if (this.frameTimes.length < 70) return;
    const avg = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
    this.frameTimes = [];
    if (avg > 0.045 && this.renderScale > 0.7) {
      this.renderScale = this.qualityStep === 0 ? 0.78 : 0.62;
      this.qualityStep += 1;
      this.resize();
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.clock.start();
    let last = 0;
    const loop = (now) => {
      if (!this.running) return;
      this.frame = requestAnimationFrame(loop);
      const minGap = this.qualityStep > 0 ? 30 : 0;
      if (minGap && now - last < minGap) return;
      last = now;
      this.renderFrame();
    };
    this.frame = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    if (this.frame) cancelAnimationFrame(this.frame);
  }

  renderFrame(dtFixed) {
    if (!this.ready) return;
    const dt = dtFixed !== undefined ? dtFixed : Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;
    const m = this.motion ? 1 : 0;

    const pack = this.mobile ? this.shots.mobile : this.shots.desktop;
    const shot = pack[this.stage] || pack.hero;
    this.shot = shot;

    /* 목표값 */
    this.camTarget = new THREE.Vector3().fromArray(shot.cam);
    this.lookTarget = new THREE.Vector3().fromArray(shot.look);
    this.rigTarget = new THREE.Vector3().fromArray(shot.rig);
    this.rigScaleTarget = shot.rigScale;
    this.moonTarget = new THREE.Vector3().fromArray(shot.moon);
    this.moonScaleTarget = shot.moonScale;
    this.ringTarget = shot.ring;
    this.ingTarget = shot.ing;
    this.dustTarget = shot.dust;
    this.productTarget = shot.product;

    /* 스크롤 깊이에 따라 카메라가 천천히 밀고 나감 */
    const push = this.stageProgress * 0.55 * m;
    this.camTarget.z -= push;
    this.camTarget.y += this.stageProgress * 0.12 * m;

    /* 제품 전환 시 짧은 카메라 펀치 */
    if (this.punch > 0.002) {
      this.camTarget.z -= this.punch * 0.5;
      this.camTarget.x += this.punch * 0.16;
      this.punch *= Math.exp(-dt * 2.8);
    } else if (this.punch) {
      this.punch = 0;
    }

    const k = 1 - Math.exp(-dt * 3.4);
    this.camera.position.lerp(this.camTarget, k);
    this.lookAt.lerp(this.lookTarget, k);
    this.camera.lookAt(this.lookAt);

    /* 제품 */
    this.rigPos = this.rigPos || this.productRig.position.clone();
    this.rigPos.lerp(this.rigTarget, k);
    this.productRig.position.copy(this.rigPos);

    /* 포인터 시차 */
    this.pointer.x = lerp(this.pointer.x, this.pointer.tx * m, 1 - Math.exp(-dt * 3));
    this.pointer.y = lerp(this.pointer.y, this.pointer.ty * m, 1 - Math.exp(-dt * 3));

    const scaleTarget = this.rigScaleTarget * (1 + (this.focusId ? 0.02 : 0));
    this.rigScale = lerp(this.rigScale || scaleTarget, scaleTarget, k);
    this.productRig.scale.setScalar(this.rigScale);

    this.drag.yaw = lerp(this.drag.yaw, this.drag.yawTarget, 1 - Math.exp(-dt * 4));
    if (!this.drag.active && m) this.drag.yawTarget += dt * 0.06;

    const baseRot = shot.rotY + this.stageProgress * 0.9 * m;
    this.productRig.rotation.y = baseRot + this.drag.yaw + this.pointer.x * 0.28;
    this.productRig.rotation.x = this.pointer.y * -0.1 + this.drag.pitch * 0.6;
    this.productRig.position.x += this.pointer.x * 0.12;
    this.productRig.position.y += Math.sin(t * 0.8) * 0.035 * m + this.pointer.y * 0.05;

    /* 제품 투명도 (섹션에 따라 약하게) */
    const opTarget = this.productTarget;
    this.productOpacity = lerp(this.productOpacity === undefined ? opTarget : this.productOpacity, opTarget, k);
    const applyOpacity = (group) => {
      group.traverse((o) => {
        if (!o.isMesh || !o.material) return;
        const mat = o.material;
        if (mat.userData && mat.userData.decal) return;
        if (o.userData.baseOpacity === undefined) {
          o.userData.baseOpacity = mat.opacity === undefined ? 1 : mat.opacity;
        }
        const value = o.userData.baseOpacity * this.productOpacity;
        if (mat.opacity !== value) mat.opacity = value;
        const wantTransparent = value < 0.985;
        if (mat.transparent !== wantTransparent) {
          mat.transparent = wantTransparent;
          mat.needsUpdate = true;
        }
        mat.depthWrite = !wantTransparent;
      });
    };
    applyOpacity(this.serum);
    applyOpacity(this.cream);
    if (this.shadow) this.shadow.material.opacity = 0.75 * this.productOpacity;

    /* 달 */
    if (this.stage === "ritual" && this.night > 0) {
      const alt = Math.sin(this.night * Math.PI);
      this.moonTarget.y += alt * 1.5 - 0.35;
      this.moonTarget.x += (this.night - 0.5) * 1.8;
      const dawn = clamp((this.night - 0.72) / 0.28, 0, 1);
      this.moonLight.color.copy(this.coolColor).lerp(this.dawnColor, dawn);
      this.moonGlow.material.color.copy(this.coolColor).lerp(this.dawnColor, dawn);
      this.moonScaleTarget *= 1 - alt * 0.12;
    }
    this.moonPos.lerp(this.moonTarget, k);
    this.moonRig.position.copy(this.moonPos);
    this.moonScale = lerp(this.moonScale === undefined ? this.moonScaleTarget : this.moonScale, this.moonScaleTarget, k);
    this.moonRig.scale.setScalar(this.moonScale);
    if (m) this.moonRig.rotation.y += dt * 0.012;
    this.moonGlow.material.opacity = 0.6 + Math.sin(t * 0.6) * 0.05 * m;

    /* 궤도 텍스트 */
    this.ringOpacity = lerp(this.ringOpacity === undefined ? this.ringTarget : this.ringOpacity, this.ringTarget, k);
    this.ringGroups.forEach((r, i) => {
      r.group.rotation.y += dt * r.speed * m + this.scrollVel * dt * 0.18 * (i % 2 ? -1 : 1);
      r.group.children.forEach((child) => {
        if (child.isMesh && child.material && child.material.transparent && child.geometry.type === "PlaneGeometry") {
          child.material.opacity = r.def.opacity * this.ringOpacity;
        }
      });
    });
    this.rings.rotation.z = Math.sin(t * 0.2) * 0.05 * m;

    /* 별 · 먼지 */
    this.starPoints.rotation.y += dt * 0.004 * m;
    this.dust.material.opacity = 0.5 * this.dustTarget;
    if (m) {
      const pos = this.dust.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) + dt * (0.05 + this.dustSeed[i] * 0.09);
        if (y > 3) y = -3;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    }

    /* 성분 궤도 */
    this.ingOpacity = lerp(this.ingOpacity === undefined ? this.ingTarget : this.ingOpacity, this.ingTarget, k);
    this.orbitLine.material.opacity = 0.32 * this.ingOpacity;
    this.ingGroup.visible = this.ingOpacity > 0.02;
    this.ingItems.forEach((item, i) => {
      const a = item.angle + t * 0.18 * m + this.scrollVel * 0.1;
      const rx = 2.0;
      const rz = 1.25;
      item.sprite.position.set(Math.cos(a) * rx, Math.sin(a * 2) * 0.12, Math.sin(a) * rz);
      item.dot.position.copy(item.sprite.position);
      item.dot.position.y -= 0.0;

      const hover = item.targetHover || 0;
      item.hover = lerp(item.hover || 0, hover, 1 - Math.exp(-dt * 8));
      item.pulse = Math.max(0, (item.pulse || 0) - dt * 1.6);
      const s = 1 + item.hover * 0.16 + item.pulse * 0.2;
      item.sprite.scale.set(1.16 * s, 0.29 * s, 1);
      item.sprite.material.opacity = (0.85 + item.hover * 0.15) * this.ingOpacity;
      const dotScale = 1 + item.hover * 0.9 + item.pulse * 0.8;
      item.dot.scale.setScalar(dotScale);
      item.dot.material.opacity = 0.85 * this.ingOpacity;
      item.dot.material.color.setHex(item.hover > 0.4 ? 0xc0704c : 0xdbe4f4);
    });

    /* 액트 진행에 따른 캡 분해 · 세럼 방울 */
    if (this.serum.userData.cap) {
      const cap = this.serum.userData.cap;
      const sp = this.stage === "serum" ? this.stageProgress : 0;
      const lift = ease(clamp((sp - 0.08) / 0.34, 0, 1));
      cap.position.y = lerp(cap.position.y, this.serum.userData.capBaseY + lift * 0.46, k);
      cap.rotation.y += dt * 0.55 * m * lift;

      if (this.droplet) {
        const grow = clamp((sp - 0.4) / 0.12, 0, 1);
        const fall = clamp((sp - 0.52) / 0.22, 0, 1);
        const fade = clamp((sp - 0.74) / 0.14, 0, 1);
        const size = 0.038 * grow * (1 - fade);
        this.droplet.visible = size > 0.0006;
        this.droplet.position.y = lerp(0.94, 0.6, fall);
        this.droplet.scale.setScalar(Math.max(size, 0.0001));
      }
    }

    if (this.cream.userData.cap) {
      const ccap = this.cream.userData.cap;
      const cp = this.stage === "cream" ? this.stageProgress : 0;
      const twist = ease(clamp((cp - 0.08) / 0.3, 0, 1));
      ccap.rotation.y = twist * Math.PI * 0.5;
      ccap.position.y = lerp(ccap.position.y, this.cream.userData.capBaseY + twist * 0.22, k);
    }

    /* 조명 톤 전환 */
    if (this.lightTone) {
      this.keyLight.color.lerp(this.lightTone.key, k);
      this.rimLight.color.lerp(this.lightTone.rim, k);
      this.moonLight.color.lerp(this.lightTone.moon, k);
      this.renderer.toneMappingExposure = lerp(this.renderer.toneMappingExposure, this.lightTone.exp, k);
    }

    this.ambient.intensity = 0.5 + Math.sin(t * 0.4) * 0.04 * m;

    this.renderer.render(this.scene, this.camera);
    if (dtFixed === undefined) this.watchPerformance(dt);
  }

  dispose() {
    this.stop();
    window.removeEventListener("resize", this.onResize);
    document.removeEventListener("visibilitychange", this.onVisibility);
    if (this.renderer) this.renderer.dispose();
  }
}
