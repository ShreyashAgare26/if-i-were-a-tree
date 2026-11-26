import "./styles.css";
import { SPECIES, height, maturity, milestones, stats, type Species } from "./trees";
import { DefaultLoadingManager } from "three";
import { Stage, revealSeason } from "./scene";
import { knock, setMuted, isMuted, setWind, stamp, startAudio } from "./audio";
import { guessPlace } from "./sky";
import { MONTHS, parseBirth } from "./birth";
import { download, drawRings, makePoster, share } from "./share";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const stage = new Stage($<HTMLCanvasElement>("scene"));
if (import.meta.env.DEV) Object.assign(window, { stage });
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const narrow = () => innerWidth < 760;

type Screen = "intro" | "pick" | "grow" | "reveal";
let screen: Screen = "intro";
let born = new Date();
let age = 0;
let tree = SPECIES[0];
let shown = 0;
let run = 0;
let moon = 0;

const article = (n: number) => (String(n).startsWith("8") || n === 11 || n === 18 ? "an" : "a");
const approx = (n: number) => (n >= 1e6 ? `${Number((n / 1e6).toPrecision(2))} million` : Number(n.toPrecision(2)).toLocaleString());
const metres = (n: number) => (n < 10 ? n.toFixed(1) : Math.round(n).toLocaleString());
const dateText = (d: Date) => d.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });

function show(id: Screen) {
  screen = id;
  document.querySelectorAll(".screen").forEach((el) => el.classList.toggle("active", el.id === id));
  document.body.dataset.screen = id;
  $("lifeline").setAttribute("aria-hidden", String(id !== "reveal"));
  const reveal = id === "reveal";
  const pick = id === "pick";
  const x = reveal && !narrow() ? 0.17 : 0;
  const y = (reveal || pick) && narrow() ? 0.24 : pick ? 0.16 : 0;
  stage.setView(x, y, reveal && narrow() ? 1.2 : 1, id === "grow" || reveal);
  const sub = $("cartouche-sub");
  sub.hidden = true; // the headline already names the tree
  sub.textContent = reveal ? `${tree.name}, ${shown} years` : "";
}

function sky(date: Date) {
  const { lat, lon } = guessPlace(date);
  moon = stage.setSky(date, lat, lon).moon;
}

// ---- Intro ----
const dobD = $<HTMLInputElement>("dob-d");
const dobM = $<HTMLSelectElement>("dob-m");
const dobY = $<HTMLInputElement>("dob-y");
const fields = { d: dobD, m: dobM, y: dobY };
MONTHS.forEach((name, i) => dobM.add(new Option(name, String(i + 1))));
sky(new Date());

// Typing flows day → month → year without reaching for the mouse.
const digits = (el: HTMLInputElement) => (el.value = el.value.replace(/\D/g, ""));
dobD.addEventListener("input", () => {
  digits(dobD);
  if (dobD.value.length === 2 || Number(dobD.value) > 3) dobM.focus();
  preview();
});
dobM.addEventListener("change", () => { dobY.focus(); preview(); });
dobY.addEventListener("input", () => { digits(dobY); preview(); });
dobY.addEventListener("keydown", (e) => { if (e.key === "Backspace" && !dobY.value) dobM.focus(); });

function preview() {
  const out = $("dob-preview");
  for (const el of Object.values(fields)) el.closest(".slip")!.classList.remove("invalid");
  $("birth-error").textContent = "";
  const r = parseBirth(dobD.value, dobM.value, dobY.value);
  if (!("date" in r)) return void (out.textContent = "");
  const days = Math.floor((Date.now() - r.date.getTime()) / 864e5);
  const weekday = r.date.toLocaleDateString(undefined, { weekday: "long" });
  out.innerHTML = `A ${weekday}, <b>${days.toLocaleString()}</b> days ago.`;
}

