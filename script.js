/* =========================================================
   NEHA GAHLOT — Cinematic 3D Portfolio
   Vanilla JS · Three.js (particles) · GSAP (scroll choreography)
   ========================================================= */
(() => {
  "use strict";
  document.documentElement.classList.add("js");

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);
  if (hasGSAP) gsap.registerPlugin(ScrollTrigger);

  const mouse = { x: innerWidth / 2, y: innerHeight / 2, nx: 0, ny: 0 };
  addEventListener("pointermove", (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    mouse.nx = (e.clientX / innerWidth) * 2 - 1;
    mouse.ny = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });

  /* ---------------------------------------------------------
     DATA — real commits pulled from GitHub
  --------------------------------------------------------- */
  const REPOS = {
    "BOOK-RECOMMENDER": { color: "#c8ff3d", url: "https://github.com/Nehaa324/BOOK-RECOMMENDER" },
    "TIC-TAC-TOE-AI-GAME": { color: "#b48cff", url: "https://github.com/Nehaa324/TIC-TAC-TOE-AI-GAME" },
    "Nehaa324": { color: "#2ef2c9", url: "https://github.com/Nehaa324/Nehaa324" },
    "SIMPLE-RULE-BASED-CHATBOT": { color: "#3ddc97", url: "https://github.com/Nehaa324/SIMPLE-RULE-BASED-CHATBOT" },
  };
  const COMMITS = [
    ["SIMPLE-RULE-BASED-CHATBOT", "9f56973", "2024-08-07T13:52:43Z", "Add files via upload"],
    ["SIMPLE-RULE-BASED-CHATBOT", "af452fa", "2024-08-07T13:45:27Z", "README.md"],
    ["Nehaa324", "74bcdef", "2024-08-07T12:40:52Z", "README.md"],
    ["BOOK-RECOMMENDER", "4135479", "2024-08-07T12:08:16Z", "Delete TIC TAC TOE AI directory"],
    ["BOOK-RECOMMENDER", "f096e36", "2024-08-07T12:03:10Z", "README.md"],
    ["TIC-TAC-TOE-AI-GAME", "44a61ed", "2024-08-07T11:59:40Z", "Add files via upload"],
    ["TIC-TAC-TOE-AI-GAME", "71aff38", "2024-08-07T11:54:08Z", "README.md"],
    ["TIC-TAC-TOE-AI-GAME", "3afec66", "2024-08-07T11:47:22Z", "README.md"],
    ["BOOK-RECOMMENDER", "6f3d596", "2024-08-04T06:41:42Z", "Add files via upload"],
    ["BOOK-RECOMMENDER", "914f426", "2024-08-04T06:38:38Z", "README.md"],
    ["BOOK-RECOMMENDER", "43389a6", "2024-08-04T06:34:14Z", "README.md"],
    ["BOOK-RECOMMENDER", "24f0c1f", "2024-08-02T16:41:55Z", "Add files via upload"],
    ["BOOK-RECOMMENDER", "4fe5b0a", "2024-08-02T16:35:35Z", "README.md"],
    ["BOOK-RECOMMENDER", "f800030", "2024-08-02T16:34:51Z", "README.md"],
    ["BOOK-RECOMMENDER", "d4e7f26", "2024-08-02T16:30:08Z", "README.md"],
    ["BOOK-RECOMMENDER", "8495e3c", "2024-08-02T16:28:28Z", "README.md"],
    ["BOOK-RECOMMENDER", "4ef8834", "2024-08-02T16:27:16Z", "README.md"],
    ["BOOK-RECOMMENDER", "773bb36", "2024-08-02T16:26:02Z", "README.md"],
    ["BOOK-RECOMMENDER", "c12bbfb", "2024-08-02T16:15:29Z", "README.md"],
    ["BOOK-RECOMMENDER", "dda30c1", "2024-08-02T16:03:01Z", "README.md"],
    ["BOOK-RECOMMENDER", "e5b193e", "2024-08-02T15:59:29Z", "README.md"],
    ["BOOK-RECOMMENDER", "cbf073e", "2024-08-02T15:35:46Z", "README.md"],
    ["BOOK-RECOMMENDER", "0bb2901", "2024-08-02T15:31:13Z", "README.md"],
    ["BOOK-RECOMMENDER", "4ba943d", "2024-08-02T14:16:38Z", "Initial commit"],
  ].map(([repo, sha, date, msg]) => ({ repo, sha, date: new Date(date), msg }));

  const fmtDate = (d) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const fmtTime = (d) => d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

  /* ---------------------------------------------------------
     1. PARTICLE ENGINE — 9 morphing formations, one per scene
  --------------------------------------------------------- */
  const Scene = (() => {
    if (!window.THREE) return { setShape() {}, setTheme() {} };
    const canvas = $("#webgl");
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
    } catch (e) { return { setShape() {}, setTheme() {} }; }

    const isMobile = innerWidth < 768;
    const N = isMobile ? 3200 : 7000;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(innerWidth, innerHeight);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 100);
    camera.position.set(0, 0, isMobile ? 11 : 9);

    const rnd = Math.random;
    const j = (s) => (rnd() - 0.5) * s;
    const gen = (fn) => { const a = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const p = fn(i); a[i * 3] = p[0]; a[i * 3 + 1] = p[1]; a[i * 3 + 2] = p[2]; } return a; };
    const rotX = (p, a) => [p[0], p[1] * Math.cos(a) - p[2] * Math.sin(a), p[1] * Math.sin(a) + p[2] * Math.cos(a)];

    function textPoints(text) {
      const W = 640, H = 280, c = document.createElement("canvas");
      c.width = W; c.height = H;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = "900 230px 'Arial Black', Arial, sans-serif";
      ctx.fillText(text, W / 2, H / 2 + 8);
      const d = ctx.getImageData(0, 0, W, H).data, pts = [];
      for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 128) pts.push([x, y]);
      if (!pts.length) return null;
      return gen(() => { const p = pts[(rnd() * pts.length) | 0]; return [(p[0] / W - 0.5) * 10, -(p[1] / H - 0.5) * 4.4, j(0.7)]; });
    }

    const shapes = [
      // 0 · sphere (hero)
      gen((i) => { const k = i + 0.5, phi = Math.acos(1 - (2 * k) / N), th = Math.PI * (1 + Math.sqrt(5)) * k, r = 2.6 + j(0.18);
        return [r * Math.cos(th) * Math.sin(phi), r * Math.sin(th) * Math.sin(phi), r * Math.cos(phi)]; }),
      // 1 · DNA double helix (origin)
      gen((i) => { const t = i / N, y = (t - 0.5) * 8.5, a = t * Math.PI * 9, s = i % 3;
        if (s < 2) { const o = s * Math.PI; return [Math.cos(a + o) * 1.5 + j(0.12), y + j(0.1), Math.sin(a + o) * 1.5 + j(0.12)]; }
        const u = rnd() * 2 - 1; return [Math.cos(a) * 1.5 * u, y, Math.sin(a) * 1.5 * u]; }),
      // 2 · torus knot (arsenal)
      gen((i) => { const t = (i / N) * Math.PI * 2, r = Math.cos(3 * t) + 2.1;
        return [r * Math.cos(2 * t) * 0.95 + j(0.4), r * Math.sin(2 * t) * 0.95 + j(0.4), -Math.sin(3 * t) * 1.1 + j(0.4)]; }),
      // 3 · wave terrain (journey)
      gen((i) => { const g = Math.ceil(Math.sqrt(N)), x = ((i % g) / g - 0.5) * 13, z = (Math.floor(i / g) / g - 0.5) * 9;
        return [x, Math.sin(x * 0.8) * 0.55 + Math.cos(z * 1.1) * 0.45 - 1.4, z]; }),
      // 4 · spiral galaxy (work)
      gen((i) => { const arm = i % 4, r = Math.pow(rnd(), 0.7) * 4.8, a = (arm / 4) * Math.PI * 2 + r * 0.95, sp = 0.5 * (1 - r / 5.5) + 0.1;
        return rotX([Math.cos(a) * r + j(sp), j(0.3) * (1.3 - r / 5), Math.sin(a) * r + j(sp)], 0.45); }),
      // 5 · cube lattice (challenge)
      gen((i) => { const s = 1.9, f = i % 6, q = (v) => Math.round(v * 3) / 3, u = q(rnd() * 2 - 1) * s, v = (rnd() * 2 - 1) * s, sg = f % 2 ? s : -s;
        const p = f < 2 ? [sg, u, v] : f < 4 ? [v, sg, u] : [u, v, sg]; return [p[0] + j(0.04), p[1] + j(0.04), p[2] + j(0.04)]; }),
      // 6 · vortex ring (commit log)
      gen(() => { const a = rnd() * Math.PI * 2, b = rnd() * Math.PI * 2, R = 2.8, r = 0.35 + rnd() * 0.45;
        return rotX([(R + r * Math.cos(b)) * Math.cos(a), r * Math.sin(b), (R + r * Math.cos(b)) * Math.sin(a)], 1.15); }),
      // 7 · diamond (credentials)
      gen(() => { let x = rnd() * 2 - 1, y = rnd() * 2 - 1, z = rnd() * 2 - 1; const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1;
        return [(x / s) * 2.8, (y / s) * 3.4, (z / s) * 2.8]; }),
    ];
    shapes.push(textPoints("NG") || shapes[0]); // 8 · monogram (finale)

    const OFFSETS = isMobile
      ? shapes.map(() => [0, 0, 0])
      : [[3.2, 0, 0], [3.4, 0, -1], [-3.2, 0, 0], [0, 0, -1], [0, 0, -2], [-3.2, 0, 0], [0, 0, -1.5], [0, 0, -2.5], [0, 0.6, -3]];
    const toC = (sets) => sets.map((p) => p.map((c) => new THREE.Color(c)));
    const PAL_DARK = toC([
      ["#b48cff", "#c8ff3d", "#2ef2c9"], ["#c8ff3d", "#2ef2c9", "#eef3ea"], ["#2ef2c9", "#b48cff", "#c8ff3d"],
      ["#c8ff3d", "#2ef2c9", "#3ddc97"], ["#b48cff", "#2ef2c9", "#c8ff3d"], ["#2ef2c9", "#c8ff3d", "#b48cff"],
      ["#3ddc97", "#2ef2c9", "#c8ff3d"], ["#d6c2ff", "#9ffbe6", "#eef3ea"], ["#b48cff", "#c8ff3d", "#2ef2c9"],
    ]);
    const PAL_LIGHT = toC([
      ["#7a4dff", "#4d8a00", "#008f7a"], ["#4d8a00", "#008f7a", "#1f3a10"], ["#008f7a", "#7a4dff", "#4d8a00"],
      ["#4d8a00", "#008f7a", "#0f9d63"], ["#7a4dff", "#008f7a", "#4d8a00"], ["#008f7a", "#4d8a00", "#7a4dff"],
      ["#0f9d63", "#008f7a", "#4d8a00"], ["#7a4dff", "#4d8a00", "#1f3a10"], ["#7a4dff", "#4d8a00", "#008f7a"],
    ]);
    let isLight = document.documentElement.getAttribute("data-theme") === "light";
    let PALETTES = isLight ? PAL_LIGHT : PAL_DARK;

    const pos = new Float32Array(shapes[0].length);
    for (let i = 0; i < N; i++) { // start as scattered dust
      pos[i * 3] = j(30); pos[i * 3 + 1] = j(20); pos[i * 3 + 2] = j(20);
    }
    const rands = new Float32Array(N), sizes = new Float32Array(N), speeds = new Float32Array(N);
    for (let i = 0; i < N; i++) { rands[i] = rnd(); sizes[i] = 0.6 + Math.pow(rnd(), 3) * 2.4; speeds[i] = 0.018 + rnd() * 0.04; }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aRand", new THREE.BufferAttribute(rands, 1));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));

    const uniforms = {
      uTime: { value: 0 }, uPR: { value: renderer.getPixelRatio() }, uBurst: { value: 0 }, uOpacity: { value: isLight ? 0.8 : 0.9 },
      uC1: { value: PALETTES[0][0].clone() }, uC2: { value: PALETTES[0][1].clone() }, uC3: { value: PALETTES[0][2].clone() },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false, blending: isLight ? THREE.NormalBlending : THREE.AdditiveBlending,
      vertexShader: `
        attribute float aRand; attribute float aSize;
        uniform float uTime, uPR, uBurst; uniform vec3 uC1, uC2, uC3;
        varying vec3 vColor; varying float vAlpha;
        void main(){
          vec3 p = position;
          p += 0.05 * vec3(sin(uTime*0.9 + aRand*40.), cos(uTime*0.7 + aRand*25.), sin(uTime*0.5 + aRand*60.));
          p *= 1.0 + uBurst * (0.35 + aRand * 0.9);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = aSize * uPR * (30.0 / -mv.z);
          float t = clamp((p.y + 3.5) / 7.0, 0.0, 1.0);
          vColor = mix(mix(uC1, uC2, t), uC3, step(0.86, aRand));
          vAlpha = 0.55 + 0.45 * sin(uTime * 2.2 + aRand * 80.0);
        }`,
      fragmentShader: `
        uniform float uOpacity;
        varying vec3 vColor; varying float vAlpha;
        void main(){
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d);
          gl_FragColor = vec4(vColor, a * a * vAlpha * uOpacity);
        }`,
    });
    const points = new THREE.Points(geo, mat);
    const group = new THREE.Group();
    group.add(points);
    scene.add(group);

    // ambient star dust
    const dustN = isMobile ? 500 : 1200, dpos = new Float32Array(dustN * 3);
    for (let i = 0; i < dustN; i++) { dpos[i * 3] = j(60); dpos[i * 3 + 1] = j(40); dpos[i * 3 + 2] = -5 - rnd() * 30; }
    const dgeo = new THREE.BufferGeometry(); dgeo.setAttribute("position", new THREE.BufferAttribute(dpos, 3));
    const dust = new THREE.Points(dgeo, new THREE.PointsMaterial({ size: 0.06, color: isLight ? 0x8a9485 : 0x9aa597, transparent: true, opacity: 0.6, depthWrite: false }));
    scene.add(dust);

    let shape = 0, target = shapes[0], palette = PALETTES[0], offset = OFFSETS[0];
    let lastScroll = scrollY, scrollVel = 0, rotY = 0;
    const clock = new THREE.Clock();

    function setShape(i) {
      if (i === shape || !shapes[i]) return;
      shape = i; target = shapes[i]; palette = PALETTES[i]; offset = OFFSETS[i];
      for (let k = 0; k < N; k++) speeds[k] = 0.02 + rnd() * 0.045;
      if (!reduced) uniforms.uBurst.value = 0.55;
    }

    function tick() {
      const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
      uniforms.uTime.value = t;
      uniforms.uBurst.value *= 0.93;

      for (let i = 0; i < N; i++) {
        const s = speeds[i], k = i * 3;
        pos[k] += (target[k] - pos[k]) * s;
        pos[k + 1] += (target[k + 1] - pos[k + 1]) * s;
        pos[k + 2] += (target[k + 2] - pos[k + 2]) * s;
      }
      geo.attributes.position.needsUpdate = true;

      uniforms.uC1.value.lerp(palette[0], 0.03);
      uniforms.uC2.value.lerp(palette[1], 0.03);
      uniforms.uC3.value.lerp(palette[2], 0.03);

      const sy = scrollY; scrollVel = lerp(scrollVel, sy - lastScroll, 0.1); lastScroll = sy;
      if (shape === 8) {
        const home = Math.round(rotY / (Math.PI * 2)) * Math.PI * 2;
        rotY = lerp(rotY, home + mouse.nx * 0.35, 0.04);
      } else {
        rotY += (reduced ? 0.0006 : 0.0025) + scrollVel * 0.0009;
      }
      group.rotation.y = rotY;
      group.rotation.x = lerp(group.rotation.x, mouse.ny * 0.25, 0.04);
      group.position.x = lerp(group.position.x, offset[0], 0.035);
      group.position.y = lerp(group.position.y, offset[1], 0.035);
      group.position.z = lerp(group.position.z, offset[2], 0.035);

      camera.position.x = lerp(camera.position.x, mouse.nx * 0.6, 0.03);
      camera.position.y = lerp(camera.position.y, -mouse.ny * 0.4, 0.03);
      camera.lookAt(0, 0, 0);
      dust.rotation.y = t * 0.01;
      dust.position.y = sy * 0.0015;

      renderer.render(scene, camera);
      requestAnimationFrame(tick);
      void dt;
    }
    requestAnimationFrame(tick);

    addEventListener("resize", () => {
      camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
      renderer.setSize(innerWidth, innerHeight);
    });

    function setTheme(light) {
      isLight = light;
      PALETTES = light ? PAL_LIGHT : PAL_DARK;
      palette = PALETTES[shape];
      mat.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      mat.needsUpdate = true;
      uniforms.uOpacity.value = light ? 0.8 : 0.9;
      dust.material.color.set(light ? 0x8a9485 : 0x9aa597);
      if (!reduced) uniforms.uBurst.value = 0.35;
    }

    return { setShape, setTheme };
  })();

  /* ---------------------------------------------------------
     1b. LIQUID SILK BACKGROUND
         full-screen domain-warped shader: slow folds of silk that
         catch light in the theme colours, ripple toward the cursor
         and drift with scroll. Rendered at half resolution.
  --------------------------------------------------------- */
  (() => {
    const cv = document.getElementById("silk");
    const gl = cv && (cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }));
    if (!gl) return;
    const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
    const FS = `precision mediump float;
      uniform vec2 uRes,uMouse;uniform float uTime,uScroll,uLight;uniform vec3 uBg,uC1,uC2,uC3;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
        return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
      float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(3.1,1.7);a*=.5;}return v;}
      void main(){
        vec2 uv=gl_FragCoord.xy/uRes, p=(gl_FragCoord.xy-.5*uRes)/uRes.y;
        float t=uTime*.045;
        vec2 m=uMouse*vec2(uRes.x/uRes.y,1.)*.5;
        float md=length(p-m);
        p+=(p-m)*.08*exp(-md*3.);                       // silk bulges under the cursor
        p.y+=uScroll;
        vec2 q=vec2(fbm(p*1.3+t),fbm(p*1.3-t+5.2));
        vec2 r=vec2(fbm(p*1.5+2.2*q+vec2(1.7,9.2)+t*1.4),fbm(p*1.5+2.2*q+vec2(8.3,2.8)-t));
        float f=fbm(p*1.1+2.6*r);
        float fold=.5+.5*sin((f*5.+r.x*3.5)*3.14159);
        float sheen=pow(fold,7.), body=smoothstep(.3,.9,f);
        vec3 tint=mix(uC3,uC1,smoothstep(.35,.75,r.y));
        tint=mix(tint,uC2,smoothstep(.55,.9,q.x));
        vec3 col=uBg;
        col=mix(col,tint,body*mix(.13,.2,uLight));
        col=mix(col,tint,sheen*body*mix(.32,.38,uLight));
        col=mix(col,mix(uBg*.92+.08,vec3(1.),uLight),pow(fold,30.)*body*.25);   // thin glints on the crest
        col=mix(col,uBg,smoothstep(.45,1.15,length(uv-.5)*1.25)*.55);
        col+=(h(gl_FragCoord.xy+t)-.5)*.012;            // dither, no banding
        gl_FragColor=vec4(col,1.);
      }`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { cv.remove(); return; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ["uRes", "uMouse", "uTime", "uScroll", "uLight", "uBg", "uC1", "uC2", "uC3"].forEach((k) => (U[k] = gl.getUniformLocation(prog, k)));

    const SCALE = 0.5;
    function size() { cv.width = Math.ceil(innerWidth * SCALE); cv.height = Math.ceil(innerHeight * SCALE); gl.viewport(0, 0, cv.width, cv.height); }
    size(); addEventListener("resize", size);

    const hex = (v) => { v = v.trim().replace("#", ""); if (v.length === 3) v = [...v].map((c) => c + c).join(""); const n = parseInt(v, 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
    const read = () => { const cs = getComputedStyle(document.documentElement);
      return { bg: hex(cs.getPropertyValue("--bg")), c1: hex(cs.getPropertyValue("--a1")), c2: hex(cs.getPropertyValue("--a2")), c3: hex(cs.getPropertyValue("--a3")),
        light: document.documentElement.getAttribute("data-theme") === "light" ? 1 : 0 }; };
    let goal = read(); const cur = JSON.parse(JSON.stringify(goal));
    new MutationObserver(() => (goal = read())).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    let mx = 0, my = 0, tmx = 0, tmy = 0, sc = 0;
    addEventListener("pointermove", (e) => { tmx = e.clientX / innerWidth * 2 - 1; tmy = -(e.clientY / innerHeight * 2 - 1); }, { passive: true });
    const t0 = performance.now();
    const mix3 = (a, b, k) => a.forEach((_, i) => (a[i] += (b[i] - a[i]) * k));
    (function frame(now) {
      requestAnimationFrame(frame);
      if (document.hidden) return;
      ["bg", "c1", "c2", "c3"].forEach((k) => mix3(cur[k], goal[k], 0.06));
      cur.light += (goal.light - cur.light) * 0.06;
      mx += (tmx - mx) * 0.05; my += (tmy - my) * 0.05;
      sc += (scrollY / innerHeight * 0.35 - sc) * 0.08;
      gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform2f(U.uMouse, mx, my);
      gl.uniform1f(U.uTime, reduced ? 20 : (now - t0) / 1000); gl.uniform1f(U.uScroll, sc); gl.uniform1f(U.uLight, cur.light);
      gl.uniform3fv(U.uBg, cur.bg); gl.uniform3fv(U.uC1, cur.c1); gl.uniform3fv(U.uC2, cur.c2); gl.uniform3fv(U.uC3, cur.c3);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    })(performance.now());
  })();

  /* ---------------------------------------------------------
     2. HERO NAME SPLIT
  --------------------------------------------------------- */
  $$(".hero-name .split").forEach((el) => {
    const chars = [...el.textContent], n = chars.length;
    el.innerHTML = chars.map((c, i) =>
      `<span class="char" style="background-size:${n * 100}% 100%;background-position:${n > 1 ? (i / (n - 1)) * 100 : 0}% 0">${c}</span>`).join("");
  });

  /* ---------------------------------------------------------
     3. PRELOADER → OPENING SHOT
  --------------------------------------------------------- */
  const loader = $("#loader");
  document.body.classList.add("loading");
  let loadP = 0, pageLoaded = document.readyState === "complete";
  addEventListener("load", () => (pageLoaded = true));
  const loadNum = $("#loadNum"), loadBar = $("#loadBar");
  const loadSub = $("#loadSub"), ldF1 = $("#ldFill1"), ldF2 = $("#ldFill2"), ldStage = $("#ldStage");
  let ldLevel = 0;
  (function ldWave(now) {                       // liquid level eases toward progress, waves roll sideways
    if (getComputedStyle(loader).display === "none") return;
    ldLevel = loadP;
    const lv = 8 + ldLevel * 0.86;
    const x = (now || 0) * 0.09;
    ldF1.style.webkitMaskPosition = ldF1.style.maskPosition = `${x}px ${lv}%`;
    ldF2.style.webkitMaskPosition = ldF2.style.maskPosition = `${-x * 0.7 + 130}px ${Math.min(100, lv + 2.5)}%`;
    ldStage.style.setProperty("--lp", (ldLevel / 100).toFixed(3));
    requestAnimationFrame(ldWave);
  })();
  const LOAD_PHASES = ["BOOTING NEHA.OS", "COMPILING PIXELS", "TRAINING THE MODEL", "QUERYING SKILLS", "POURING CREATIVITY", "ROLLING CAMERA"];
  const loadTimer = setInterval(() => {
    const cap = pageLoaded ? 100 : 88;
    loadP = Math.min(cap, loadP + (pageLoaded ? 1.5 : Math.random() * 1.6));
    loadNum.textContent = Math.floor(loadP);
    loadBar.style.width = loadP + "%";
    const ph = LOAD_PHASES[Math.min(LOAD_PHASES.length - 1, Math.floor(loadP / 20))];
    if (loadSub.textContent !== ph) loadSub.textContent = ph;
    if (loadP >= 100) { clearInterval(loadTimer); setTimeout(openingShot, 250); }
  }, 30);
  setTimeout(() => (pageLoaded = true), 4500); // never wait forever

  function openingShot() {
    document.body.classList.remove("loading");
    if (!hasGSAP || reduced) {
      loader.style.display = "none";
      $$(".hero .reveal").forEach((e) => e.classList.add("in"));
      return;
    }
    const tl = gsap.timeline();
    loader.classList.add("done");
    tl.to(".ld-meta, .loader-bar, .loader-kicker", { opacity: 0, y: 24, duration: 0.5, ease: "power2.in", stagger: 0.05 }, 0.35)
      .to("#ldStage", { scale: 1.35, opacity: 0, filter: "blur(14px)", duration: 0.85, ease: "expo.in" }, 0.5)
      .to(".lb-top", { yPercent: -100, duration: 1.1, ease: "expo.inOut" }, "-=0.25")
      .to(".lb-bottom", { yPercent: 100, duration: 1.1, ease: "expo.inOut" }, "<")
      .to(loader, { backgroundColor: "rgba(0,0,0,0)", duration: 1.1, ease: "expo.inOut" }, "<")
      .set(loader, { display: "none" })
      .from(".hero-name .char", {
        yPercent: 120, rotateX: -90, opacity: 0, duration: 1.3, ease: "expo.out", stagger: 0.05,
      }, "-=0.6")
      .from("#heroPhoto", { scale: 0.6, opacity: 0, rotateY: -35, duration: 1.6, ease: "expo.out" }, "-=1.3")
      .from(".nav, .rope", { y: -80, opacity: 0, duration: 1, ease: "expo.out" }, "-=1.3")
      .from(".hud", { opacity: 0, duration: 1 }, "-=1")
      .add(() => $$(".hero .reveal").forEach((e, i) => setTimeout(() => e.classList.add("in"), i * 120)), "-=1.1");
  }

  /* ---------------------------------------------------------
     4. CUSTOM CURSOR + MAGNETIC
  --------------------------------------------------------- */
  if (finePointer) {
    const dot = $(".cursor-dot"), ring = $(".cursor-ring"), label = ring.querySelector("span");
    let rx = mouse.x, ry = mouse.y;
    (function loop() {
      rx = lerp(rx, mouse.x, 0.16); ry = lerp(ry, mouse.y, 0.16);
      dot.style.transform = `translate(${mouse.x}px, ${mouse.y}px)`;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener("pointerover", (e) => {
      const card = e.target.closest(".p-card, .orb");
      const hot = e.target.closest("a, button, .cell, .tilt, .holo");
      ring.classList.toggle("view", !!card && !e.target.closest("a, button"));
      label.textContent = card && card.classList.contains("orb") ? "DRAG" : "VIEW";
      ring.classList.toggle("hover", !!hot && !ring.classList.contains("view"));
    });

    $$(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * 0.25}px, ${y * 0.3}px)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transition = "transform .6s cubic-bezier(.22,1,.36,1)";
        el.style.transform = "";
        setTimeout(() => (el.style.transition = ""), 600);
      });
    });

    // 3D tilt + glare
    $$(".tilt").forEach((el) => {
      el.addEventListener("pointerenter", () => (el.style.transition = "transform .15s linear, border-color .4s"));
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 10}deg) rotateY(${(px - 0.5) * 12}deg) translateZ(0)`;
        el.style.setProperty("--gx", px * 100 + "%"); el.style.setProperty("--gy", py * 100 + "%");
      });
      el.addEventListener("pointerleave", () => {
        el.style.transition = "transform .8s cubic-bezier(.22,1,.36,1), border-color .4s";
        el.style.transform = "";
      });
    });
  }

  /* ---------------------------------------------------------
     5. NAV, HUD, TIMECODE, SCENE SWITCHING
  --------------------------------------------------------- */
  const nav = $(".nav"), progress = $("#progress"), timecode = $("#timecode");
  const navLinks = $$(".nav-links a");
  const burger = $("#burger"), navWrap = $("#navLinks");
  burger.addEventListener("click", () => { burger.classList.toggle("open"); navWrap.classList.toggle("open"); });
  navLinks.forEach((a) => a.addEventListener("click", () => { burger.classList.remove("open"); navWrap.classList.remove("open"); }));

  const pad = (n) => String(n).padStart(2, "0");
  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const f = max > 0 ? scrollY / max : 0;
    progress.style.transform = `scaleX(${f})`;
    nav.classList.toggle("scrolled", scrollY > 40);
    const totalFrames = Math.floor(f * 8 * 60 * 24); // an 8-minute film
    const fr = totalFrames % 24, s = Math.floor(totalFrames / 24);
    timecode.textContent = `00:${pad(Math.floor(s / 60))}:${pad(s % 60)}:${pad(fr)}`;
    objectiveReveal();
    timelineFill();
  }
  addEventListener("scroll", onScroll, { passive: true });

  const sceneNum = $("#sceneNum"), sceneName = $("#sceneName");
  const sectionIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const s = en.target;
      Scene.setShape(+s.dataset.shape);
      sceneNum.textContent = s.dataset.scene;
      sceneName.textContent = s.dataset.name;
      navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + s.id));
    });
  }, { rootMargin: "-50% 0px -50% 0px" });
  $$("section[data-shape]").forEach((s) => sectionIO.observe(s));

  /* ---------------------------------------------------------
     6. REVEALS, SCRAMBLE TITLES, COUNTERS
  --------------------------------------------------------- */
  const GLYPHS = "!<>-_\\/[]{}—=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ01";
  function scramble(el) {
    const final = el.dataset.text || el.textContent;
    const len = final.length, start = performance.now(), dur = 1100;
    (function frame(now) {
      const p = clamp((now - start) / dur);
      let out = "";
      for (let i = 0; i < len; i++) {
        if (final[i] === " ") { out += " "; continue; }
        out += i / len < p ? final[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(frame);
    })(start);
  }
  function countUp(el) {
    const to = +el.dataset.count, start = performance.now(), dur = 1600;
    (function frame(now) {
      const p = clamp((now - start) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(frame);
    })(start);
  }
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      if (el.classList.contains("reveal")) el.classList.add("in");
      if (el.classList.contains("scramble") && !reduced) scramble(el);
      if (el.dataset.count) countUp(el);
      $$("[data-count]", el).forEach(countUp);
      revealIO.unobserve(el);
    });
  }, { threshold: 0.15 });
  $$(".reveal:not(.hero .reveal), .scramble, .cstat").forEach((el) => revealIO.observe(el));
  // hero stats count after the intro
  setTimeout(() => $$(".hero-stats [data-count]").forEach(countUp), hasGSAP && !reduced ? 3800 : 600);

  /* ---------------------------------------------------------
     7. ROLE TYPER
  --------------------------------------------------------- */
  (() => {
    const roles = ["Software Developer", "Python Developer", "Data Analyst"];
    const el = $("#roleText");
    let r = 0, i = roles[0].length, del = true;
    function step() {
      const word = roles[r];
      if (del) { i--; if (i <= 0) { del = false; r = (r + 1) % roles.length; } }
      else { i++; if (i >= roles[r].length) { del = true; el.textContent = roles[r]; return setTimeout(step, 2200); } }
      el.textContent = (del ? word : roles[r]).slice(0, Math.max(0, i));
      setTimeout(step, del ? 40 : 75);
    }
    setTimeout(step, 4200);
  })();

  /* ---------------------------------------------------------
     8. OBJECTIVE — word-by-word light up on scroll
  --------------------------------------------------------- */
  const objective = $("#objective");
  const HL = new Set(["Data", "Analyst", "Python,", "SQL,", "data-driven", "software", "engineering"]);
  objective.innerHTML = objective.textContent.trim().split(/\s+/)
    .map((w) => `<span class="w${HL.has(w) ? " hl" : ""}">${w}</span>`).join(" ");
  const words = $$(".w", objective);
  function objectiveReveal() {
    const r = objective.getBoundingClientRect();
    const p = clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35));
    const lit = Math.floor(p * words.length * 1.05);
    words.forEach((w, i) => w.classList.toggle("on", i < lit));
  }

  /* ---------------------------------------------------------
     9. SKILL ORB — draggable 3D tag sphere
  --------------------------------------------------------- */
  (() => {
    const orb = $("#orb");
    const CORE = ["Python", "JavaScript", "HTML", "CSS", "MySQL", "Tableau"];
    const tags = [...CORE, "MS Excel", "NumPy", "Pandas", "Matplotlib", "Seaborn", "Flask", "Streamlit", "Machine Learning",
      "NLP", "Tkinter", "Pygame", "Deepgram", "Ollama", "ElevenLabs", "Git", "SQL", "Data Viz", "Minimax"];
    const els = tags.map((t) => {
      const s = document.createElement("span");
      s.className = "orb-item" + (CORE.includes(t) ? " core" : "");
      s.textContent = t; orb.appendChild(s); return s;
    });
    const n = tags.length;
    const pts = tags.map((_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / n), th = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5);
      return [Math.cos(th) * Math.sin(phi), Math.sin(th) * Math.sin(phi), Math.cos(phi)];
    });
    let vx = 0.004, vy = 0.006, drag = null, visible = false;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(orb);
    orb.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY }; orb.setPointerCapture(e.pointerId); });
    orb.addEventListener("pointermove", (e) => {
      if (!drag) return;
      vy = (e.clientX - drag.x) * 0.004; vx = -(e.clientY - drag.y) * 0.004;
      drag = { x: e.clientX, y: e.clientY };
    });
    const end = () => (drag = null);
    orb.addEventListener("pointerup", end); orb.addEventListener("pointercancel", end);

    (function loop() {
      requestAnimationFrame(loop);
      if (!visible) return;
      if (!drag) { vx = lerp(vx, 0.003, 0.02); vy = lerp(vy, 0.005, 0.02); }
      const R = orb.clientWidth * 0.4;
      const cy = Math.cos(vy), sy = Math.sin(vy), cx = Math.cos(vx), sx = Math.sin(vx);
      pts.forEach((p, i) => {
        let [x, y, z] = p;
        let x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
        let y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
        p[0] = x1; p[1] = y1; p[2] = z2;
        const s = (z2 + 2) / 3;
        const el = els[i];
        el.style.transform = `translate(-50%,-50%) translate3d(${x1 * R}px, ${y1 * R}px, 0) scale(${s})`;
        el.style.opacity = 0.2 + 0.8 * ((z2 + 1) / 2);
        el.style.zIndex = Math.round((z2 + 1) * 50);
        el.style.filter = z2 < -0.3 ? `blur(${(-z2 - 0.3) * 2.5}px)` : "none";
      });
    })();
  })();

  /* ---------------------------------------------------------
     10. TIMELINE BEAM
  --------------------------------------------------------- */
  const tl = $("#timeline"), tlFill = $("#tlFill");
  function timelineFill() {
    const r = tl.getBoundingClientRect();
    tlFill.style.transform = `scaleY(${clamp((innerHeight * 0.6 - r.top) / r.height)})`;
  }

  /* ---------------------------------------------------------
     11. PROJECTS — pinned horizontal film reel
  --------------------------------------------------------- */
  if (hasGSAP && !reduced) {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px)", () => {
      const section = $("#projects"), track = $("#hTrack");
      section.classList.add("gsap-pin");
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      const tween = gsap.to(track, {
        x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: ".h-pin", start: "top top", end: () => "+=" + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      // cards lean into the motion
      const cards = $$(".p-card", track);
      ScrollTrigger.create({
        trigger: ".h-pin", start: "top top", end: () => "+=" + dist(),
        onUpdate: (self) => {
          const v = clamp(self.getVelocity() / -300, -10, 10);
          cards.forEach((c) => c.style.setProperty("--skew", v + "deg"));
        },
      });
      return () => { section.classList.remove("gsap-pin"); tween.kill(); };
    });

    // chapter titles parallax
    $$(".chapter-title").forEach((t) => {
      gsap.fromTo(t, { yPercent: 30 }, { yPercent: -10, ease: "none", scrollTrigger: { trigger: t, start: "top bottom", end: "bottom top", scrub: true } });
    });
    // contact title cinematic zoom
    gsap.from(".contact-title span", {
      scale: 0.7, opacity: 0, filter: "blur(12px)", stagger: 0.15, ease: "power3.out",
      scrollTrigger: { trigger: ".contact", start: "top 75%", end: "top 25%", scrub: 1 },
    });
    // hero fades out as camera pulls away
    gsap.to(".hero-inner", { yPercent: -20, opacity: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

    if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
    addEventListener("load", () => ScrollTrigger.refresh());
  }

  // mini clock in project 07
  const miniClock = $("#miniClock");
  setInterval(() => { const d = new Date(); miniClock.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; }, 1000);

  /* ---------------------------------------------------------
     12. ARCADE — Minimax Tic Tac Toe (live port of my project)
  --------------------------------------------------------- */
  (() => {
    const boardEl = $("#board"), statusEl = $("#gameStatus"), evalEl = $("#evalCount");
    const score = { you: 0, draw: 0, ai: 0 };
    const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    let board, over, aiStarts = false, evals = 0, busy = false;
    const cells = Array.from({ length: 9 }, (_, i) => {
      const b = document.createElement("button");
      b.className = "cell"; b.setAttribute("aria-label", "Cell " + (i + 1));
      b.addEventListener("click", () => human(i));
      boardEl.appendChild(b); return b;
    });

    const winner = (b) => {
      for (const l of LINES) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return { p: b[l[0]], line: l };
      return b.every(Boolean) ? { p: "draw" } : null;
    };
    function minimax(b, depth, ai, alpha, beta) {
      evals++;
      const w = winner(b);
      if (w) return w.p === "O" ? 10 - depth : w.p === "X" ? depth - 10 : 0;
      let best = ai ? -Infinity : Infinity;
      for (let i = 0; i < 9; i++) {
        if (b[i]) continue;
        b[i] = ai ? "O" : "X";
        const s = minimax(b, depth + 1, !ai, alpha, beta);
        b[i] = null;
        if (ai) { best = Math.max(best, s); alpha = Math.max(alpha, s); }
        else { best = Math.min(best, s); beta = Math.min(beta, s); }
        if (beta <= alpha) break;
      }
      return best;
    }
    function bestMove() {
      let best = -Infinity, moves = [];
      for (let i = 0; i < 9; i++) {
        if (board[i]) continue;
        board[i] = "O";
        const s = minimax(board, 1, false, -Infinity, Infinity);
        board[i] = null;
        if (s > best) { best = s; moves = [i]; } else if (s === best) moves.push(i);
      }
      return moves[(Math.random() * moves.length) | 0];
    }
    function render() {
      cells.forEach((c, i) => {
        const has = c.querySelector(".mk");
        if (board[i] && !has) c.innerHTML = `<span class="mk ${board[i]}">${board[i]}</span>`;
        if (!board[i]) c.innerHTML = "";
        c.disabled = !!board[i] || over || busy;
        c.classList.remove("win");
      });
      evalEl.textContent = evals.toLocaleString("en-IN");
    }
    function finish(w) {
      over = true;
      if (w.line) w.line.forEach((i) => cells[i].classList.add("win"));
      if (w.p === "X") { score.you++; statusEl.textContent = "Impossible… you actually won?! 🏆"; }
      else if (w.p === "O") { score.ai++; statusEl.textContent = "The AI wins. It saw that coming 7 moves ago."; }
      else { score.draw++; statusEl.textContent = "Draw. That's the best anyone can do. Respect. 🤝"; }
      $("#sYou").textContent = score.you; $("#sDraw").textContent = score.draw; $("#sAI").textContent = score.ai;
      cells.forEach((c) => (c.disabled = true));
      if (w.line) w.line.forEach((i) => cells[i].classList.add("win"));
    }
    function aiTurn() {
      busy = true; statusEl.textContent = "AI is thinking…"; render();
      setTimeout(() => {
        const empty = board.filter((v) => !v).length;
        const move = empty === 9 ? [0, 2, 4, 6, 8][(Math.random() * 5) | 0] : bestMove();
        board[move] = "O"; busy = false; render();
        const w = winner(board);
        if (w) finish(w); else statusEl.textContent = "Your move, human.";
      }, 420);
    }
    function human(i) {
      if (board[i] || over || busy) return;
      board[i] = "X"; render();
      const w = winner(board);
      if (w) return finish(w);
      aiTurn();
    }
    function reset() {
      board = Array(9).fill(null); over = false; busy = false;
      cells.forEach((c) => (c.innerHTML = ""));
      render();
      if (aiStarts) aiTurn(); else statusEl.textContent = "Your move, human.";
      aiStarts = !aiStarts;
    }
    $("#resetGame").addEventListener("click", reset);
    reset();
  })();

  /* ---------------------------------------------------------
     13. GIT GRAPH + GIT LOG
  --------------------------------------------------------- */
  (() => {
    const svg = $("#gitGraph"), tip = $("#graphTip"), card = $(".graph-card");
    const NS = "http://www.w3.org/2000/svg";
    const mk = (tag, attrs, parent = svg) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };
    const asc = [...COMMITS].sort((a, b) => a.date - b.date);
    const repos = Object.keys(REPOS);
    const X0 = 250, X1 = 1070, laneY = (r) => 50 + repos.indexOf(r) * 55;
    const xOf = (i) => X0 + (i * (X1 - X0)) / (asc.length - 1);

    // day guides
    let lastDay = "";
    asc.forEach((c, i) => {
      const day = fmtDate(c.date);
      if (day === lastDay) return;
      lastDay = day;
      const x = xOf(i) - 14;
      mk("line", { x1: x, x2: x, y1: 20, y2: 270, class: "guide", "stroke-dasharray": "3 5" });
      mk("text", { x: x + 4, y: 290, class: "axis" }).textContent = day.toUpperCase();
    });
    // lanes
    repos.forEach((r) => {
      const y = laneY(r), idx = asc.map((c, i) => (c.repo === r ? i : -1)).filter((i) => i >= 0);
      const t = mk("text", { x: 20, y: y + 4, class: "lane-label" });
      t.textContent = r.length > 24 ? r.slice(0, 22) + "…" : r;
      mk("line", { x1: 220, x2: X1 + 10, y1: y, y2: y, class: "rail" });
      if (idx.length > 1) {
        mk("path", { d: `M${xOf(idx[0])} ${y} L${xOf(idx[idx.length - 1])} ${y}`, stroke: REPOS[r].color, "stroke-width": 3, fill: "none", class: "lane", "stroke-linecap": "round", filter: "drop-shadow(0 0 6px " + REPOS[r].color + ")" });
      }
    });
    // chronological "time thread" weaving through every commit
    mk("path", { d: asc.map((c, i) => `${i ? "L" : "M"}${xOf(i)} ${laneY(c.repo)}`).join(" "), "stroke-width": 1, fill: "none", class: "thread", "stroke-dasharray": "2 4" });
    // nodes
    asc.forEach((c, i) => {
      const n = mk("circle", { cx: xOf(i), cy: laneY(c.repo), r: 6, stroke: REPOS[c.repo].color, "stroke-width": 3, class: "node" });
      n.style.transitionDelay = 0.4 + i * 0.05 + "s";
      const show = (e) => {
        const cr = card.getBoundingClientRect(), pt = e.touches ? e.touches[0] : e;
        tip.innerHTML = `<b>${c.sha}</b> · ${c.repo}<br/>${c.msg}<br/><span class="t-when">${fmtDate(c.date)} · ${fmtTime(c.date)}</span>`;
        tip.style.left = Math.min(pt.clientX - cr.left + 14, cr.width - 290) + "px";
        tip.style.top = pt.clientY - cr.top + 14 + "px";
        tip.classList.add("show");
      };
      n.addEventListener("pointerenter", show);
      n.addEventListener("pointermove", show);
      n.addEventListener("pointerleave", () => tip.classList.remove("show"));
    });
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { svg.classList.add("drawn"); o.disconnect(); } }, { threshold: 0.3 }).observe(svg);

    // legend
    $("#legend").innerHTML = repos.map((r) => `<span><i style="background:${REPOS[r].color}"></i>${r.split("-")[0].toLowerCase()}</span>`).join("");

    // terminal log + filters
    const logEl = $("#gitLog"), filters = $("#logFilters");
    const counts = repos.reduce((m, r) => ((m[r] = COMMITS.filter((c) => c.repo === r).length), m), {});
    filters.innerHTML = `<button class="on" data-f="all">all (${COMMITS.length})</button>` +
      repos.map((r) => `<button data-f="${r}">${r.toLowerCase()} (${counts[r]})</button>`).join("");
    function renderLog(f) {
      logEl.innerHTML = COMMITS.filter((c) => f === "all" || c.repo === f).map((c, i) =>
        `<a class="tlog-row" href="${REPOS[c.repo].url}/commit/${c.sha}" target="_blank" rel="noopener" style="animation-delay:${i * 0.03}s">
           <span class="star">*</span><span class="sha">${c.sha}</span>
           <span class="msg">${c.msg}<em>(${c.repo})</em></span>
           <span class="when">${fmtDate(c.date)} ${fmtTime(c.date)}</span></a>`).join("");
    }
    filters.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      $$("button", filters).forEach((x) => x.classList.toggle("on", x === b));
      renderLog(b.dataset.f);
    });
    renderLog("all");
  })();

  /* ---------------------------------------------------------
     14. HOLOGRAPHIC CERTIFICATE
  --------------------------------------------------------- */
  (() => {
    const holo = $("#holo");
    const set = (px, py) => {
      holo.style.setProperty("--mx", px * 100 + "%"); holo.style.setProperty("--my", py * 100 + "%");
      holo.style.setProperty("--rx", (0.5 - py) * 18 + "deg"); holo.style.setProperty("--ry", (px - 0.5) * 24 + "deg");
    };
    holo.addEventListener("pointermove", (e) => {
      const r = holo.getBoundingClientRect();
      set((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    });
    holo.addEventListener("pointerleave", () => set(0.5, 0.5));
    if (!finePointer && !reduced) { // gentle idle shimmer on touch devices
      let t = 0; (function idle() { t += 0.012; set(0.5 + Math.sin(t) * 0.3, 0.5 + Math.cos(t * 0.8) * 0.3); requestAnimationFrame(idle); })();
    }
  })();

  /* ---------------------------------------------------------
     15. CONTACT — copy email + toast
  --------------------------------------------------------- */
  const toastEl = $("#toast");
  let toastT;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }
  $("#copyEmail").addEventListener("click", async () => {
    const email = "nehagahlot204@gmail.com";
    try { await navigator.clipboard.writeText(email); toast("✓ Email copied. Talk soon!"); }
    catch { location.href = "mailto:" + email; }
  });
  $("#year").textContent = new Date().getFullYear();

  /* ---------------------------------------------------------
     16. NehaOS — terminal + rule-based assistant
         (same idea as my Simple Rule-Based Chatbot project)
  --------------------------------------------------------- */
  (() => {
    const term = $("#term"), out = $("#termOut"), form = $("#termForm"), input = $("#termInput");
    const hist = []; let hIdx = -1, booted = false;
    const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const print = (html, cls = "") => { const d = document.createElement("div"); d.className = "ln " + cls; d.innerHTML = html; out.appendChild(d); out.scrollTop = out.scrollHeight; };
    const go = (id) => { close(); setTimeout(() => $(id).scrollIntoView({ behavior: "smooth" }), 250); };

    const BANNER = [
      " _   _      _           ___  ____  ",
      "| \\ | | ___| |__   __ _/ _ \\/ ___| ",
      "|  \\| |/ _ \\ '_ \\ / _` | | | \\___ \\ ",
      "| |\\  |  __/ | | | (_| | |_| |___) |",
      "|_| \\_|\\___|_| |_|\\__,_|\\___/|____/ ",
    ].join("\n");

    const CMDS = {
      help: () => print(
        `<span class="y">Available commands</span>
  <span class="c">whoami</span>       who is Neha?
  <span class="c">about</span>        objective &amp; education
  <span class="c">skills</span>       the tech arsenal
  <span class="c">experience</span>   the journey so far
  <span class="c">projects</span>     things I've built
  <span class="c">commits</span>      git stats
  <span class="c">certs</span>        certifications
  <span class="c">contact</span>      how to reach me
  <span class="c">neofetch</span>     system profile
  <span class="c">play</span>         jump to the Minimax arcade
  <span class="c">goto</span> &lt;sec&gt;   about|skills|experience|projects|arcade|commits|certs|contact
  <span class="c">github</span> · <span class="c">linkedin</span> · <span class="c">email</span>   open links
  <span class="c">theme</span>        switch light / dark
  <span class="c">clear</span> · <span class="c">exit</span>
<span class="d">…or just ask me something in plain English. I'm a rule-based bot.</span>`),
      whoami: () => print(`<span class="v">Neha Gahlot</span>: Software Developer @ <span class="c">Sheeraj Codeworks Pvt. Ltd.</span>
B.Tech CSE (AI &amp; ML) · Python · JavaScript · SQL · Data Analytics`),
      about: () => print(`<span class="y">Objective</span>
Detail-oriented B.Tech (AIML) student aiming for a Data Analyst role, with skills in Python,
data visualization, and SQL, while leveraging software engineering principles to develop
efficient and data-driven solutions.

<span class="y">Education</span>
▸ B.Tech CSE (Specialization: AI &amp; ML) · DPGITM · 2022–2026
▸ XII · SH. S.N. Sidheshwar Sr. Sec. Public School · 77% · 2022`),
      skills: () => print(`<span class="c">languages </span> Python · HTML · CSS · JavaScript
<span class="c">data viz  </span> Tableau · MS Excel · Matplotlib · Seaborn
<span class="c">database  </span> MySQL
<span class="c">ai / ml   </span> NumPy · Pandas · Machine Learning · NLP
<span class="c">tools     </span> Flask · Streamlit · Tkinter · Pygame · Deepgram · Ollama · ElevenLabs · Git`),
      experience: () => print(`<span class="p">●</span> <span class="v">Software Developer</span>, Sheeraj Codeworks Pvt. Ltd. <span class="d">(present)</span>
<span class="p">●</span> <span class="v">Data Analyst Trainee</span>, American India Foundation <span class="d">(Jun–Oct 2025)</span>
<span class="p">●</span> <span class="v">Python Developer Intern</span>, InternPe <span class="d">(Jun–Aug 2024)</span>`),
      projects: () => print(`01  AI-Powered Resume Screening System   <span class="d">Python · Flask · NLP</span>
02  AI Voice Call Agent for Customer Care <span class="d">Deepgram · Ollama · ElevenLabs</span>
03  Book / Movie Recommendation System    <span class="d">Collaborative filtering · Streamlit</span>
04  Tic Tac Toe AI (Minimax)              <span class="d">Python · Pygame</span>  → try <span class="c">play</span>
05  Simple Rule-Based Chatbot             <span class="d">you're talking to its cousin</span>
06  React Blog                            <span class="d">React · in progress</span>
07  Digital Clock · Snake · Tic Tac Toe   <span class="d">Tkinter</span>`),
      commits: () => print(`<span class="y">24</span> commits across <span class="y">5</span> repositories · top language <span class="c">Python</span>
busiest repo: BOOK-RECOMMENDER (17 commits)
new home → <a href="https://github.com/nehagahlot456" target="_blank" rel="noopener">github.com/nehagahlot456</a>`),
      certs: () => print(`🏅 Deloitte Australia, Data Analytics Job Simulation (Forage) · 28 Jan 2026
   Tableau dashboard · Excel classification · forensic technology`),
      contact: () => print(`email    <a href="mailto:nehagahlot204@gmail.com">nehagahlot204@gmail.com</a>
phone    +91 98992 10993
linkedin <a href="https://www.linkedin.com/in/neha-gahlot-8aa0ba314" target="_blank" rel="noopener">neha-gahlot-8aa0ba314</a>
github   <a href="https://github.com/nehagahlot456" target="_blank" rel="noopener">nehagahlot456</a>`),
      neofetch: () => print(`<span class="v">       ▄▄▄▄▄▄▄       </span>  <span class="c">neha</span>@<span class="c">portfolio</span>
<span class="v">     ▄█▀     ▀█▄     </span>  ──────────────
<span class="v">    ██  N   G  ██    </span>  <span class="y">OS</span>: NehaOS v2.6 (cinematic)
<span class="v">    ██    ✦    ██    </span>  <span class="y">Role</span>: Software Developer
<span class="v">     ▀█▄     ▄█▀     </span>  <span class="y">Shell</span>: python3 / js
<span class="v">       ▀▀▀▀▀▀▀       </span>  <span class="y">Uptime</span>: since 2022 (B.Tech)
                       <span class="y">Packages</span>: 7 projects, 24 commits
                       <span class="y">GPU</span>: WebGL · ${(window.THREE ? "Three.js r" + THREE.REVISION : "n/a")}`),
      play: () => { print("Loading arcade… good luck. You'll need it.", "c"); go("#arcade"); },
      github: () => { print("Opening github.com/nehagahlot456 …", "c"); open("https://github.com/nehagahlot456", "_blank", "noopener"); },
      linkedin: () => { print("Opening LinkedIn …", "c"); open("https://www.linkedin.com/in/neha-gahlot-8aa0ba314", "_blank", "noopener"); },
      email: () => { print("Opening mail client …", "c"); location.href = "mailto:nehagahlot204@gmail.com"; },
      clear: () => (out.innerHTML = ""),
      theme: () => { if (window.__toggleTheme) window.__toggleTheme(); print("Theme switched ✨ (or just pull the rope, top right)", "y"); },
      exit: () => close(),
      date: () => print(new Date().toString()),
      ls: () => print(`about/  skills/  experience/  projects/  arcade/  commits/  certs/  contact/`, "c"),
      sudo: (a) => a.join(" ") === "hire-neha" || a.join(" ") === "hire neha"
        ? (print("✨ Permission granted. Excellent decision. Redirecting to contact…", "y"), go("#contact"))
        : print("Nice try. Only <span class='c'>sudo hire-neha</span> is allowed here.", "p"),
      goto: (a) => {
        const id = "#" + (a[0] || "").toLowerCase();
        if (a[0] && $(id + ".section")) { print("→ " + id, "c"); go(id); } else print("Usage: goto about|skills|experience|projects|arcade|commits|certs|contact", "d");
      },
    };
    CMDS.cls = CMDS.clear; CMDS.education = CMDS.about; CMDS.work = CMDS.projects; CMDS.hire = () => CMDS.sudo(["hire-neha"]);

    const RULES = [
      [/\b(hi|hello|hey|namaste|hola|yo)\b/, () => print("Hey there! 👋 I'm Neha's portfolio bot. Type <span class='c'>help</span> or ask me anything.")],
      [/skill|tech|stack|language|python|javascript|sql|tableau|excel/, () => CMDS.skills()],
      [/who|introduce|yourself|about (you|neha|her)/, () => CMDS.whoami()],
      [/project|built|build|portfolio|work on/, () => CMDS.projects()],
      [/experience|job|company|sheeraj|intern|career|work/, () => CMDS.experience()],
      [/study|college|degree|education|school|b\.?tech/, () => CMDS.about()],
      [/commit|github|repo|code/, () => CMDS.commits()],
      [/cert|deloitte|forage/, () => CMDS.certs()],
      [/hire|contact|email|phone|reach|call|available/, () => CMDS.contact()],
      [/game|play|tic|minimax/, () => CMDS.play()],
      [/thank|thanks|cool|nice|awesome|wow/, () => print("Thank you! 💜 This whole site was built to make you say that.", "v")],
    ];

    function run(raw) {
      const line = raw.trim();
      print(`<b>neha@portfolio:~$</b> ${esc(line)}`, "cmd");
      if (!line) return;
      hist.unshift(line); hIdx = -1;
      const [cmd, ...args] = line.split(/\s+/);
      const fn = CMDS[cmd.toLowerCase()];
      if (fn) return fn(args);
      const low = line.toLowerCase();
      const rule = RULES.find(([re]) => re.test(low));
      if (rule) return rule[1]();
      print(`🤖 I'm rule-based, so I didn't catch that. Try <span class="c">help</span>, or ask about skills, projects or experience.`, "d");
    }

    function boot() {
      if (booted) return; booted = true;
      if (innerWidth > 560) print(BANNER, "v");
      print(`Welcome to <span class="c">NehaOS v2.6</span>. Type <span class="y">help</span> to begin, or just ask a question.`);
      print(`<span class="d">tip: try "neofetch", "play", or "sudo hire-neha"</span>`);
    }
    function openT() { term.classList.add("open"); term.setAttribute("aria-hidden", "false"); boot(); setTimeout(() => input.focus(), 50); }
    function close() { term.classList.remove("open"); term.setAttribute("aria-hidden", "true"); input.blur(); }

    form.addEventListener("submit", (e) => { e.preventDefault(); run(input.value); input.value = ""; });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp") { e.preventDefault(); if (hIdx < hist.length - 1) input.value = hist[++hIdx]; }
      if (e.key === "ArrowDown") { e.preventDefault(); hIdx = Math.max(-1, hIdx - 1); input.value = hIdx < 0 ? "" : hist[hIdx]; }
      if (e.key === "Tab") {
        e.preventDefault();
        const m = Object.keys(CMDS).find((k) => k.startsWith(input.value.toLowerCase()) && input.value);
        if (m) input.value = m;
      }
    });
    $("#openTerm").addEventListener("click", openT);
    $$("[data-open-term]").forEach((b) => b.addEventListener("click", openT));
    $("#closeTerm").addEventListener("click", close);
    term.addEventListener("click", (e) => { if (e.target === term) close(); });
    addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); term.classList.contains("open") ? close() : openT(); }
      else if (e.key === "Escape" && term.classList.contains("open")) close();
      else if (e.key === "`" && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); openT(); }
    });
  })();

  /* ---------------------------------------------------------
     16b. "PRESS A KEY" — 3D mechanical keyboard of my stack.
          Each key types a real snippet into the floating monitor.
          Visitors can also use their own physical keyboard.
  --------------------------------------------------------- */
  (() => {
    const KEYS = [
      { k: "P", g: "Py", n: "Python", file: "neha.py", lang: "PYTHON",
        code: 'def neha():\n    return "Software Developer 🚀"\n\nprint(neha())', out: "Software Developer 🚀" },
      { k: "J", g: "JS", n: "JavaScript", file: "neha.js", lang: "JAVASCRIPT",
        code: 'const neha = {\n  role: "Software Developer",\n  loves: ["code", "data", "design"],\n};\nconsole.log(neha.role);', out: "Software Developer" },
      { k: "H", g: "&lt;/&gt;", n: "HTML", file: "index.html", lang: "HTML",
        code: '<h1 class="hello">Hi, I\'m Neha 👋</h1>\n<p>I build things for the web.</p>', out: "Hi, I'm Neha 👋 (rendered)" },
      { k: "C", g: "{ }", n: "CSS", file: "style.css", lang: "CSS",
        code: '.neha {\n  display: flex;\n  gap: 24px;\n  /* creativity: 100%; */\n}', out: "styles applied ✨" },
      { k: "S", g: "SQL", n: "MySQL", file: "skills.sql", lang: "SQL",
        code: "SELECT skill, level\nFROM neha\nWHERE passion = 'data'\nORDER BY impact DESC;", out: "6 rows returned · Python tops the list" },
      { k: "A", g: "pd", n: "Pandas", file: "census.py", lang: "PANDAS",
        code: 'df = pd.read_csv("india_census_2011.csv")\ndf.groupby("state")["population"].sum()', out: "Uttar Pradesh  199,812,341 …" },
      { k: "N", g: "np", n: "NumPy", file: "stats.py", lang: "NUMPY",
        code: "stats = np.array([7, 24, 3, 1])\nprint(stats.sum())  # projects + commits + roles + certs", out: "35" },
      { k: "T", g: "▦", n: "Tableau", file: "dashboard.twb", lang: "TABLEAU",
        code: "// Calculated field: India Census 2011\nSUM([Population]) / COUNT([State])", out: "dashboard published 📊" },
      { k: "E", g: "XL", n: "MS Excel", file: "team.xlsx", lang: "EXCEL",
        code: '=IFERROR(VLOOKUP("Neha", Team, 2, FALSE), "Hire her!")', out: "Hire her!" },
      { k: "F", g: "Fl", n: "Flask", file: "app.py", lang: "FLASK",
        code: '@app.route("/screen", methods=["POST"])\ndef screen():\n    return predict(request.files["resume"])', out: "Category: Data Science · 0.4s" },
      { k: "G", g: "git", n: "Git", file: "terminal", lang: "GIT",
        code: 'git commit -m "24 commits and counting"\ngit push origin main', out: "main → main ✔" },
      { k: "R", g: "⚛", n: "React", file: "Blog.jsx", lang: "REACT",
        code: 'export default function App() {\n  return <Blog author="Neha" />;\n}', out: "compiled successfully" },
    ];
    const grid = $("#kbGrid"), kb = $("#keyboard"), scene = $("#kbScene");
    const codeEl = $("#monCode"), outEl = $("#monOut"), fileEl = $("#monFile"), langEl = $("#monLang"), mon = $("#monitor");
    if (!grid) return;

    const keyEls = KEYS.map((d, i) => {
      const b = document.createElement("button");
      b.className = "key"; b.style.setProperty("--i", i);
      b.setAttribute("aria-label", `${d.n} (press ${d.k})`);
      b.innerHTML = `<span class="k-letter">${d.k}</span><span class="k-glyph">${d.g}</span><span class="k-name">${d.n}</span>`;
      b.addEventListener("click", () => press(i, true));
      grid.appendChild(b); return b;
    });
    const space = document.createElement("button");
    space.className = "key space"; space.style.setProperty("--i", KEYS.length);
    space.innerHTML = `<span class="k-glyph">✦ surprise me</span><span class="k-name">space</span>`;
    space.addEventListener("click", () => {
      let r; do { r = (Math.random() * KEYS.length) | 0; } while (r === current && KEYS.length > 1);
      tap(space); press(r, true);
    });
    grid.appendChild(space);

    // tiny syntax highlighter
    const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
    const KW = /^(def|return|print|const|let|export|default|function|console|log|SELECT|FROM|WHERE|ORDER|BY|DESC|git|commit|push|origin|main|IFERROR|VLOOKUP|FALSE|SUM|COUNT|display|gap|methods|import)$/;
    const TOK = /(#[^\n]*|\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("[^"\n]*"|'[^'\n]*')|(\b\d[\d,.]*(?:px|%)?\b)|([A-Za-z_][\w]*)|(<\/?[A-Za-z][\w]*|\/?>)|([{}()[\];.,=:@+\-*/])/g;
    function highlight(src) {
      let out = "", last = 0, m;
      TOK.lastIndex = 0;
      while ((m = TOK.exec(src))) {
        out += esc(src.slice(last, m.index));
        const [t, c, s, n, w, tag, p] = m;
        const cls = c ? "tk-c" : s ? "tk-s" : n ? "tk-n" : w ? (KW.test(w) ? "tk-k" : "") : tag ? "tk-t" : p ? "tk-p" : "";
        out += cls ? `<span class="${cls}">${esc(t)}</span>` : esc(t);
        last = m.index + t.length;
      }
      return out + esc(src.slice(last));
    }

    let current = -1, typingId = 0, lastUser = 0, visible = false, audio;
    function tick() {
      try {
        audio = audio || new (window.AudioContext || window.webkitAudioContext)();
        const n = audio.currentTime, len = 0.03, buf = audio.createBuffer(1, audio.sampleRate * len, audio.sampleRate), ch = buf.getChannelData(0);
        for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 4);
        const src = audio.createBufferSource(), g = audio.createGain(), f = audio.createBiquadFilter();
        f.type = "bandpass"; f.frequency.value = 2400; g.gain.value = 0.35;
        src.buffer = buf; src.connect(f).connect(g).connect(audio.destination); src.start(n);
      } catch (e) {}
    }
    function tap(el) {
      el.classList.add("down");
      const r = document.createElement("span"); r.className = "ring"; el.appendChild(r);
      setTimeout(() => el.classList.remove("down"), 150);
      setTimeout(() => r.remove(), 650);
    }
    function press(i, user) {
      const d = KEYS[i];
      if (user) { lastUser = performance.now(); tick(); }
      keyEls.forEach((k, j) => k.classList.toggle("active", j === i));
      tap(keyEls[i]);
      current = i;
      fileEl.textContent = d.file; langEl.textContent = d.lang;
      mon.classList.remove("flash"); void mon.offsetWidth; mon.classList.add("flash");
      outEl.classList.remove("show"); outEl.textContent = d.out;
      const id = ++typingId;
      if (reduced) { codeEl.innerHTML = highlight(d.code); outEl.classList.add("show"); return; }
      let n = 0;
      (function type() {
        if (id !== typingId) return;
        n = Math.min(d.code.length, n + (d.code.length > 90 ? 2 : 1));
        codeEl.innerHTML = highlight(d.code.slice(0, n)) + '<span class="mon-caret"></span>';
        if (n < d.code.length) setTimeout(type, 22);
        else setTimeout(() => id === typingId && outEl.classList.add("show"), 220);
      })();
    }

    // autoplay while on screen and the visitor isn't playing
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && current < 0) press(0, false);
    }, { threshold: 0.35 }).observe(scene);
    setInterval(() => {
      if (!visible || document.hidden || performance.now() - lastUser < 9000) return;
      press((current + 1) % KEYS.length, false);
    }, 4200);

    // the visitor's real keyboard drives the 3D one
    addEventListener("keydown", (e) => {
      if (!visible || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (/input|textarea/i.test(document.activeElement.tagName) || $("#term").classList.contains("open")) return;
      const i = KEYS.findIndex((d) => d.k === e.key.toUpperCase());
      if (i >= 0) press(i, true);
    });

    // keyboard leans toward the cursor
    if (finePointer && !reduced) {
      scene.addEventListener("pointermove", (e) => {
        const r = scene.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        kb.style.setProperty("--ry", px * 10 + "deg");
        kb.style.setProperty("--rz", px * -3 + "deg");
        kb.style.setProperty("--rx", 46 - py * 10 + "deg");
      });
      scene.addEventListener("pointerleave", () => { ["--ry", "--rz", "--rx"].forEach((p) => kb.style.removeProperty(p)); });
    }
  })();

  /* ---------------------------------------------------------
     17. PULL-ROPE THEME SWITCH
         braided cord + 3D coin (moon / sun) with spring physics,
         3D flip on switch and a circular reveal of the new theme
  --------------------------------------------------------- */
  (() => {
    const root = document.documentElement;
    const handle = $("#ropeHandle"), coin = $("#ropeCoin"), hint = $("#ropeHint"), meta = $('meta[name="theme-color"]');
    const paths = $$(".rope-svg path"), twist = $(".cord-twist");
    const CX = 40;
    const restLen = () => (innerWidth <= 720 ? 96 : 130);
    let x = 0, y = 0, vx = 0, vy = 0;            // handle offset + velocity
    let ry = 0, vry = 0, rx = 0;                  // coin 3D rotation
    let drag = null, suppressClick = false, audio;
    const t0 = performance.now();

    const current = () => (root.getAttribute("data-theme") === "light" ? "light" : "dark");
    function apply(theme) {
      root.setAttribute("data-theme", theme);
      try { localStorage.setItem("theme", theme); } catch (e) {}
      if (meta) meta.setAttribute("content", theme === "light" ? "#eef0e7" : "#060807");
      handle.setAttribute("aria-checked", String(theme === "light"));
      Scene.setTheme(theme === "light");
    }
    function clickSound() {
      try {
        audio = audio || new (window.AudioContext || window.webkitAudioContext)();
        const n = audio.currentTime;
        [[1700, 0], [900, 0.05]].forEach(([f, d]) => {      // "click-clack" of a pull switch
          const o = audio.createOscillator(), g = audio.createGain();
          o.type = "triangle"; o.frequency.setValueAtTime(f, n + d); o.frequency.exponentialRampToValueAtTime(f * 0.4, n + d + 0.05);
          g.gain.setValueAtTime(0.05, n + d); g.gain.exponentialRampToValueAtTime(0.0001, n + d + 0.08);
          o.connect(g).connect(audio.destination); o.start(n + d); o.stop(n + d + 0.09);
        });
      } catch (e) {}
    }
    function toggle() {
      const next = current() === "light" ? "dark" : "light";
      hint.classList.add("gone");
      try { localStorage.setItem("ropePulled", "1"); } catch (e) {}
      clickSound();
      vry += 14;                                   // kick the coin so it spins into the flip
      const r = coin.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (document.startViewTransition && !reduced) {
        const radius = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
        const vt = document.startViewTransition(() => apply(next));
        vt.ready.then(() => {
          root.animate({ clipPath: [`circle(0px at ${cx}px ${cy}px)`, `circle(${radius}px at ${cx}px ${cy}px)`] },
            { duration: 850, easing: "cubic-bezier(.7,0,.25,1)", pseudoElement: "::view-transition-new(root)" });
        }).catch(() => {});
      } else apply(next);
    }
    window.__toggleTheme = toggle;
    try { if (localStorage.getItem("ropePulled")) hint.classList.add("gone"); } catch (e) {}
    apply(current());
    ry = current() === "light" ? 180 : 0;

    function draw(now) {
      const L = restLen(), hx = CX + x, hy = L + y;
      const d = `M${CX} 0 Q ${CX + x * 0.3} ${hy * 0.55} ${hx} ${hy}`;
      paths.forEach((p) => p.setAttribute("d", d));
      twist.style.strokeDashoffset = (-y * 0.9).toFixed(1);   // braid "slides" as it stretches
      handle.style.top = L + "px";
      handle.style.transform = `translate(${x}px, ${y}px) rotate(${-x * 0.7}deg)`;
      const idle = reduced ? 0 : Math.sin((now - t0) / 1100) * 18;  // gentle 3D turn while hanging
      rx = lerp(rx, clamp(vy * 2, -30, 30), 0.15);
      coin.style.transform = `rotateY(${ry + idle}deg) rotateX(${-rx}deg)`;
    }
    (function loop(now) {
      if (!drag) {
        const sway = reduced ? 0 : Math.sin((now - t0) / 900) * 2;   // idle breeze
        vx = (vx + (sway - x) * 0.08) * 0.88;
        vy = (vy - y * 0.08) * 0.86;
        x += vx; y += vy;
      }
      const target = (current() === "light" ? 180 : 0) + x * 2.5;
      vry = (vry + (target - ry) * 0.05) * 0.86;
      ry += vry;
      draw(now);
      requestAnimationFrame(loop);
    })(performance.now());

    handle.addEventListener("pointerdown", (e) => {
      drag = { sx: e.clientX - x, sy: e.clientY - y, maxY: 0, moved: false, ly: y };
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener("pointermove", (e) => {
      if (!drag) return;
      x = clamp(e.clientX - drag.sx, -60, 60);
      y = clamp(e.clientY - drag.sy, -10, 170);
      vy = y - drag.ly; drag.ly = y;                // used for the coin tilt
      drag.maxY = Math.max(drag.maxY, y);
      if (Math.abs(x) + Math.abs(y) > 4) drag.moved = true;
    });
    const release = () => {
      if (!drag) return;
      if (drag.moved) {
        suppressClick = true;
        vy = -8;                                    // snap back up like a real cord
        if (drag.maxY > 45) toggle();
      }
      drag = null;
    };
    handle.addEventListener("pointerup", release);
    handle.addEventListener("pointercancel", release);
    handle.addEventListener("click", () => {        // tap or keyboard: animate a pull
      if (suppressClick) { suppressClick = false; return; }
      vy = 20;
      setTimeout(toggle, 180);
    });
  })();

  onScroll();
})();
