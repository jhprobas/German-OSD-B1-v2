import type { Metadata } from "next";
import { KonjugationView } from "@/views/Konjugation";
export const metadata: Metadata = { title: "Konjugation" };
export default function Page() { return <KonjugationView />; }