$("birth-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const r = parseBirth(dobD.value, dobM.value, dobY.value);
  if (!("date" in r)) {
    $("birth-error").textContent = r.error;
    $("dob-preview").textContent = "";
    fields[r.field].closest(".slip")!.classList.add("invalid");
    fields[r.field].focus();
    return;
  }
  const [y, m, d] = [r.date.getFullYear(), r.date.getMonth() + 1, r.date.getDate()];
  const years = (Date.now() - r.date.getTime()) / (365.2425 * 864e5);
  born = new Date(y, m - 1, d, 22); // the sky at 10 pm on the day you were born
  age = years;
  const months = Math.floor((years % 1) * 12);
  $("alive").textContent = `${Math.floor(years)} years${months ? `, ${months} month${months === 1 ? "" : "s"}` : ""}`;
  sky(born);
  show("pick");
  ($("species").firstElementChild as HTMLElement | null)?.focus({ preventScroll: true });
});

// ---- Pick ----
const list = $("species");
const chips: [Species, HTMLCanvasElement][] = [];
/** Pull each proof in turn, one per frame, so the page never stalls. */
function pullProofs() {
  const next = chips.shift();
  if (!next) return;
  stage.proof(next[0], next[1]);
  next[1].classList.add("printed");
  setTimeout(pullProofs, 30);
}
for (const s of SPECIES) {
  const b = document.createElement("button");
  b.className = "proof";
  const chip = document.createElement("canvas");
  chip.width = 240;
  chip.height = 120;
  chip.setAttribute("aria-hidden", "true");
  b.append(chip);
  chips.push([s, chip]);
  b.insertAdjacentHTML("beforeend", `<strong>${s.name}</strong><span>${s.maxH} m · lives ${s.life.toLocaleString()} yrs</span>`);
  b.addEventListener("click", () => grow(s));
  list.append(b);
}

// ---- Grow ----
function toast(html: string) {
  const el = document.createElement("p");
  el.className = "toast";
  el.innerHTML = html;
  $("toasts").replaceChildren(el);
}

function grow(s: Species) {
  tree = s;
  stage.setSpecies(s);
  stage.setGrowth(0, 0, 0.4);
  $("toasts").replaceChildren();
  show("grow");
  const id = ++run;
  requestAnimationFrame(() => {
    stage.prepare(s);
    if (id === run) timelapse(s, id);
  });
}

function timelapse(s: Species, id: number) {
  const duration = reduced ? 1.5 : 6.5 + Math.min(age, 60) * 0.08;
  const marks = milestones(s).filter((m) => m.age <= age);
  drawLifeline(s, age, age);
  let next = 0;
  const t0 = performance.now();
  const frame = (now: number) => {
    if (id !== run) return;
    const t = Math.min(1, (now - t0) / 1000 / duration);
    const e = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
    const a = age * e;
    const season = t < 0.86 ? ((now - t0) / 2600) % 1 : revealSeason(s);
    stage.setGrowth(maturity(s, a), height(s, a), season);
    setWind(Math.sin(Math.PI * t));
    $("age-now").textContent = String(Math.floor(a));
    $("year-now").textContent = String(born.getFullYear() + Math.floor(a));
    $("height-now").textContent = `${metres(height(s, a))} m tall`;
    lifelineAt(a);
    while (next < marks.length && marks[next].age <= a) {
      const m = marks[next++];
      toast(`<b>At ${Math.max(1, Math.round(m.age))}:</b> ${m.text}`);
      document.querySelector(`.ll-mark[data-i="${next - 1}"]`)?.classList.add("hit");
    }
    if (t < 1) requestAnimationFrame(frame);
    else reveal();
  };
  requestAnimationFrame(frame);
}
$("skip").addEventListener("click", () => { run++; setWind(0); reveal(); });

// ---- Lifeline: your years as a timeline along the foot of the print ----
let llSpan = 1;
function drawLifeline(s: Species, today: number, span: number) {
  llSpan = span;
  const y0 = born.getFullYear();
  const step = [5, 10, 20, 50, 100, 250, 500].find((n) => span / n <= 9) ?? 1000;
  const out: string[] = [];
  const at = (a: number) => `${(Math.min(a, span) / span) * 100}%`;
  out.push(`<span class="ll-year first" style="left:0">${y0}</span>`);
  for (let a = step - (y0 % step); a < span - step * 0.4; a += step) out.push(`<span class="ll-year" style="left:${at(a)}">${y0 + a}</span>`);
  milestones(s).forEach((m, i) => {
    if (m.age <= span) out.push(`<span class="ll-mark" data-i="${i}" style="left:${at(m.age)}" title="At ${Math.max(1, Math.round(m.age))}: ${m.text}"></span>`);
  });
  if (span > today + 0.5) out.push(`<span class="ll-today" style="left:${at(today)}">today</span>`);
  $("ll-marks").innerHTML = out.join("");
}
function lifelineAt(a: number) {
  $("lifeline").style.setProperty("--p", String(Math.min(1, a / llSpan)));
  document.querySelectorAll<HTMLElement>(".ll-mark").forEach((el) => el.classList.toggle("hit", parseFloat(el.style.left) / 100 <= a / llSpan + 1e-6));
}

