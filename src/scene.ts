import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { Tree } from "@dgreenheck/ez-tree";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Species } from "./trees";
import { moonLit, moonPhase, skyAt } from "./sky";
import { STAGES, optionsFor, stageOf } from "./species3d";

const SKY_R = 4000;
const PAPER = "#f1e7c8";
const HAZE = "#6f8fb4";

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const revealSeason = (s: Species) => (s.bloom ? 0.1 : 0.4);

/** Seasonal leaf look: a colour to wash toward, how far, and how much foliage remains. */
function leafLook(s: Species, f: number) {
  if (!s.deciduous) return { color: s.leaf, wash: 0, keep: 1 };
  if (f < 0.25) {
    const bloom = s.bloom && f < 0.2 ? 1 - smooth(0.13, 0.2, f) : 0;
    return { color: s.bloom ?? "#c9e39a", wash: s.bloom ? bloom * 0.85 : 0.25 * (1 - f / 0.25), keep: smooth(0, 0.1, f) };
  }
  if (f < 0.6) return { color: s.leaf, wash: 0, keep: 1 };
  return { color: s.autumn ?? s.leaf, wash: smooth(0.6, 0.72, f) * 0.75, keep: 1 - smooth(0.8, 0.92, f) };
}

function canvasTexture(draw: (g: CanvasRenderingContext2D, size: number) => void, size = 256) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d")!, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const softDot = (color: string, size = 64) => canvasTexture((g, n) => {
  const grad = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  grad.addColorStop(0, color);
  grad.addColorStop(1, color.replace(/[\d.]+\)$/, "0)"));
  g.fillStyle = grad;
  g.fillRect(0, 0, n, n);
}, size);

/** A ring of hill silhouettes around the lake, flat colour like a separate print block. */
function hillRing(radius: number, height: number, color: string, seed: number) {
  const r = rng(seed);
  const p = [r() * 6.3, r() * 6.3, r() * 6.3, r() * 6.3];
  const n = 220;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 0.5 + 0.5 * (Math.sin(a * 2 + p[0]) * 0.45 + Math.sin(a * 5 + p[1]) * 0.3 + Math.sin(a * 11 + p[2]) * 0.15 + Math.sin(a * 23 + p[3]) * 0.1);
    const h = height * (0.15 + 0.85 * k * k);
    pos.push(Math.cos(a) * radius, -20, Math.sin(a) * radius, Math.cos(a) * radius, h, Math.sin(a) * radius);
    if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, fog: false, side: THREE.DoubleSide }));
}

function mistTexture() {
  return canvasTexture((g, n) => {
    const v = g.createLinearGradient(0, 0, 0, n);
    v.addColorStop(0, "rgba(255,255,255,0)");
    v.addColorStop(0.5, "rgba(255,255,255,1)");
    v.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = v;
    g.fillRect(0, 0, n, n);
    g.globalCompositeOperation = "destination-in";
    const h = g.createLinearGradient(0, 0, n, 0);
    h.addColorStop(0, "rgba(0,0,0,0)");
    h.addColorStop(0.25, "rgba(0,0,0,1)");
    h.addColorStop(0.75, "rgba(0,0,0,1)");
    h.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = h;
    g.fillRect(0, 0, n, n);
  }, 128);
}

const shoreK = (a: number) => 1 + 0.12 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 7) + 0.04 * Math.sin(a * 13);

