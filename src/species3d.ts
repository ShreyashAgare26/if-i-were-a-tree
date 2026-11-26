import { TreePreset } from "@dgreenheck/ez-tree";
import type { Species } from "./trees";

// EZ-Tree option objects are plain JSON; this is the part we touch.
type Opts = {
  seed: number;
  type: string;
  bark: { type: string; tint: number; textureScale: { x: number; y: number } };
  branch: {
    levels: number;
    angle: Record<number, number>;
    children: Record<number, number>;
    force: { direction: { x: number; y: number; z: number }; strength: number };
    gnarliness: Record<number, number>;
    length: Record<number, number>;
    radius: Record<number, number>;
    start: Record<number, number>;
    taper: Record<number, number>;
  };
  leaves: { type: string; count: number; size: number; sizeVariance: number; tint: number; angle: number; start: number; alphaTest: number };
};

type Recipe = { base: keyof typeof TreePreset; seed: number; tweak: (o: Opts) => void };

// One recipe per species: a botanical preset bent toward that tree's real habit.
const RECIPES: Record<string, Recipe> = {
  banyan: { base: "Oak Large", seed: 4021, tweak: (o) => {
    // Thick short trunk, limbs held out level like an umbrella; aerial roots are added by the scene.
    o.branch.length[0] = 22; o.branch.radius[0] = 2.8; o.branch.taper[0] = 0.6; o.branch.gnarliness[0] = 0.04;
    o.branch.children[0] = 8; o.branch.start[1] = 0.5; o.branch.angle[1] = 62; o.branch.length[1] = 24; o.branch.gnarliness[1] = 0.05;
    o.branch.children[1] = 5; o.branch.angle[2] = 42; o.branch.length[2] = 11; o.branch.force.strength = 0.012;
    o.leaves.type = "oak"; o.leaves.tint = 0x9bc48a; o.leaves.count = 14; o.leaves.size = 2.4;
  } },
  peepal: { base: "Aspen Large", seed: 812, tweak: (o) => {
    o.branch.angle[1] = 58; o.branch.children[0] = 10; o.branch.length[1] *= 1.35; o.branch.radius[0] *= 1.6;
    o.bark.type = "oak"; o.bark.tint = 0xc2b8a8; o.leaves.tint = 0xa6cf8e; o.leaves.size = 2.6; o.leaves.count = Math.round(o.leaves.count * 1.5);
  } },
  neem: { base: "Ash Medium", seed: 77, tweak: (o) => {
    o.branch.angle[1] = 52; o.leaves.count = Math.round(o.leaves.count * 1.3); o.leaves.tint = 0xb4d68f;
  } },
  mango: { base: "Oak Medium", seed: 5150, tweak: (o) => {
    o.branch.angle[1] = 48; o.branch.children[0] = 7; o.branch.force.strength = 0.01;
    o.leaves.type = "ash"; o.leaves.tint = 0x7fae6c; o.leaves.count = 22; o.leaves.size = 2.8;
  } },
  coconut: { base: "Ash Medium", seed: 31, tweak: (o) => {
    o.branch.levels = 1; o.branch.length[0] = 46; o.branch.radius[0] = 0.9; o.branch.taper[0] = 0.85; o.branch.gnarliness[0] = 0.06;
    o.branch.children[0] = 16; o.branch.start[1] = 0.96; o.branch.angle[1] = 78; o.branch.length[1] = 22; o.branch.radius[1] = 0.08;
    o.branch.gnarliness[1] = 0.12; o.branch.force.strength = -0.012; (o.branch as unknown as { sections: Record<number, number> }).sections[1] = 12;
    o.bark.type = "pine"; o.bark.tint = 0xd8c3a5;
    o.leaves.type = "ash"; o.leaves.count = 30; o.leaves.size = 1.9; o.leaves.start = 0.08; o.leaves.angle = 85; o.leaves.tint = 0xb8d98a;
  } },
  teak: { base: "Ash Large", seed: 909, tweak: (o) => {
    o.branch.angle[1] = 40; o.leaves.size = 3.4; o.leaves.tint = 0xa8c47c;
  } },
  cherry: { base: "Oak Medium", seed: 1701, tweak: (o) => {
    o.branch.angle[1] = 62; o.branch.children[0] = 6; o.branch.gnarliness[1] = 0.15; o.bark.tint = 0xb08a7a;
    o.leaves.type = "aspen"; o.leaves.count = 24; o.leaves.size = 2.2; o.leaves.tint = 0xa9cf8d;
  } },
  apple: { base: "Oak Small", seed: 2024, tweak: (o) => {
    o.branch.angle[1] = 66; o.leaves.type = "aspen"; o.leaves.count = 20; o.leaves.tint = 0xa3cd85;
  } },
  olive: { base: "Oak Small", seed: 333, tweak: (o) => {
    o.branch.gnarliness[0] = 0.28; o.branch.gnarliness[1] = 0.3; o.branch.radius[0] = 2.2; o.bark.tint = 0xcfc3b0;
    o.leaves.type = "ash"; o.leaves.tint = 0xc4cfaa; o.leaves.size = 1.7; o.leaves.count = 26;
  } },
  oak: { base: "Oak Large", seed: 1066, tweak: () => {} },
  ginkgo: { base: "Aspen Medium", seed: 1945, tweak: (o) => {
    o.branch.angle[1] = 34; o.branch.children[0] += 3; o.branch.radius[0] *= 1.4;
    o.bark.type = "oak"; o.bark.tint = 0xb8ad9c; o.leaves.tint = 0xb9d98c; o.leaves.count = Math.round(o.leaves.count * 1.5);
  } },
  baobab: { base: "Ash Medium", seed: 616, tweak: (o) => {
    o.branch.levels = 2; o.branch.length[0] = 15; o.branch.radius[0] = 5.2; o.branch.taper[0] = 0.5; o.branch.gnarliness[0] = 0.04;
    o.branch.children[0] = 7; o.branch.start[1] = 0.86; o.branch.angle[1] = 52; o.branch.length[1] = 10; o.branch.radius[1] = 0.45;
    o.branch.children[1] = 4; o.branch.length[2] = 5; o.bark.tint = 0xe0d2c4;
    o.leaves.count = 6; o.leaves.size = 1.8; o.leaves.tint = 0xb5cf88;
  } },
  sequoia: { base: "Pine Large", seed: 2200, tweak: (o) => {
    o.bark.tint = 0xe2a07c; o.branch.radius[0] *= 1.4;
  } },
  redwood: { base: "Pine Large", seed: 116, tweak: (o) => {
    o.bark.tint = 0xd9886a; o.branch.length[0] *= 1.25; o.branch.radius[0] *= 1.3; o.leaves.tint = 0xcfe0c0;
  } },
  bristlecone: { base: "Pine Small", seed: 4800, tweak: (o) => {
    o.branch.gnarliness[0] = 0.3; o.branch.gnarliness[1] = 0.35; o.bark.tint = 0xe6d8c2; o.leaves.count = Math.round(o.leaves.count * 0.7);
  } },
};

