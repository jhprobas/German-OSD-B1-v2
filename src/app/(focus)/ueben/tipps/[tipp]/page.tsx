import type { Metadata } from "next";
import { TIPPS } from "@/lib/tipps";
import { TippQuiz } from "@/views/Tipps";
export const metadata: Metadata = { title: "Tipp-Quiz" };
export const dynamicParams = false;
export function generateStaticParams() { return TIPPS.map((t) => ({ tipp: t.id })); }
export default async function Page({ params }: { params: Promise<{ tipp: string }> }) { return <TippQuiz id={(await params).tipp} />; }