/** You, 1.7 m: a robed figure in a straw kasa, a paper lantern hanging from a pole. */
function figure() {
  const g = new THREE.Group();
  const cloth = new THREE.MeshStandardMaterial({ color: "#1f2738", roughness: 0.95 });
  const skin = new THREE.MeshStandardMaterial({ color: "#3a3530", roughness: 0.8 });
  const straw = new THREE.MeshStandardMaterial({ color: "#8a7651", roughness: 1, side: THREE.DoubleSide });
  const robe = new THREE.Mesh(new THREE.LatheGeometry([
    [0, 0], [0.3, 0], [0.31, 0.06], [0.27, 0.45], [0.22, 0.9], [0.2, 1.2], [0.17, 1.34], [0.08, 1.42], [0, 1.43],
  ].map(([x, y]) => new THREE.Vector2(x, y)), 28), cloth);
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.42, 10), cloth);
  sleeve.position.set(0.22, 1.12, 0.08);
  sleeve.rotation.set(-0.5, 0, 0.75);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), skin);
  head.position.y = 1.52;
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.33, 0.15, 32, 1, true), straw);
  hat.position.y = 1.64;
  const wood = new THREE.MeshStandardMaterial({ color: "#3b2c1d" });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1, 6), wood);
  const from = new THREE.Vector3(0.36, 1.0, 0.2);
  const to = new THREE.Vector3(0.78, 1.38, 0.42);
  pole.position.copy(from).lerp(to, 0.5);
  pole.scale.y = from.distanceTo(to) * 1.05;
  pole.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  const paper = new THREE.Mesh(new THREE.LatheGeometry([
    [0.0, 0], [0.05, 0.005], [0.085, 0.06], [0.095, 0.13], [0.085, 0.2], [0.05, 0.25], [0.0, 0.255],
  ].map(([x, y]) => new THREE.Vector2(x, y)), 20), new THREE.MeshStandardMaterial({ color: "#ffcf8a", emissive: "#ff9d3c", emissiveIntensity: 2.2, roughness: 0.6 }));
  paper.position.set(to.x, to.y - 0.34, to.z);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.09, 4), wood);
  cord.position.set(to.x, to.y - 0.045, to.z);
  const light = new THREE.PointLight("#ffb46a", 6, 10, 1.8);
  light.position.set(to.x, to.y - 0.22, to.z);
  g.add(robe, sleeve, head, hat, pole, paper, cord, light);
  for (const m of [robe, sleeve, head, hat, pole]) m.castShadow = true;
  return { group: g, light, lantern: paper };
}

