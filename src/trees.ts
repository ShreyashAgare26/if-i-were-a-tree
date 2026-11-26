export type Crown = "round" | "column" | "spread" | "cone" | "palm" | "gnarled" | "baobab";

export interface Species {
  id: string;
  name: string;
  maxH: number; // typical mature height, metres
  halfAge: number; // years to reach half of maxH
  life: number; // typical lifespan, years
  width: number; // canopy width as a multiple of height
  crown: Crown;
  deciduous: boolean;
  leaf: string;
  bark: string;
  autumn?: string;
  bloom?: string;
  fruit?: { name: string; from: number; perYear: number }; // perYear at full size
  flowers?: { name: string; from: number; perYear: number };
  fact: string;
}

// Rough figures for a typical tree of each kind. Real trees vary a lot with soil and climate.
export const SPECIES: Species[] = [
  { id: "banyan", name: "Banyan", maxH: 25, halfAge: 15, life: 500, width: 2.2, crown: "spread", deciduous: false, leaf: "#3d7a3a", bark: "#6b5a4a",
    fact: "The Great Banyan in Kolkata is over 250 years old. Its canopy covers about 1.9 hectares: it looks like a forest, but it is one tree." },
  { id: "peepal", name: "Peepal", maxH: 30, halfAge: 20, life: 1500, width: 0.9, crown: "round", deciduous: false, leaf: "#4f8f3e", bark: "#7a6a58",
    fact: "Sri Maha Bodhi, a peepal in Sri Lanka, was planted in 288 BCE and is still alive." },
  { id: "neem", name: "Neem", maxH: 20, halfAge: 10, life: 200, width: 0.8, crown: "round", deciduous: false, leaf: "#5b9b42", bark: "#5e4a3a",
    fact: "For centuries, people in India brushed their teeth with neem twigs." },
  { id: "mango", name: "Mango tree", maxH: 30, halfAge: 15, life: 300, width: 0.9, crown: "round", deciduous: false, leaf: "#2e6b37", bark: "#5a4434",
    fruit: { name: "mangoes", from: 5, perYear: 800 }, flowers: { name: "flowers", from: 4, perYear: 300000 },
    fact: "Some mango trees keep fruiting for more than 100 years." },
  { id: "coconut", name: "Coconut palm", maxH: 25, halfAge: 10, life: 80, width: 0.35, crown: "palm", deciduous: false, leaf: "#5c9a3c", bark: "#8a745c",
    fruit: { name: "coconuts", from: 6, perYear: 75 },
    fact: "A coconut can float across an ocean and still sprout on the beach where it lands." },
  { id: "teak", name: "Teak", maxH: 35, halfAge: 20, life: 150, width: 0.5, crown: "column", deciduous: true, leaf: "#5c8a34", autumn: "#b8872e", bark: "#6e5a46",
    fact: "Teak is so oily that water barely gets in. Shipbuilders used it for centuries." },
  { id: "cherry", name: "Cherry blossom", maxH: 8, halfAge: 10, life: 50, width: 1.1, crown: "round", deciduous: true, leaf: "#4f8a3a", autumn: "#c0442c", bloom: "#f7c6d9", bark: "#5a3a32",
    flowers: { name: "blossoms", from: 3, perYear: 50000 },
    fact: "In Japan, the cherry blossom forecast is national news." },
  { id: "apple", name: "Apple tree", maxH: 8, halfAge: 6, life: 80, width: 1, crown: "round", deciduous: true, leaf: "#4e8f3a", autumn: "#c49a2a", bloom: "#fbecef", bark: "#6a5040",
    fruit: { name: "apples", from: 4, perYear: 500 }, flowers: { name: "blossoms", from: 3, perYear: 10000 },
    fact: "Every Granny Smith apple comes from one tree that sprouted in Australia in 1868." },
  { id: "olive", name: "Olive tree", maxH: 12, halfAge: 30, life: 2000, width: 1, crown: "gnarled", deciduous: false, leaf: "#7f9463", bark: "#8a7d6c",
    fruit: { name: "olives", from: 5, perYear: 4000 }, flowers: { name: "flowers", from: 4, perYear: 400000 },
    fact: "Some olive trees around the Mediterranean are about 2,000 years old and still give olives." },
  { id: "oak", name: "Oak", maxH: 35, halfAge: 40, life: 1000, width: 1, crown: "round", deciduous: true, leaf: "#4a7a35", autumn: "#b5651d", bark: "#5c5146",
    fruit: { name: "acorns", from: 40, perYear: 2000 },
    fact: "Oaks usually don't make their first acorns until they're about 40." },
  { id: "ginkgo", name: "Ginkgo", maxH: 30, halfAge: 40, life: 1000, width: 0.6, crown: "column", deciduous: true, leaf: "#6aa84f", autumn: "#f2c230", bark: "#6b6157",
    fact: "Ginkgo trees close to the blast survived the Hiroshima atomic bomb. Some are still alive." },
  { id: "baobab", name: "Baobab", maxH: 25, halfAge: 60, life: 2000, width: 0.9, crown: "baobab", deciduous: true, leaf: "#6f9a45", autumn: "#a89040", bark: "#9a8a7a",
    fact: "A baobab's trunk can store more than 100,000 litres of water." },
  { id: "sequoia", name: "Giant sequoia", maxH: 85, halfAge: 100, life: 3000, width: 0.35, crown: "cone", deciduous: false, leaf: "#3b6e3c", bark: "#8a4a30",
    fact: "General Sherman, a giant sequoia, is the largest tree on Earth by volume. It's about 2,200 years old." },
  { id: "redwood", name: "Coast redwood", maxH: 115, halfAge: 80, life: 2000, width: 0.3, crown: "cone", deciduous: false, leaf: "#335f36", bark: "#7e3f2a",
    fact: "Hyperion, the tallest known tree, is about 116 m tall. That's taller than the Statue of Liberty, pedestal included." },
  { id: "bristlecone", name: "Bristlecone pine", maxH: 15, halfAge: 300, life: 5000, width: 0.6, crown: "gnarled", deciduous: false, leaf: "#4d6b45", bark: "#9b8a72",
    fact: "Methuselah, a bristlecone pine in California, is about 4,800 years old. It sprouted before the pyramids were built." },
];

