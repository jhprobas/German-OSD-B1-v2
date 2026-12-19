import type { Metadata } from "next";
import { Einstufung } from "@/views/Einstufung";
export const metadata: Metadata = { title: "Einstufung" };
export default function Page() { return <Einstufung />; }