/** Night grade over the finished image: indigo shadows, warm highlights, vignette and film grain. */
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, amount: { value: 1 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time, amount; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + time * 7.13) * 43758.5453); }
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float l = dot(c, vec3(0.299, 0.587, 0.114));
      c = mix(c, c * vec3(0.86, 0.92, 1.12), (1.0 - l) * 0.5 * amount);
      c = mix(c, c * vec3(1.06, 1.0, 0.92), smoothstep(0.55, 1.0, l) * 0.4 * amount);
      vec2 q = vUv - 0.5;
      c *= mix(1.0, 1.0 - dot(q, q) * 0.9, amount);
      c += (h(vUv * 931.7) - 0.5) * 0.045 * amount;
      gl_FragColor = vec4(c, 1.0);
    }`,
};

/** Coconut fronds: long arching ribbons of leaflets, each frond a chain of textured quads. */
function palmFronds(top: number, len: number, seed: number) {
  const r = rng(seed);
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const at = (out: THREE.Vector3, rise: number, t: number) =>
    new THREE.Vector3(0, top, 0).addScaledVector(out, len * t).addScaledVector(up, len * (rise * Math.sin(Math.PI * t * 0.7) - 0.75 * t * t));
  const fronds = 15;
  const segs = 7;
  for (let k = 0; k < fronds; k++) {
    const a = (k / fronds) * Math.PI * 2 + r() * 0.3;
    const out = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    const rise = 0.25 + r() * 0.35;
    for (let j = 0; j < segs; j++) {
      const t0 = j / segs;
      const t1 = (j + 1) / segs;
      const p0 = at(out, rise, t0);
      const p1 = at(out, rise, t1);
      const tan = p1.clone().sub(p0);
      const side = new THREE.Vector3().crossVectors(tan, up).normalize();
      const n = new THREE.Vector3().crossVectors(side, tan).normalize();
      const w = len * 0.34;
      const base = pos.length / 3;
      for (const [p, v] of [[p0, false], [p1, true]] as const) {
        for (const sgn of [-1, 1]) {
          const q = p.clone().addScaledVector(side, (sgn * w) / 2);
          pos.push(q.x, q.y, q.z);
          nor.push(n.x, n.y, n.z);
          uv.push(sgn < 0 ? 0 : 1, v ? t1 : t0);
        }
      }
      idx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/** A pinnate frond drawn once: midrib along v, leaflets sweeping out and back, tapering to the tip. */
function frondTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.lineCap = "round";
  for (let i = 0; i < 70; i++) {
    const v = i / 70;
    const y = 512 - 8 - v * 496;
    const reach = 58 * Math.sin(Math.PI * Math.min(1, v * 1.15)) * (1 - v * 0.35) + 6;
    const shade = 120 + Math.round(60 * Math.sin(i * 1.7));
    g.strokeStyle = `rgb(${shade * 0.45}, ${shade}, ${shade * 0.4})`;
    g.lineWidth = 3.2;
    for (const dir of [-1, 1]) {
      g.beginPath();
      g.moveTo(64, y);
      g.quadraticCurveTo(64 + dir * reach * 0.5, y - 6, 64 + dir * reach, y - 22);
      g.stroke();
    }
  }
  g.strokeStyle = "rgb(110, 120, 60)";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(64, 512);
  g.lineTo(64, 8);
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

interface Grown { tree: Tree; top: number; reach: number }

export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(36, 1, 0.1, 12000);
  private composer: EffectComposer;
  private bloom: UnrealBloomPass;
  private bokeh: BokehPass;
  private grade: ShaderPass;
  private holder = new THREE.Group();
  private species?: Species;
  private cache = new Map<string, Grown>();
  private current?: Grown;
  private barkMat = new Map<string, THREE.Material>();
  private leafMat = new Map<string, THREE.MeshPhongMaterial>();
  private leafLook = { color: { value: new THREE.Color() }, wash: { value: 0 } };
  private stars = new THREE.Points(new THREE.BufferGeometry(), new THREE.ShaderMaterial());
  private moon = new THREE.Sprite(new THREE.SpriteMaterial({ fog: false, depthWrite: false }));
  private moonDir = new THREE.Vector3(0, 0.3, -1);
  private moonLight = new THREE.DirectionalLight("#dfe7ff", 1.8);
  private water: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private bank: THREE.Mesh;
  private reeds = new THREE.InstancedMesh(new THREE.ConeGeometry(0.022, 1, 5).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: "#2d4a3a", roughness: 1 }), 80);
  private stones = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 3), new THREE.MeshStandardMaterial({ color: "#3e4859", roughness: 0.9 }), 12);
  private human: THREE.Group;
  private lamp: THREE.PointLight;
  private lantern: THREE.Mesh;
  private seed: THREE.Group;
  private size = { h: 0, w: 0 };
  private frame = 5;
  private wide = 5;
  private yaw = 0;
  private pitch = 0;
  private zoom = 1;
  private shift = { x: 0, y: 0, zoom: 1 };
  private shiftNow = { x: 0, y: 0, zoom: 1 };
  private opening = 0; // 0 = high establishing shot, 1 = settled
  private openFrom = -1;
  private clock = new THREE.Timer();
  private proofRenderer?: THREE.WebGLRenderer;

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.scene.fog = new THREE.Fog(HAZE, 60, 400);

    this.scene.add(new THREE.HemisphereLight("#9db6e2", "#1a2430", 1.7));
    const ml = this.moonLight;
    ml.castShadow = true;
    ml.shadow.mapSize.set(2048, 2048);
    ml.shadow.bias = -0.0003;
    ml.shadow.normalBias = 0.04;
    ml.shadow.radius = 4;
    const fill = new THREE.DirectionalLight("#b4c8ec", 1.5);
    fill.position.set(0.6, 0.35, 1);
    this.scene.add(ml, ml.target, fill, this.holder, this.reeds, this.stones);

    // Bokashi sky: graded indigo with a faint wood grain, as if printed from a cherry block.
    this.scene.add(new THREE.Mesh(
      new THREE.SphereGeometry(SKY_R + 500, 48, 24),
      new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, fog: false,
        uniforms: {
          top: { value: new THREE.Color("#070d1f") },
          mid: { value: new THREE.Color("#172c55") },
          low: { value: new THREE.Color("#4f6f99") },
          glow: { value: new THREE.Color("#9db2cc") },
        },
        vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: `uniform vec3 top, mid, low, glow; varying vec3 vP;
          void main(){
            float h = max(vP.y, 0.0);
            vec3 c = mix(glow, low, smoothstep(0.0, 0.05, h));
            c = mix(c, mid, smoothstep(0.04, 0.3, h));
            c = mix(c, top, smoothstep(0.28, 0.85, h));
            float grain = sin((vP.y + 0.015 * sin(vP.x * 9.0 + vP.z * 5.0)) * 340.0) * 0.5 + 0.5;
            c *= 0.975 + 0.035 * grain;
            gl_FragColor = vec4(c, 1.0);
          }`,
      }),
    ));

    this.stars.material = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, fog: false,
      uniforms: { time: { value: 0 }, ratio: { value: this.renderer.getPixelRatio() } },
      vertexShader: `attribute float size; attribute float phase; uniform float time, ratio; varying float vA;
        void main(){
          vA = (0.75 + 0.25 * sin(time * 1.3 + phase)) * smoothstep(0.02, 0.22, normalize(position).y);
          gl_PointSize = size * ratio;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: "varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.2, d) * vA; gl_FragColor = vec4(vec3(1.0, 0.95, 0.85) * 1.6, a); }",
    });
    this.scene.add(this.stars, this.moon);

    this.scene.add(hillRing(2600, 320, "#435f86", 7), hillRing(1700, 210, "#263f66", 11), hillRing(1050, 110, "#142542", 23));
    const mist = mistTexture();
    for (const [d, y, w, h, o] of [[1400, 110, 3400, 140, 0.2], [2000, 60, 4200, 90, 0.16]]) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mist, color: "#c9d7e8", transparent: true, opacity: o, fog: false, depthWrite: false }));
      s.position.set(-d * 0.15, y, -d);
      s.scale.set(w, h, 1);
      this.scene.add(s);
    }

    this.water = new THREE.Mesh(
      new THREE.PlaneGeometry(SKY_R * 2, SKY_R * 2),
      new THREE.ShaderMaterial({
        fog: false,
        uniforms: {
          deep: { value: new THREE.Color("#0d1c3a") },
          light: { value: new THREE.Color("#2a4878") },
          haze: { value: new THREE.Color("#4f6f99") },
          road: { value: new THREE.Color(PAPER) },
          moonDir: { value: this.moonDir },
          time: { value: 0 },
          scale: { value: 3 },
        },
        vertexShader: "varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
        fragmentShader: `uniform vec3 deep, light, haze, road, moonDir; uniform float time, scale; varying vec3 vW;
          void main(){
            vec3 v = vW - cameraPosition;
            float d = length(v.xz);
            float bands = sin(d / scale + 0.6 * sin(vW.x / (scale * 7.0)) - time * 0.5);
            float stripe = smoothstep(0.55, 0.9, bands) * (0.35 + 0.65 * smoothstep(scale * 10.0, scale * 40.0, d));
            vec3 c = mix(deep, light, stripe * 0.55);
            float al = dot(normalize(v.xz), normalize(moonDir.xz));
            float lane = smoothstep(0.992 - 0.03 * smoothstep(0.0, 600.0, d), 0.999, al) * smoothstep(scale * 30.0, scale * 80.0, d);
            c = mix(c, road * 1.4, lane * stripe * 0.6);
            c = mix(c, haze, smoothstep(120.0, 2400.0, d));
            gl_FragColor = vec4(c, 1.0);
          }`,
      }),
    );
    this.water.rotation.x = -Math.PI / 2;

    const bankGeo = new THREE.SphereGeometry(1, 96, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    const bp = bankGeo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < bp.count; i++) {
      const k = shoreK(Math.atan2(bp.getZ(i), bp.getX(i)));
      bp.setXYZ(i, bp.getX(i) * k, bp.getY(i), bp.getZ(i) * k);
    }
    bankGeo.computeVertexNormals();
    this.bank = new THREE.Mesh(bankGeo, new THREE.MeshStandardMaterial({ color: "#14261f", roughness: 1 }));
    this.bank.receiveShadow = true;
    this.bank.scale.set(7, 0.12, 7);
    for (const m of [this.reeds, this.stones]) {
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = false;
    }
    this.placeShore(7);
    this.scene.add(this.water, this.bank);

    this.seed = new THREE.Group();
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshStandardMaterial({ color: "#ffe0a0", emissive: "#ffc46b", emissiveIntensity: 1.6 }));
    core.position.y = 0.08;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot("rgba(255,214,150,0.8)"), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
    halo.position.y = 0.08;
    halo.scale.setScalar(0.7);
    this.seed.add(core, halo);
    this.scene.add(this.seed);

    const fig = figure();
    this.human = fig.group;
    this.lamp = fig.light;
    this.lantern = fig.lantern;
    this.human.rotation.y = -0.5;
    this.human.visible = false;
    this.scene.add(this.human);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bokeh = new BokehPass(this.scene, this.camera, { focus: 30, aperture: 0.00002, maxblur: 0.0022 });
    this.composer.addPass(this.bokeh);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.32, 0.4, 0.86);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.grade = new ShaderPass(GradeShader);
    this.composer.addPass(this.grade);

    this.bindControls();
    addEventListener("resize", () => this.resize());
    this.resize();
    this.renderer.setAnimationLoop(() => this.tick());
  }

  /** Start the opening shot: from high in the sky down to the shore. */
  begin() {
    this.openFrom = this.clock.getElapsed();
  }

  // ---- Trees ----

  /** Grow (or reuse) the tree for a species at a stage, with shared materials so nothing recompiles. */
  private grown(s: Species, stage: number): Grown {
    const key = `${s.id}:${stage}`;
    const hit = this.cache.get(key);
    if (hit) return hit;
    const tree = new Tree();
    tree.options.copy(optionsFor(s, stage) as never);
    tree.generate();
    const bark = this.barkMat.get(s.id);
    if (bark) {
      (tree.branchesMesh.material as THREE.Material).dispose();
      tree.branchesMesh.material = bark;
    } else this.barkMat.set(s.id, tree.branchesMesh.material as THREE.Material);
    const leaf = this.leafMat.get(s.id);
    if (leaf) {
      (tree.leavesMesh.material as THREE.Material).dispose();
      tree.leavesMesh.material = leaf;
    } else {
      const m = tree.leavesMesh.material as THREE.MeshPhongMaterial;
      const ez = m.onBeforeCompile;
      // Wash the leaf texture toward a season colour (blossom pink, autumn gold) without losing its detail.
      m.onBeforeCompile = (sh, r) => {
        ez.call(m, sh, r);
        sh.uniforms.uWash = this.leafLook.wash;
        sh.uniforms.uWashColor = this.leafLook.color;
        sh.fragmentShader = "uniform float uWash; uniform vec3 uWashColor;\n" + sh.fragmentShader.replace(
          "#include <map_fragment>",
          "#include <map_fragment>\nfloat lum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));\ndiffuseColor.rgb = mix(diffuseColor.rgb, uWashColor * (0.55 + 0.9 * lum), uWash);",
        );
      };
      m.customProgramCacheKey = () => "leaf-wash";
      if (s.crown === "palm") {
        m.map = frondTexture();
        m.alphaTest = 0.4;
      }
      this.leafMat.set(s.id, m);
    }
    if (s.crown === "palm") {
      const trunkTop = new THREE.Box3().setFromObject(tree.branchesMesh).max.y;
      tree.leavesMesh.geometry.dispose();
      tree.leavesMesh.geometry = palmFronds(trunkTop * 0.99, trunkTop * (0.2 + 0.2 * (stage / (STAGES - 1))), 31 + stage);
    }
    if (s.id === "banyan" && stage >= 3) {
      // Aerial roots: thin columns dropping from the crown's underside to the ground.
      const crown = new THREE.Box3().setFromObject(tree.leavesMesh);
      const r = rng(77 + stage);
      const half = Math.min(crown.max.x - crown.min.x, crown.max.z - crown.min.z) / 2;
      const trunkR = optionsFor(s, stage).branch.radius[0];
      const roots: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 6 + stage * 2; i++) {
        const a = r() * Math.PI * 2;
        const d = half * (0.28 + 0.5 * r());
        const top = crown.min.y + (crown.max.y - crown.min.y) * 0.15;
        const g = new THREE.CylinderGeometry(trunkR * 0.05, trunkR * (0.07 + 0.08 * r()), top, 5, 1);
        g.translate(Math.cos(a) * d, top / 2, Math.sin(a) * d);
        roots.push(g);
      }
      const merged = mergeGeometries([tree.branchesMesh.geometry.toNonIndexed(), ...roots.map((g) => g.toNonIndexed())]);
      tree.branchesMesh.geometry.dispose();
      tree.branchesMesh.geometry = merged;
    }
    const box = new THREE.Box3().setFromObject(tree.branchesMesh);
    const lb = new THREE.Box3().setFromObject(tree.leavesMesh);
    if (!lb.isEmpty()) box.union(lb);
    const g = { tree, top: Math.max(box.max.y, 0.01), reach: Math.max(box.max.x - box.min.x, box.max.z - box.min.z) };
    this.cache.set(key, g);
    return g;
  }

  setSpecies(s: Species) {
    this.species = s;
    this.current = undefined;
    this.holder.clear();
  }

  /** Warm the cache for a species so the time-lapse never stalls. */
  prepare(s: Species, upTo = STAGES - 1) {
    for (let i = 0; i <= upTo; i++) this.grown(s, i);
  }

  /** m = maturity 0..1, h = height in metres, season = 0..1 through the year. */
  setGrowth(m: number, h: number, season: number) {
    const s = this.species;
    if (!s) return;
    const form = 1 - (1 - m) ** 4; // young trees are small but already tree-shaped
    const g = this.grown(s, stageOf(form));
    if (g !== this.current) {
      this.holder.clear();
      this.holder.add(g.tree);
      this.current = g;
    }
    const scale = h > 0.02 ? h / g.top : 0;
    g.tree.scale.setScalar(scale);
    g.tree.visible = scale > 0;
    const look = leafLook(s, season);
    this.leafLook.color.value.set(look.color);
    this.leafLook.wash.value = look.wash;
    const leaf = this.leafMat.get(s.id)!;
    leaf.alphaTest = 0.5 + 0.48 * (1 - look.keep); // winter thins the crown leaf by leaf
    g.tree.leavesMesh.visible = look.keep > 0.03;
    this.size = { h, w: g.reach * scale };
    this.seed.visible = form < 0.05;
    const bank = Math.max(7, this.size.w * 0.75 + 4);
    this.bank.scale.set(bank, 0.12, bank);
    this.placeShore(bank);
    // Beside the tree and a little behind it, so a small tree is never hidden by you.
    this.human.position.set(Math.max(2.2, this.size.w * 0.12 + 2), 0.4, -0.6);
  }

  private placeShore(bank: number) {
    const r = rng(5);
    const mat = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const v = new THREE.Vector3();
    const sc = new THREE.Vector3();
    for (let i = 0; i < this.reeds.count; i++) {
      const a = Math.floor(i / 7) * 0.41 + r() * 0.14;
      const d = bank * shoreK(a) * (0.9 + r() * 0.12);
      v.set(Math.cos(a) * d, 0, Math.sin(a) * d);
      q.setFromEuler(e.set((r() - 0.5) * 0.4, 0, (r() - 0.5) * 0.4));
      this.reeds.setMatrixAt(i, mat.compose(v, q, sc.set(1, 0.3 + r() * 0.6, 1)));
    }
    for (let i = 0; i < this.stones.count; i++) {
      const a = r() * Math.PI * 2;
      const d = bank * shoreK(a) * (0.8 + r() * 0.2);
      const k = 0.1 + r() * r() * 0.35;
      v.set(Math.cos(a) * d, k * 0.15, Math.sin(a) * d);
      q.setFromEuler(e.set(r() * 3, r() * 3, r() * 3));
      this.stones.setMatrixAt(i, mat.compose(v, q, sc.set(k * 1.3, k * 0.6, k)));
    }
    this.reeds.instanceMatrix.needsUpdate = this.stones.instanceMatrix.needsUpdate = true;
  }

  /** A miniature proof: the species' real tree, fully grown, inked black on a bokashi chip. */
  proof(s: Species, chip: HTMLCanvasElement) {
    const W = chip.width;
    const H = chip.height;
    if (!this.proofRenderer) {
      this.proofRenderer = new THREE.WebGLRenderer({ canvas: document.createElement("canvas"), alpha: true, antialias: true, preserveDrawingBuffer: true });
      this.proofRenderer.setSize(W, H, false);
    }
    const g = this.grown(s, STAGES - 1);
    const scene = new THREE.Scene();
    const ink = new THREE.MeshBasicMaterial({ color: "#0d0f14" });
    const leafInk = new THREE.MeshBasicMaterial({ color: "#0d0f14", map: this.leafMat.get(s.id)!.map, alphaTest: 0.5, side: THREE.DoubleSide });
    scene.add(new THREE.Mesh(g.tree.branchesMesh.geometry, ink), new THREE.Mesh(g.tree.leavesMesh.geometry, leafInk));
    const box = new THREE.Box3().setFromObject(scene);
    const hgt = box.max.y - Math.min(0, box.min.y);
    const wid = box.max.x - box.min.x;
    const span = Math.max(hgt / 0.8, (wid / 0.88) * (H / W));
    const cam = new THREE.OrthographicCamera(-(span * W) / H / 2, (span * W) / H / 2, span * 0.86, -span * 0.14, 0.1, 1000);
    cam.position.set((box.max.x + box.min.x) / 2, 0, 100);
    this.proofRenderer.render(scene, cam);
    const c = chip.getContext("2d")!;
    const sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#0e1730");
    sky.addColorStop(0.72, "#2b4c7e");
    sky.addColorStop(1, "#6f8fb4");
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);
    c.fillStyle = PAPER;
    c.beginPath();
    c.arc(W * 0.16, H * 0.22, H * 0.08, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#13254a";
    c.fillRect(0, H * 0.86, W, H * 0.14);
    c.drawImage(this.proofRenderer.domElement, 0, 0, W, H);
    ink.dispose();
    leafInk.dispose();
  }

  // ---- Sky ----

  setSky(date: Date, lat: number, lon: number) {
    const facing = lat >= 0 ? 180 : 0;
    const dir = (alt: number, az: number) => {
      const a = alt * (Math.PI / 180);
      const z = (az - facing) * (Math.PI / 180);
      return new THREE.Vector3(Math.cos(a) * Math.sin(z), Math.sin(a), -Math.cos(a) * Math.cos(z)).multiplyScalar(SKY_R);
    };
    const pts: number[] = [];
    const size: number[] = [];
    const phase: number[] = [];
    for (const s of skyAt(date, lat, lon)) {
      if (s.alt < 0) continue;
      const v = dir(s.alt, s.az);
      pts.push(v.x, v.y, v.z);
      size.push(THREE.MathUtils.clamp(6.5 - s.mag * 1.5, 2.2, 8.5));
      phase.push(Math.random() * 6.3);
    }
    const r = rng(Math.floor(date.getTime() / 864e5));
    for (let i = 0; i < 700; i++) {
      const v = dir(Math.asin(r()) * (180 / Math.PI), r() * 360);
      pts.push(v.x, v.y, v.z);
      size.push(1 + r() * r() * 2);
      phase.push(r() * 6.3);
    }
    const g = this.stars.geometry;
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    g.setAttribute("size", new THREE.Float32BufferAttribute(size, 1));
    g.setAttribute("phase", new THREE.Float32BufferAttribute(phase, 1));

    const ph = moonPhase(date);
    const old = this.moon.material.map;
    this.moon.material.map = canvasTexture((c, n) => {
      const R = n * 0.22;
      const halo = c.createRadialGradient(n / 2, n / 2, R, n / 2, n / 2, n / 2);
      halo.addColorStop(0, `rgba(236,228,200,${0.05 + 0.12 * moonLit(ph)})`);
      halo.addColorStop(1, "rgba(236,228,200,0)");
      c.fillStyle = halo;
      c.fillRect(0, 0, n, n);
      c.translate(n / 2, n / 2);
      c.fillStyle = "#24365a";
      c.beginPath();
      c.arc(0, 0, R, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = PAPER;
      c.beginPath();
      c.arc(0, 0, R, -Math.PI / 2, Math.PI / 2, ph >= 0.5);
      c.fill();
      c.fillStyle = ph < 0.25 || ph > 0.75 ? "#24365a" : PAPER;
      c.beginPath();
      c.ellipse(0, 0, R * Math.abs(Math.cos(ph * 2 * Math.PI)), R, 0, 0, Math.PI * 2);
      c.fill();
    }, 512);
    this.moon.material.color.setScalar(1.2); // just bright enough to bloom
    old?.dispose();
    this.moon.scale.setScalar(470);
    return { moon: moonLit(ph) };
  }

  // ---- View ----

  /** Where the tree sits on screen: shift in fractions of the viewport, plus extra zoom-out. */
  setView(x: number, y: number, zoom = 1, human = true) {
    this.shift = { x, y, zoom };
    this.human.visible = human;
  }

  /** Render a still at a given size, centred, and return it as a canvas. */
  capture(w: number, h: number) {
    const keep = { ...this.shiftNow };
    const ratio = this.renderer.getPixelRatio();
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(1);
    this.composer.setSize(w, h);
    this.shiftNow = { x: 0, y: 0, zoom: 1.2 };
    this.place(w / h, this.clock.getElapsed());
    this.camera.setViewOffset(w, h, 0, 0.14 * h, w, h); // lift the tree above the colophon
    this.composer.render();
    const out = document.createElement("canvas");
    out.width = w;
    out.height = h;
    out.getContext("2d")!.drawImage(this.canvas, 0, 0);
    this.renderer.setPixelRatio(ratio);
    this.shiftNow = keep;
    this.resize();
    return out;
  }

  private bindControls() {
    let last: { x: number; y: number } | null = null;
    this.canvas.addEventListener("pointerdown", (e) => { last = { x: e.clientX, y: e.clientY }; this.canvas.setPointerCapture(e.pointerId); });
    this.canvas.addEventListener("pointermove", (e) => {
      if (!last) return;
      this.yaw -= (e.clientX - last.x) * 0.006;
      this.pitch = THREE.MathUtils.clamp(this.pitch + (e.clientY - last.y) * 0.004, -0.15, 0.9);
      last = { x: e.clientX, y: e.clientY };
    });
    const up = () => (last = null);
    this.canvas.addEventListener("pointerup", up);
    this.canvas.addEventListener("pointercancel", up);
    this.canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      this.zoom = THREE.MathUtils.clamp(this.zoom * Math.exp(e.deltaY * 0.001), 0.6, 2.2);
    }, { passive: false });
  }

  private resize() {
    const ratio = Math.min(devicePixelRatio, 2);
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(innerWidth, innerHeight, false);
    this.composer.setPixelRatio(ratio);
    this.composer.setSize(innerWidth, innerHeight);
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.updateProjectionMatrix();
  }

  private place(aspect: number, time: number) {
    const t = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    let dist = Math.max((this.frame * 0.62) / t, (this.wide * 0.6) / (t * aspect), 4.5) * this.zoom * this.shiftNow.zoom * (1 + Math.abs(this.shiftNow.x) * 1.1);
    // A slow swing around the tree shows it in the round, then returns toward the moon.
    const yaw = this.yaw + 0.55 * Math.sin(time * 0.08);
    // Low camera looking slightly up: the tree is the hero of the frame.
    let lift = Math.max(1, this.frame * 0.08) + this.pitch * dist;
    let look = this.frame * 0.47;
    // Opening shot: start high and far, looking up into the sky, then descend to the shore.
    const o = 1 - (1 - this.opening) ** 3;
    dist *= 1 + 2.2 * (1 - o);
    lift += (1 - o) * dist * 0.35;
    look += (1 - o) * dist * 0.55;
    this.camera.aspect = aspect;
    this.camera.position.set(Math.sin(yaw) * dist, lift, Math.cos(yaw) * dist);
    this.camera.lookAt(0, look, 0);
    this.camera.updateProjectionMatrix();
    // The moon keeps its real phase but holds its place in the composition: upper right of the tree.
    const side = (aspect < 1 ? 5 : 11 + 16 * this.shiftNow.x) * (Math.PI / 180);
    this.moonDir.set(-Math.sin(yaw - side), 0, -Math.cos(yaw - side)).multiplyScalar(Math.cos(0.27)).setY(Math.sin(0.27)).normalize();
    this.moon.position.copy(this.moonDir).multiplyScalar(SKY_R * 0.9);
    const fog = this.scene.fog as THREE.Fog;
    fog.near = dist * 1.5;
    fog.far = dist * 10 + 80;
    this.water.material.uniforms.scale.value = Math.max(0.35, dist * 0.035);
    // Focus on the tree; hills and far shore soften like a long lens.
    const bu = this.bokeh.uniforms as Record<string, { value: number }>;
    bu.focus.value = dist;
    bu.aperture.value = 0.000012 / Math.max(0.2, this.frame / 20);

    const reach = Math.max(8, this.size.w * 0.9 + 6, this.size.h * 0.8);
    const sc = this.moonLight.shadow.camera;
    sc.left = sc.bottom = -reach;
    sc.right = sc.top = reach;
    sc.near = 0.5;
    sc.far = reach * 6;
    sc.updateProjectionMatrix();
    this.moonLight.target.position.set(0, this.size.h * 0.3, 0);
    this.moonLight.position.copy(this.moonDir).setY(Math.max(this.moonDir.y, 0.5)).normalize().multiplyScalar(reach * 3).add(this.moonLight.target.position);
  }

  private tick() {
    this.clock.update();
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const time = this.clock.getElapsed();
    const ease = 1 - Math.exp(-dt * 2.5);
    const fast = 1 - Math.exp(-dt * 9);
    this.frame += (Math.max(this.shift.x || this.shift.y ? 5.5 : 8, this.size.h * 1.32) - this.frame) * fast;
    this.wide += (Math.max(2.4, this.size.w) - this.wide) * fast;
    for (const k of ["x", "y", "zoom"] as const) this.shiftNow[k] += (this.shift[k] - this.shiftNow[k]) * ease;
    if (this.openFrom >= 0) this.opening = Math.min(1, (time - this.openFrom) / 4.2);

    const w = innerWidth;
    const h = innerHeight;
    this.place(w / h, time);
    this.camera.setViewOffset(w, h, -this.shiftNow.x * w, this.shiftNow.y * h, w, h);
    (this.stars.material as THREE.ShaderMaterial).uniforms.time.value = time;
    this.water.material.uniforms.time.value = time;
    this.grade.uniforms.time.value = time;
    this.current?.tree.update(time);
    const flicker = 1 + 0.08 * Math.sin(time * 5.3) + 0.05 * Math.sin(time * 11.7);
    this.lamp.intensity = 6 * flicker;
    (this.lantern.material as THREE.MeshStandardMaterial).emissiveIntensity = 2.2 * flicker;
    this.composer.render();
  }
}
