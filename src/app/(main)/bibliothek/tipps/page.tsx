import type { Metadata } from "next";
import { Tipps } from "@/views/Tipps";
export const metadata: Metadata = { title: "Tipps & Tricks" };
export default function Page() { return <Tipps />; }
