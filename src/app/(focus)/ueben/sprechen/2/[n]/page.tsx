import type { Metadata } from "next";
import { sprechen } from "@/lib/content";
import { SprechenPresent } from "@/views/Sprechen";
export const dynamicParams = false;
export const metadata: Metadata = { title: "Sprechen Teil 2" };
const total = sprechen.t2.topics.length + sprechen.t2.more.length;
export function generateStaticParams() { return Array.from({ length: total }, (_, i) => ({ n: String(i + 1) })); }
export default async function Page({ params }: { params: Promise<{ n: string }> }) {
  const n = Number((await params).n);
  return <SprechenPresent n={n} data={{ ...sprechen, t1: [], t3: [] }} nextHref={`/ueben/sprechen/2/${n < total ? n + 1 : 2}/`} />;
}
