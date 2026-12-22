import type { Metadata } from "next";
import { WENDUNGEN } from "@/lib/phrases";
import { WendungenThema } from "@/views/Phrases";
export const dynamicParams = false;
export function generateStaticParams() { return WENDUNGEN.map((t) => ({ thema: t.id })); }
type P = { params: Promise<{ thema: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { thema } = await params; return { title: `Wendungen · ${WENDUNGEN.find((t) => t.id === thema)?.de}` }; }
export default async function Page({ params }: P) { return <WendungenThema id={(await params).thema} />; }
