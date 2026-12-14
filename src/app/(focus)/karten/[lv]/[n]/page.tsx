import type { Metadata } from "next";
import { lessons, lessonWords } from "@/lib/content";
import { Flashcards } from "@/views/Flashcards";
import type { Level } from "@/lib/types";
export const metadata: Metadata = { title: "Karteikarten" };
export const dynamicParams = false;
export function generateStaticParams() { return (["A1", "A2", "B1"] as Level[]).flatMap((lv) => lessons[lv].map((_, i) => ({ lv, n: String(i + 1) }))); }
export default async function Page({ params }: { params: Promise<{ lv: string; n: string }> }) {
  const { lv, n } = await params; const L = lv as Level;
  const ws = lessonWords(L, Number(n)).map((w) => ({ key: w.key, base: w.base, art: w.art, level: w.level, means: w.means, sent: w.sents[0] || null }));
  return <Flashcards title={`${L} · Lektion ${n}`} back={`/bibliothek/${L}/${n}/`} words={ws} />;
}
