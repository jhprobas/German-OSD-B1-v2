import type { Metadata } from "next";
import { CATS, type KCat } from "@/lib/konj";
import { ZQUIZ, type ZKind } from "@/lib/zeiten";
import { KonjugationQuiz } from "@/views/Konjugation";
export const metadata: Metadata = { title: "Konjugation üben" };
export function generateStaticParams() { return [...CATS, ...ZQUIZ].map((c) => ({ cat: c.id })); }
export const dynamicParams = false;
export default async function Page({ params }: { params: Promise<{ cat: string }> }) {
  const { cat } = await params;
  return <KonjugationQuiz cat={cat as KCat | "alle" | ZKind} />;
}
