import type { Metadata } from "next";
import { Lernpfad } from "@/views/Lernpfad";
import { setSummaries } from "@/lib/content";
export const metadata: Metadata = { title: "Lernpfad" };
export default function Page() { return <Lernpfad sets={setSummaries()} />; }
