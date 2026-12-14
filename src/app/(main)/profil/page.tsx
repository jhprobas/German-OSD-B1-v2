import type { Metadata } from "next";
import { Profil } from "@/views/Profil";
export const metadata: Metadata = { title: "Profil" };
export default function Page() { return <Profil />; }
