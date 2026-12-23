"use client";
// Highlighter for Lesen and Hören (as in 1.x): switch it on, then tap a word or swipe across several.
// Tapping never picks an answer or opens the word box while it is on. Swiping up and down still scrolls.
// Marks are stored per task and zone (data-zone) as word numbers, on this device.
import { useEffect, useLayoutEffect, useState, type RefObject } from "react";
import { useStore } from "@/lib/store";
import { Icon } from "./Icon";
import { En } from "./En";

const wordsOf = (zone: Element) => Array.from(zone.querySelectorAll<HTMLElement>(".w"));
const paint = (zone: Element, set: Set<number>) => wordsOf(zone).forEach((w, i, all) => {
  const on = set.has(i);
  w.classList.toggle("hl", on);
  w.classList.toggle("hl-j", on && set.has(i + 1) && all[i + 1]?.parentElement === w.parentElement);
});

export function useMarker(key: string, ref: RefObject<HTMLDivElement | null>) {
  const marks = useStore((s) => s.hl[key]); const setMarks = useStore((s) => s.setMarks);
  const [on, setOn] = useState(false);
  // Runs after every render, because React swaps the words when the question changes.
  useLayoutEffect(() => { ref.current?.querySelectorAll("[data-zone]").forEach((z) => paint(z, new Set(marks?.[z.getAttribute("data-zone")!] ?? []))); });
  useEffect(() => {
    const root = ref.current; if (!root || !on) return;
    let d: { zone: Element; from: number; to: number; erase: boolean; base: Set<number>; id: number } | null = null, eat = false;
    const hit = (t: EventTarget | null) => { const w = t instanceof Element ? t.closest<HTMLElement>(".w") : null, z = w?.closest("[data-zone]"); return w && z && root.contains(z) ? { z, i: wordsOf(z).indexOf(w) } : null; };
    const now = () => { const s = new Set(d!.base); for (let i = Math.min(d!.from, d!.to); i <= Math.max(d!.from, d!.to); i++) if (d!.erase) s.delete(i); else s.add(i); return s; };
    const saved = (z: Element) => new Set(useStore.getState().hl[key]?.[z.getAttribute("data-zone")!] ?? []);
    const down = (e: PointerEvent) => {
      eat = false; if (e.button !== 0 || !e.isPrimary) return;
      const h = hit(e.target); if (!h) return;
      const base = saved(h.z); d = { zone: h.z, from: h.i, to: h.i, erase: base.has(h.i), base, id: e.pointerId }; eat = true;
      if (e.pointerType === "mouse") e.preventDefault(); // no text selection
      e.stopPropagation(); paint(h.z, now());
    };
    const move = (e: PointerEvent) => { if (!d || e.pointerId !== d.id) return; const h = hit(document.elementFromPoint(e.clientX, e.clientY)); if (h && h.z === d.zone && h.i !== d.to) { d.to = h.i; paint(d.zone, now()); } };
    const up = (e: PointerEvent) => { if (!d || e.pointerId !== d.id) return; const s = now(), z = d.zone.getAttribute("data-zone")!; d = null; e.stopPropagation(); setMarks(key, z, [...s].sort((a, b) => a - b)); };
    const cancel = () => { if (d) { paint(d.zone, d.base); d = null; } }; // the page scrolled instead
    const click = (e: MouseEvent) => { if (eat || hit(e.target)) { e.preventDefault(); e.stopPropagation(); eat = false; } };
    root.addEventListener("pointerdown", down, true); root.addEventListener("click", click, true);
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up, true); window.addEventListener("pointercancel", cancel);
    return () => { root.removeEventListener("pointerdown", down, true); root.removeEventListener("click", click, true); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up, true); window.removeEventListener("pointercancel", cancel); };
  }, [on, key, setMarks, ref]);
  const any = Object.values(marks ?? {}).some((x) => x.length);
  return {
    className: on ? "marking" : "",
    button: (
      <button type="button" aria-pressed={on} aria-label="Markieren" onClick={() => setOn(!on)} className={`flex h-11 min-w-11 flex-none items-center justify-center gap-2 rounded-full border text-sm font-semibold md:px-4 ${on ? "border-ink bg-mark text-ink" : "border-line hover:bg-fog"}`}>
        <Icon name="pen" size={18} /><span className="hidden md:inline">Markieren</span>
      </button>
    ),
    bar: on && (
      <div className="sticky top-[60px] z-[15] flex flex-none items-center gap-1 border-b border-line bg-mark py-1 pr-2 pl-4 text-ink md:pl-6" role="status">
        <p className="min-w-0 flex-1 text-[14px] leading-tight">Tippe auf Wörter oder wische darüber.<En className="!text-ink-2">Tap words or swipe across them.</En></p>
        {any && <button type="button" onClick={() => setMarks(key)} className="min-h-11 px-2.5 text-sm font-semibold underline underline-offset-4">Alles löschen</button>}
        <button type="button" onClick={() => setOn(false)} className="min-h-11 px-2.5 text-sm font-semibold underline underline-offset-4">Fertig</button>
      </div>
    ),
  };
}
