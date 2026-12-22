/** Calendar day on the learner's own clock (YYYY-MM-DD). Not UTC: in Dhaka the UTC day only changes at 6 am. */
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const daysUntil = (iso: string) => {
  const t = new Date(iso + "T00:00:00").getTime(); const now = new Date(); now.setHours(0, 0, 0, 0);
  return Math.max(0, Math.round((t - now.getTime()) / 86_400_000));
};
const DAYS = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"], MON = ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sep.", "Okt.", "Nov.", "Dez."];
export const shortDate = (d = new Date()) => `${DAYS[d.getDay()]}, ${d.getDate()}. ${MON[d.getMonth()]}`;
export const greeting = (d = new Date()) => (d.getHours() < 11 ? "Guten Morgen" : d.getHours() < 18 ? "Guten Tag" : "Guten Abend");
