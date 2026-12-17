import type { Metadata } from "next";
import { SCHREIBEN_STRATEGIES } from "@/lib/strategies";
import { StrategyCard } from "@/views/Strategy";
export const metadata: Metadata = { title: "Strategie Schreiben" };
export function generateStaticParams() { return SCHREIBEN_STRATEGIES.map((s) => ({ teil: String(s.teil) })); }
export const dynamicParams = false;
export default async function Page({ params }: { params: Promise<{ teil: string }> }) {
  const { teil } = await params;
  return <StrategyCard teil={Number(teil)} mod="schreiben" />;
}
