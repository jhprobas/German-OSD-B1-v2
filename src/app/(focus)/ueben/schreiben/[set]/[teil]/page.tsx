import type { Metadata } from "next";
import { sets, getSet, getSchreiben } from "@/lib/content";
import { SchreibenPractice } from "@/views/SchreibenPractice";
export const dynamicParams = false;
export function generateStaticParams() {
  return sets.flatMap((s) => [1, 2, 3].map((t) => ({ set: String(s.id), teil: String(t) })));
}
export async function generateMetadata({ params }: { params: Promise<{ set: string; teil: string }> }): Promise<Metadata> {
  const { set, teil } = await params;
  return { title: `Schreiben Teil ${teil} · Satz ${set}` };
}
export default async function Page({ params }: { params: Promise<{ set: string; teil: string }> }) {
  const { set, teil } = await params;
  const s = getSet(Number(set)), t = Number(teil);
  return <SchreibenPractice setId={s.id} setName={s.name} task={getSchreiben(s.id, t)} nextHref={t < 3 ? `/ueben/schreiben/${s.id}/${t + 1}/` : `/pruefungen/${s.id}/`} />;
}
