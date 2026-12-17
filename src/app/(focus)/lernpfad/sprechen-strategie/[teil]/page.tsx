import type { Metadata } from "next";
import { SPRECHEN_STRATEGIES } from "@/lib/strategies";
import { StrategyCard } from "@/views/Strategy";
export const metadata: Metadata = { title: "Strategie Sprechen" };
export function generateStaticParams() { return SPRECHEN_STRATEGIES.map((s) => ({ teil: String(s.teil) })); }
export const dynamicParams = false;
export default async function Page({ params }: { params: Promise<{ teil: string }> }) {
  const { teil } = await params;
  return <StrategyCard teil={Number(teil)} mod="sprechen" />;
}
