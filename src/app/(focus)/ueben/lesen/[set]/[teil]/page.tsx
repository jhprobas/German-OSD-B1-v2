import type { Metadata } from "next";
import { sets, getSet } from "@/lib/content";
import { LesenPractice } from "@/views/LesenPractice";
export const dynamicParams = false;
export function generateStaticParams() {
  return sets.flatMap((s) => s.lesen.map((p) => ({ set: String(s.id), teil: String(p.n) })));
}
export async function generateMetadata({ params }: { params: Promise<{ set: string; teil: string }> }): Promise<Metadata> {
  const { set, teil } = await params;
  return { title: `Lesen Teil ${teil} · Satz ${set}` };
}
export default async function Page({ params }: { params: Promise<{ set: string; teil: string }> }) {
  const { set, teil } = await params;
  const s = getSet(Number(set));
  return <LesenPractice setId={s.id} setName={s.name} part={s.lesen[Number(teil) - 1]} />;
}
