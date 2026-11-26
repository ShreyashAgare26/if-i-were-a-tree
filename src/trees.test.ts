import { expect, test } from "vitest";
import { SPECIES, ageAtHeight, height, milestones, stats } from "./trees";

const oak = SPECIES.find((s) => s.id === "oak")!;

test("growth model", () => {
  expect(height(oak, 0)).toBe(0);
  expect(height(oak, oak.halfAge)).toBeCloseTo(oak.maxH / 2);
  expect(ageAtHeight(oak, height(oak, 26))).toBeCloseTo(26);
  expect(ageAtHeight(oak, oak.maxH)).toBe(Infinity);
});

test("stats", () => {
  expect(stats(oak, 30).fruit).toBe(0); // no acorns before 40
  expect(stats(oak, 60).fruit).toBeGreaterThan(0);
  expect(stats(oak, 500).treeYears).toBe(40);
  const cherry = SPECIES.find((s) => s.id === "cherry")!;
  expect(stats(cherry, 2).flowers).toBe(0); // too young to bloom
  expect(stats(cherry, 20).flowers).toBeGreaterThan(0);
});

test("milestones are in age order", () => {
  const ages = milestones(oak).map((m) => m.age);
  expect(ages).toEqual([...ages].sort((a, b) => a - b));
});
