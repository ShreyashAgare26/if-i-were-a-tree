import { expect, test } from "vitest";
import { parseBirth } from "./birth";

const now = new Date(2026, 10, 26);

test("valid birthday", () => {
  const r = parseBirth("3", "12", "1999", now);
  expect("date" in r && r.date.toDateString()).toBe(new Date(1999, 11, 3).toDateString());
});

test("rejects bad input with the field to fix", () => {
  expect(parseBirth("", "12", "1999", now)).toMatchObject({ field: "d" });
  expect(parseBirth("31", "2", "1999", now)).toMatchObject({ field: "d", error: "There's no 31 February 1999." });
  expect(parseBirth("29", "2", "2000", now)).toHaveProperty("date"); // leap year
  expect(parseBirth("3", "12", "99", now)).toMatchObject({ field: "y" });
  expect(parseBirth("1", "1", "2030", now)).toMatchObject({ field: "y" });
  expect(parseBirth("1", "1", "1850", now)).toMatchObject({ field: "y" });
});
