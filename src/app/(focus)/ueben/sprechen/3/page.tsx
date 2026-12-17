import type { Metadata } from "next";
import { sprechen } from "@/lib/content";
import { SprechenReact } from "@/views/Sprechen";
export const metadata: Metadata = { title: "Sprechen Teil 3" };
export default function Page() { return <SprechenReact data={{ ...sprechen, t1: [], t2: { ...sprechen.t2, more: [] } }} />; }