// ---- Reveal ----
const slider = $<HTMLInputElement>("ff");

function reveal() {
  shown = Math.floor(age);
  const span = Math.max(shown + 1, Math.min(tree.life, Math.max(100, age * 3)));
  slider.max = String(span);
  slider.value = String(shown);
  drawLifeline(tree, age, span);
  lifelineAt(shown);
  $("seal-y").textContent = String(born.getFullYear());
  $("seal-md").textContent = `${born.getMonth() + 1}·${born.getDate()}`;
  $("seal").setAttribute("aria-label", `Seal: born ${dateText(born)}. The sky shown is over your time zone at 10 pm that night, moon ${Math.round(moon * 100)}% full. All figures are rough estimates.`);
  $("sky-line").innerHTML = `The sky over your time zone, 10 pm, ${dateText(born)}<br>Moon ${Math.round(moon * 100)}% full · the lantern-bearer is you, 1.7 m<br>All figures are rough estimates`;
  fill();
  setWind(0);
  setTimeout(stamp, reduced ? 0 : 1150);
  // Restart the wipe and the stamp every time a print is pulled.
  const el = $("reveal");
  el.classList.remove("active");
  void el.offsetWidth;
  show("reveal");
}

function fill() {
  const s = tree;
  const now = shown === Math.floor(age);
  const st = stats(s, shown);
  stage.setGrowth(maturity(s, shown), st.height, revealSeason(s));
  const name = s.name.toLowerCase();
  $("headline").innerHTML = now
    ? `You're ${article(shown)} <span class="nb">${shown}-year-old</span> ${name}.`
    : `At ${shown}, you'd stand <span class="nb">${metres(st.height)} m</span> tall.`;
  const ty = st.treeYears;
  const treeAge = ty < 1 ? `${Math.max(1, Math.round(ty * 12))} months` : ty > 80 ? "ancient" : `${Math.round(ty)}`;
  const storeys = Math.round(st.height / 3);
  const cars = Math.floor((Math.PI * (st.width / 2) ** 2) / 12);
  const pct = st.lifePct < 1 ? st.lifePct.toFixed(1) : String(Math.round(st.lifePct));
  const yrs = ty > 80 ? `<b>Ancient</b> in ${name} years` : `<b>${treeAge}</b> in ${name} years (${pct}% of its life)`;
  const crop = s.fruit && st.fruit >= 1
    ? `<b>~${approx(st.fruit)}</b> ${s.fruit.name}${s.flowers && st.flowers >= 1 ? ` from ~${approx(st.flowers)} ${s.flowers.name}` : ""}`
    : s.flowers && st.flowers >= 1
      ? `<b>~${approx(st.flowers)}</b> ${s.flowers.name} opened`
      : `<b>${metres(st.width)} m</b> of shade${cars >= 1 ? `, room for ${cars} parked car${cars === 1 ? "" : "s"}` : ""}`;
  const co2 = st.co2 >= 1000 ? `~${(st.co2 / 1000).toFixed(1)} t` : `~${approx(Math.max(st.co2, 1))} kg`;
  $("stats").innerHTML = `<b>${metres(st.height)} m</b> tall, ${st.height < 1.7 ? "still shorter than you" : storeys >= 2 ? `about ${storeys} storeys` : "just taller than you"}. ${yrs}. ${crop}, and <b>${co2}</b> of CO₂ pulled from the air.`;
  $("fact").textContent = s.fact;
  $("ff-out").textContent = now ? "" : `${born.getFullYear() + shown}, age ${shown}`;
  lifelineAt(shown);
  const sub = $("cartouche-sub");
  if (screen === "reveal") sub.textContent = `${s.name}, ${shown} years`;
}

