export type RangeKey = "7days" | "30days" | "90days" | "1year";

export function getRange(key: RangeKey) {
  const end = new Date();
  const start = new Date();

  if (key === "7days") start.setDate(end.getDate() - 6);
  else if (key === "30days") start.setDate(end.getDate() - 29);
  else if (key === "90days") start.setDate(end.getDate() - 89);
  else if (key === "1year") start.setFullYear(end.getFullYear() - 1);

  const toISO = (d: Date) => d.toISOString().slice(0, 10);
  return { start: toISO(start), end: toISO(end) };
}
