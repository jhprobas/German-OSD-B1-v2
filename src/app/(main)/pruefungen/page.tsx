import type { Metadata } from "next";
import { setSummaries } from "@/lib/content";
import { Pruefungen } from "@/views/Pruefungen";
export const metadata: Metadata = { title: "Prüfungen" };
export default function Page() { return <Pruefungen sets={setSummaries()} />; }