slider.addEventListener("input", () => { shown = Number(slider.value); fill(); });
$("again").addEventListener("click", () => show("pick"));
$("restart").addEventListener("click", () => { show("intro"); dobD.focus({ preventScroll: true }); });

function captionLines() {
  const st = stats(tree, shown);
  const bits = [`${metres(st.height)} m tall`];
  if (tree.fruit && st.fruit >= 1) bits.push(`~${approx(st.fruit)} ${tree.fruit.name}`);
  else if (tree.flowers && st.flowers >= 1) bits.push(`~${approx(st.flowers)} ${tree.flowers.name}`);
  bits.push(`~${approx(st.co2 >= 1000 ? st.co2 / 1000 : st.co2)} ${st.co2 >= 1000 ? "t" : "kg"} of CO₂`);
  return {
    head: `I'd be ${article(shown)} ${shown}-year-old ${tree.name.toLowerCase()}.`,
    sub: bits.join(" · "),
    foot: `Under the sky of the night I was born, ${dateText(born)}. Figures are rough estimates.`,
  };
}

async function poster() {
  const { head, sub, foot } = captionLines();
  return makePoster(stage.capture(1008, 1278), {
    head, sub, foot,
    title: tree.name,
    years: `${shown} years`,
    seal: [String(born.getFullYear()), `${born.getMonth() + 1}·${born.getDate()}`],
  });
}

async function busy(btn: HTMLButtonElement, work: () => Promise<void>) {
  const label = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Pulling the print…";
  try { await work(); } finally { btn.disabled = false; btn.textContent = label; }
}
$<HTMLButtonElement>("save").addEventListener("click", (e) => busy(e.currentTarget as HTMLButtonElement, async () => download(await poster(), `my-tree-${tree.id}.png`)));
$<HTMLButtonElement>("share").addEventListener("click", (e) => busy(e.currentTarget as HTMLButtonElement, async () => share(await poster(), `my-tree-${tree.id}.png`, `${captionLines().head} What tree would you be?`)));

const dialog = $<HTMLDialogElement>("rings-dialog");
const ringCanvas = $<HTMLCanvasElement>("rings");
$("rings-open").addEventListener("click", async () => {
  await document.fonts.ready;
  drawRings(ringCanvas, tree, shown, born);
  dialog.showModal();
});
$("rings-save").addEventListener("click", () => ringCanvas.toBlob((b) => b && download(b, `my-rings-${tree.id}.png`)));
$("rings-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });

addEventListener("resize", () => show(screen));
show("intro");

// ---- Sound ----
const soundBtn = $<HTMLButtonElement>("sound");
soundBtn.addEventListener("click", () => {
  startAudio();
  setMuted(!isMuted());
  soundBtn.setAttribute("aria-pressed", String(!isMuted()));
  soundBtn.setAttribute("aria-label", isMuted() ? "Sound off" : "Sound on");
});
$("birth-form").addEventListener("submit", () => startAudio());
document.addEventListener("click", (e) => {
  if ((e.target as HTMLElement).closest(".seal-btn, .slip-btn, .proof, .text-btn")) knock();
});

// ---- Loading, then the opening shot ----
let loaded = false;
DefaultLoadingManager.onProgress = (_url, done, total) => {
  $("loader-bar").style.transform = `scaleX(${done / total})`;
};
DefaultLoadingManager.onLoad = () => (loaded = true);
const started = performance.now();
const ready = Promise.all([
  document.fonts.ready,
  new Promise<void>((ok) => {
    const wait = () => (loaded || performance.now() - started > 6000 ? ok() : setTimeout(wait, 100));
    wait();
  }),
  new Promise((ok) => setTimeout(ok, reduced ? 0 : 1400)),
]);
const lines = ["Mixing the inks", "Cutting the blocks", "Pulling the print"];
let li = 0;
const cycle = setInterval(() => ($("loader-text").textContent = lines[++li % lines.length]), 900);
ready.then(() => {
  clearInterval(cycle);
  $("loader-bar").style.transform = "scaleX(1)";
  setTimeout(() => {
    document.body.classList.remove("loading");
    stage.begin();
    setTimeout(pullProofs, 1500);
  }, reduced ? 0 : 350);
});
