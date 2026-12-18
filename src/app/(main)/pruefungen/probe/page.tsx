import type { Metadata } from "next";
import { Probepruefung } from "@/views/Probepruefung";
export const metadata: Metadata = { title: "Generalprobe" };
export default function Page() { return <Probepruefung />; }
