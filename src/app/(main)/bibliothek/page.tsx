import type { Metadata } from "next";
import { lessons } from "@/lib/content";
import { Bibliothek } from "@/views/Bibliothek";
export const metadata: Metadata = { title: "Bibliothek" };
export default function Page() { return <Bibliothek lessons={lessons} />; }