/** Growth is shown in stages; between stages the tree only scales. */
export const STAGES = 9;
export const stageOf = (form: number) => Math.min(STAGES - 1, Math.round(form * (STAGES - 1)));

/** EZ-Tree options for a species at a growth stage (0 = sapling, STAGES-1 = full form). */
export function optionsFor(s: Species, stage: number): Opts {
  const r = RECIPES[s.id];
  const o = structuredClone(TreePreset[r.base]) as unknown as Opts;
  r.tweak(o);
  o.seed = r.seed;
  const f = stage / (STAGES - 1);
  const full = o.branch.levels;
  o.branch.levels = Math.min(full, f < 0.15 ? 1 : f < 0.4 ? 2 : full);
  if (s.crown === "palm") o.branch.levels = 0; // trunk only: the scene adds real fronds
  for (let l = 1; l <= 3; l++) {
    if (o.branch.length[l] !== undefined) o.branch.length[l] *= 0.45 + 0.55 * f;
    if (o.branch.children[l - 1] !== undefined && l > 1) o.branch.children[l - 1] = Math.max(1, Math.round(o.branch.children[l - 1] * (0.4 + 0.6 * f)));
  }
  o.branch.radius[0] *= 0.55 + 0.45 * f;
  // Fuller crowns than the presets: these trees are seen whole, at night, and must read as masses.
  const dense = s.crown === "palm" || s.crown === "cone" ? 1.2 : 1.9;
  o.leaves.count = Math.max(3, Math.round(o.leaves.count * dense * (0.55 + 0.45 * f)));
  if (s.crown !== "palm" && s.crown !== "cone") o.leaves.size *= 1.25;
  if (s.crown === "palm") o.leaves.count = 0;
  return o;
}
