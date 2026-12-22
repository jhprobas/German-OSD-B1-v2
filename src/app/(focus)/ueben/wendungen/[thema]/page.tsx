import type { Metadata } from "next";
import { WENDUNGEN } from "@/lib/phrases";
import { PhraseQuiz } from "@/views/Phrases";
export const metadata: Metadata = { title: "Wendungen-Quiz" };
export const dynamicParams = false;
export function generateStaticParams() { return WENDUNGEN.map((t) => ({ thema: t.id })); }
export default async function Page({ params }: { params: Promise<{ thema: string }> }) { return <PhraseQuiz kind="W" id={(await params).thema} />; }
