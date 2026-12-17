import type { Metadata } from "next";
import { sprechen } from "@/lib/content";
import { SprechenProbe } from "@/views/Sprechen";
export const metadata: Metadata = { title: "Sprechen Generalprobe" };
export default function Page() { return <SprechenProbe data={{ ...sprechen, t1: sprechen.t1.slice(0, 1) }} />; }
