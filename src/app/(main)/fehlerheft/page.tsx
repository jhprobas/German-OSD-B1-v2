import type { Metadata } from "next";
import { Fehlerheft } from "@/views/Fehlerheft";
export const metadata: Metadata = { title: "Fehlerheft" };
export default function Page() { return <Fehlerheft />; }
