import type { Metadata } from "next";
import { lessons } from "@/lib/content";
import { TenWords } from "@/views/TenWords";
export const metadata: Metadata = { title: "10 Wörter für heute" };
// B1 first (the exam level), then A2 and A1 for anyone who has already seen every B1 word.
export default function Page() { return <TenWords pool={[...lessons.B1.flat(), ...lessons.A2.flat(), ...lessons.A1.flat()]} />; }