/** Share of full size reached at `age`: 0 at birth, 0.5 at halfAge, approaching 1. */
export const maturity = (s: Species, age: number) => 1 - 2 ** (-Math.max(0, age) / s.halfAge);
export const height = (s: Species, age: number) => s.maxH * maturity(s, age);
export const ageAtHeight = (s: Species, h: number) => (h >= s.maxH ? Infinity : -s.halfAge * Math.log2(1 - h / s.maxH));

export function stats(s: Species, age: number) {
  let fruit = 0;
  let flowers = 0;
  let co2 = 0;
  for (let y = 0; y < Math.floor(age); y++) {
    const m = maturity(s, y + 0.5);
    co2 += 25 * m; // ponytail: ~25 kg CO2 a year for a full-size tree, scaled by size. Real range is roughly 10-50.
    if (s.fruit && y >= s.fruit.from) fruit += s.fruit.perYear * m;
    if (s.flowers && y >= s.flowers.from) flowers += s.flowers.perYear * m;
  }
  const h = height(s, age);
  return { height: h, width: h * s.width, lifePct: (age / s.life) * 100, treeYears: (age / s.life) * 80, co2, fruit, flowers };
}

const MARKS: [number, string][] = [
  [1.7, "taller than you"],
  [5.5, "taller than a giraffe"],
  [10, "taller than a 3-storey house"],
  [25, "taller than a blue whale is long"],
  [46, "taller than the Statue of Liberty (without its pedestal)"],
  [73, "taller than the Taj Mahal"],
  [100, "taller than a football pitch is long"],
];

export function milestones(s: Species) {
  const out = MARKS.map(([h, text]) => ({ age: ageAtHeight(s, h), text })).filter((m) => Number.isFinite(m.age));
  if (s.fruit) out.push({ age: s.fruit.from, text: `first ${s.fruit.name}` });
  return out.sort((a, b) => a.age - b.age);
}
