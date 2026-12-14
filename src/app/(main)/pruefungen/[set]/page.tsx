import type { Metadata } from "next";
import { setSummaries } from "@/lib/content";
import { SetDetail } from "@/views/Pruefungen";
export const dynamicParams = false;
export function generateStaticParams() { return setSummaries().map((s) => ({ set: String(s.id) })); }
export async function generateMetadata({ params }: { params: Promise<{ set: string }> }): Promise<Metadata> { const { set } = await params; return { title: `Satz ${set}` }; }
export default async function Page({ params }: { params: Promise<{ set: string }> }) {
  const { set } = await params; const all = setSummaries();
  return <SetDetail set={all[Number(set) - 1]} />;
}
