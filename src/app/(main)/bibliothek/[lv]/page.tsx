import type { Metadata } from "next";
import { lessons, lessonPreview } from "@/lib/content";
import { LevelView } from "@/views/Bibliothek";
import type { Level } from "@/lib/types";
export const dynamicParams = false;
export function generateStaticParams() { return ["A1", "A2", "B1"].map((lv) => ({ lv })); }
export async function generateMetadata({ params }: { params: Promise<{ lv: string }> }): Promise<Metadata> { const { lv } = await params; return { title: `Wortschatz ${lv}` }; }
export default async function Page({ params }: { params: Promise<{ lv: string }> }) {
  const { lv } = await params; const L = lv as Level;
  return <LevelView lv={L} lessons={lessons[L]} preview={lessonPreview(L)} />;
}
