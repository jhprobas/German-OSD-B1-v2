import type { Metadata } from "next";
import { Wendungen } from "@/views/Phrases";
export const metadata: Metadata = { title: "Wendungen" };
export default function Page() { return <Wendungen />; }
