export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

type Parsed = { date: Date } | { error: string; field: "d" | "m" | "y" };

/** Day / month / year as typed, checked into a real past date. */
export function parseBirth(d: string, m: string, y: string, now = new Date()): Parsed {
  if (!d) return { error: "Add the day you were born.", field: "d" };
  if (!m) return { error: "Pick the month you were born.", field: "m" };
  if (!/^\d{4}$/.test(y)) return { error: "Add the year as four digits, like 1999.", field: "y" };
  const day = Number(d);
  const month = Number(m);
  const year = Number(y);
  const date = new Date(year, month - 1, day);
  if (day < 1 || day > 31) return { error: "The day should be between 1 and 31.", field: "d" };
  if (date.getMonth() !== month - 1) return { error: `There's no ${day} ${MONTHS[month - 1]} ${year}.`, field: "d" };
  if (date > now) return { error: "That day hasn't happened yet.", field: "y" };
  if (now.getFullYear() - year > 125) return { error: "That's older than anyone alive. Check the year.", field: "y" };
  return { date };
}
