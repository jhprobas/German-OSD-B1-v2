import type { Metadata } from "next";
import { TIPPS } from "@/lib/tipps";
import { TippLektion } from "@/views/Tipps";
export const dynamicParams = false;
export function generateStaticParams() { return TIPPS.map((t) => ({ tipp: t.id })); }
type P = { params: Promise<{ tipp: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { tipp } = await params; return { title: TIPPS.find((t) => t.id === tipp)?.title }; }
export default async function Page({ params }: P) { return <TippLektion id={(await params).tipp} />; }
