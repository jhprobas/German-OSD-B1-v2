import type { Metadata } from "next";
import { lessons, lessonWords } from "@/lib/content";
import { LessonView } from "@/views/Bibliothek";
import type { Level } from "@/lib/types";
export const dynamicParams = false;
export function generateStaticParams() { return (["A1", "A2", "B1"] as Level[]).flatMap((lv) => lessons[lv].map((_, i) => ({ lv, n: String(i + 1) }))); }
export async function generateMetadata({ params }: { params: Promise<{ lv: string; n: string }> }): Promise<Metadata> { const { lv, n } = await params; return { title: `${lv} · Lektion ${n}` }; }
export default async function Page({ params }: { params: Promise<{ lv: string; n: string }> }) {
  const { lv, n } = await params; const L = lv as Level;
  return <LessonView lv={L} n={Number(n)} total={lessons[L].length} words={lessonWords(L, Number(n))} />;
}
