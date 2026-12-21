import type { Metadata } from "next";
import { Erinnerung } from "@/views/Erinnerung";
export const metadata: Metadata = { title: "Tägliche Erinnerung" };
export default function Page() { return <Erinnerung />; }
