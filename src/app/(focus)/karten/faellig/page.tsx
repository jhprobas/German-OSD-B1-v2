import type { Metadata } from "next";
import { Flashcards } from "@/views/Flashcards";
export const metadata: Metadata = { title: "Fällige Wörter" };
export default function Page() { return <Flashcards title="Fällige Wörter" back="/" words={null} />; }
