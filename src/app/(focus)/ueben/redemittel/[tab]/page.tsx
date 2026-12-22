import type { Metadata } from "next";
import { REDEMITTEL } from "@/lib/phrases";
import { PhraseQuiz } from "@/views/Phrases";
export const metadata: Metadata = { title: "Redemittel-Quiz" };
export const dynamicParams = false;
export function generateStaticParams() { return REDEMITTEL.map((t) => ({ tab: t.id })); }
export default async function Page({ params }: { params: Promise<{ tab: string }> }) { return <PhraseQuiz kind="R" id={(await params).tab} />; }
