"use client";
import { useStore } from "@/lib/store";

/** Small English line under German text. Follows "Englisch unter Texten" in Profil (on by default). */
export function En({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const on = useStore((s) => s.settings.showEn);
  if (!on) return null;
  return <span lang="en" className={`mt-0.5 block font-sans text-[13px] leading-snug font-normal text-mute ${className}`}>{children}</span>;
}
/** Button label with an optional second English line. */
export function Bi({ de, en }: { de: string; en: string }) {
  const on = useStore((s) => s.settings.showEn);
  return <span className="flex flex-col items-center leading-tight">{de}{on && <span lang="en" className="text-xs font-normal opacity-80">{en}</span>}</span>;
}
