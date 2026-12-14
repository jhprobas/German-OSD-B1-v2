import type { Metadata } from "next";
import { sets, getSet, getHoeren } from "@/lib/content";
import { HoerenPractice } from "@/views/HoerenPractice";
export const dynamicParams = false;
export function generateStaticParams() {
  return sets.flatMap((s) => [1, 2, 3, 4].map((t) => ({ set: String(s.id), teil: String(t) })));
}
export async function generateMetadata({ params }: { params: Promise<{ set: string; teil: string }> }): Promise<Metadata> {
  const { set, teil } = await params;
  return { title: `Hören Teil ${teil} · Satz ${set}` };
}
export default async function Page({ params }: { params: Promise<{ set: string; teil: string }> }) {
  const { set, teil } = await params;
  const s = getSet(Number(set));
  return <HoerenPractice setId={s.id} setName={s.name} part={getHoeren(s.id, Number(teil))} />;
}
