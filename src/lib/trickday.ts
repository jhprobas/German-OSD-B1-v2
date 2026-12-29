import { TIPPS, type Tipp, type TQ } from "@/lib/tipps";

/** One question from the tips per calendar day: a different lesson every day, and its next question on the next round. */
export function trickOfDay(day: string): { tip: Tipp; q: TQ } {
  const [y, m, d] = day.split("-").map(Number), n = Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
  const tip = TIPPS[n % TIPPS.length], q = tip.quiz[Math.floor(n / TIPPS.length) % tip.quiz.length];
  // Turn the options so the right one is not always first. Richtig/Falsch and der/die/das keep their order.
  const r = ["der", "Richtig"].includes(q.options[0]) ? 0 : n % q.options.length;
  return { tip, q: { ...q, options: [...q.options.slice(r), ...q.options.slice(0, r)] } };
}
