import conv from "@/content/conv.json";
const table = conv as Record<string, number>;
/** ÖSD points (0–100) from correct answers out of 30. */
export const points30 = (correct: number) => table[String(Math.max(0, Math.min(30, Math.round(correct))))] ?? Math.round((correct / 30) * 100);
export const PASS = 60;
