import type { Metadata } from "next";
import { FehlerUeben } from "@/views/Fehlerheft";
export const metadata: Metadata = { title: "Fehler üben" };
export default function Page() { return <FehlerUeben />; }
