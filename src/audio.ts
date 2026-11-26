// The night, synthesized: no files to load. Starts only after a user gesture, as browsers require.

let ctx: AudioContext | null = null;
let master: GainNode;
let wind: GainNode;
let muted = false;

function noiseBuffer(c: AudioContext, seconds = 4) {
  const b = c.createBuffer(1, c.sampleRate * seconds, c.sampleRate);
  const d = b.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; // brown-ish noise: soft, not hissy
    d[i] = last * 3.5;
  }
  return b;
}

function loopNoise(c: AudioContext, to: AudioNode) {
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  src.loop = true;
  src.connect(to);
  src.start();
}

/** Crickets: short high chirps in irregular trains. */
function crickets(c: AudioContext, to: AudioNode) {
  const out = c.createGain();
  out.gain.value = 0.045;
  out.connect(to);
  const chirp = () => {
    if (!ctx) return;
    const t = c.currentTime + 0.05;
    const pitch = 4200 + Math.random() * 900;
    const pan = c.createStereoPanner();
    pan.pan.value = Math.random() * 1.6 - 0.8;
    pan.connect(out);
    for (let i = 0; i < 3 + Math.floor(Math.random() * 3); i++) {
      const o = c.createOscillator();
      const g = c.createGain();
      o.frequency.value = pitch;
      g.gain.setValueAtTime(0, t + i * 0.06);
      g.gain.linearRampToValueAtTime(1, t + i * 0.06 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.06 + 0.04);
      o.connect(g).connect(pan);
      o.start(t + i * 0.06);
      o.stop(t + i * 0.06 + 0.05);
    }
    setTimeout(chirp, 350 + Math.random() * 1400);
  };
  chirp();
  setTimeout(chirp, 700);
}

/** Begin the ambience. Call from a click or key handler. */
export function startAudio() {
  if (ctx) return void ctx.resume();
  ctx = new AudioContext();
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  master.gain.linearRampToValueAtTime(muted ? 0 : 0.9, ctx.currentTime + 3);

  // Wind: low-passed noise whose filter drifts slowly.
  wind = ctx.createGain();
  wind.gain.value = 0.18;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 420;
  lp.Q.value = 0.6;
  const lfo = ctx.createOscillator();
  const depth = ctx.createGain();
  lfo.frequency.value = 0.07;
  depth.gain.value = 260;
  lfo.connect(depth).connect(lp.frequency);
  lfo.start();
  loopNoise(ctx, lp);
  lp.connect(wind).connect(master);

  // Water lapping at the shore: band-passed noise, gently pulsed.
  const water = ctx.createGain();
  water.gain.value = 0.05;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 900;
  bp.Q.value = 1.2;
  const lap = ctx.createOscillator();
  const lapDepth = ctx.createGain();
  lap.frequency.value = 0.23;
  lapDepth.gain.value = 0.04;
  lap.connect(lapDepth).connect(water.gain);
  lap.start();
  loopNoise(ctx, bp);
  bp.connect(water).connect(master);

  crickets(ctx, master);
}

/** Wind rises while the tree grows: 0 = calm, 1 = a strong gust. */
export function setWind(level: number) {
  if (!ctx) return;
  wind.gain.setTargetAtTime(0.18 + level * 0.35, ctx.currentTime, 0.4);
}

/** A soft wooden knock: buttons. */
export function knock() {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "triangle";
  o.frequency.setValueAtTime(520, t);
  o.frequency.exponentialRampToValueAtTime(240, t + 0.08);
  g.gain.setValueAtTime(0.25, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + 0.13);
}

/** The seal hitting paper: a low thump with a papery slap. */
export function stamp() {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(48, t + 0.18);
  g.gain.setValueAtTime(0.9, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + 0.32);
  const n = ctx.createBufferSource();
  n.buffer = noiseBuffer(ctx, 0.2);
  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 1800;
  const ng = ctx.createGain();
  ng.gain.setValueAtTime(0.35, t);
  ng.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
  n.connect(hp).connect(ng).connect(master);
  n.start(t);
}

export function setMuted(m: boolean) {
  muted = m;
  if (ctx) master.gain.setTargetAtTime(m ? 0 : 0.9, ctx.currentTime, 0.2);
}
export const isMuted = () => muted;
