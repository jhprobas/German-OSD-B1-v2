import type { Metadata } from "next";
import { sprechen } from "@/lib/content";
import { SprechenPlan } from "@/views/Sprechen";
export const dynamicParams = false;
export const metadata: Metadata = { title: "Sprechen Teil 1" };
export function generateStaticParams() { return sprechen.t1.map((_, i) => ({ n: String(i + 1) })); }
export default async function Page({ params }: { params: Promise<{ n: string }> }) {
  const n = Number((await params).n);
  return <SprechenPlan n={n} data={{ ...sprechen, t2: { ...sprechen.t2, more: [] }, t3: [] }} nextHref={`/ueben/sprechen/1/${n < sprechen.t1.length ? n + 1 : 2}/`} />;
}
