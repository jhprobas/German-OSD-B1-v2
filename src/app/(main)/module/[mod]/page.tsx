import type { Metadata } from "next";
import { setSummaries, sprechen } from "@/lib/content";
import { Modul, type Mod } from "@/views/Modul";
export const dynamicParams = false;
const NAMES: Record<Mod, string> = { lesen: "Lesen", hoeren: "Hören", schreiben: "Schreiben", sprechen: "Sprechen" };
export function generateStaticParams() { return (Object.keys(NAMES) as Mod[]).map((mod) => ({ mod })); }
export async function generateMetadata({ params }: { params: Promise<{ mod: string }> }): Promise<Metadata> { return { title: NAMES[(await params).mod as Mod] }; }
export default async function Page({ params }: { params: Promise<{ mod: string }> }) {
  const mod = (await params).mod as Mod;
  const sp = { t1: sprechen.t1.map((x) => x.title), t2: [...sprechen.t2.topics.map((x) => x.t), ...sprechen.t2.more] };
  return <Modul mod={mod} sets={setSummaries()} sp={sp} />;
}
