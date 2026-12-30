import type { Metadata } from "next";
import { VerbQuiz } from "@/views/Verben";
export const metadata: Metadata = { title: "Perfekt-Quiz" };
export default function Page() { return <VerbQuiz />; }
