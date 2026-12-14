"use client";
// Every German word is tappable: double-tap on a phone, triple-click on a computer (as in 1.x).
// The tooltip shows the base form, up to 3 meanings, and reads the word aloud.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { loadLookup, look } from "@/lib/lookup";
import { speak } from "@/lib/speech";
import { useStore } from "@/lib/store";
import { Icon } from "./Icon";

type Tip = { word: string; x: number; y: number; below: boolean; entry: ReturnType<typeof look> } | null;
const Ctx = createContext<(el: HTMLElement) => void>(() => {});

export function WordTipProvider({ children }: { children: React.ReactNode }) {
  const [tip, setTip] = useState<Tip>(null);
  const settings = useStore((s) => s.settings);
  const ref = useRef<HTMLDivElement>(null);
  const show = useCallback((el: HTMLElement) => {
    const word = (el.textContent || "").replace(/^[^\p{L}]+|[^\p{L}-]+$/gu, "");
    if (!word) return;
    document.querySelectorAll(".w.hit").forEach((x) => x.classList.remove("hit")); el.classList.add("hit");
    loadLookup().then(() => {
      const r = el.getBoundingClientRect(); const below = r.top < 190;
      setTip({ word, x: r.left + r.width / 2, y: below ? r.bottom + 10 : r.top - 10, below, entry: look(word) });
    });
  }, []);
  useEffect(() => {
    if (!tip) return;
    const close = (e: Event) => { if (ref.current && !ref.current.contains(e.target as Node)) { setTip(null); document.querySelectorAll(".w.hit").forEach((x) => x.classList.remove("hit")); } };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setTip(null); };
    const t = setTimeout(() => { document.addEventListener("pointerdown", close); window.addEventListener("scroll", close, { passive: true, capture: true }); document.addEventListener("keydown", esc); }, 0);
    return () => { clearTimeout(t); document.removeEventListener("pointerdown", close); window.removeEventListener("scroll", close, { capture: true }); document.removeEventListener("keydown", esc); };
  }, [tip]);
  const e = tip?.entry;
  return (
    <Ctx.Provider value={show}>
      {children}
      {tip && (
        <div ref={ref} role="dialog" aria-label={`Bedeutung von ${tip.word}`}
          className="fixed z-[100] w-[min(300px,calc(100vw-16px))] rounded-[14px] bg-ink p-3.5 text-[14px] leading-snug text-paper shadow-[0_10px_28px_rgba(0,0,0,.25)]"
          style={{ left: Math.max(8, Math.min(tip.x - 150, (typeof window !== "undefined" ? window.innerWidth : 400) - 308)), top: tip.y, transform: tip.below ? undefined : "translateY(-100%)" }}>
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <div className="font-serif text-[23px] leading-tight font-semibold break-words">{tip.word}</div>
              {e && <div className="text-xs opacity-70">{(e[1] ? e[1] + " " : "") + e[0]} · {e[3]}</div>}
            </div>
            <button aria-label="Anhören" onClick={() => speak(e ? (e[1] ? e[1] + " " : "") + e[0] : tip.word, settings)} className="flex size-10 flex-none items-center justify-center rounded-full bg-mark text-[#0d0d0d]"><Icon name="speaker" size={18} /></button>
          </div>
          <ol className="mt-2 space-y-0.5">
            {(e ? e[2] : ["Noch nicht im Wörterbuch"]).slice(0, 3).map((m, i) => <li key={i}><b className="mr-1.5 opacity-60">{i + 1}</b>{m}</li>)}
          </ol>
        </div>
      )}
    </Ctx.Provider>
  );
}

/** Renders German text with each word as a tappable span. */
export function De({ text, className, as: Tag = "span" }: { text: string; className?: string; as?: "span" | "p" | "div" | "h2" | "h3" }) {
  const show = useContext(Ctx);
  const last = useRef<{ t: number; el: EventTarget | null }>({ t: 0, el: null });
  const onClick = (ev: React.MouseEvent) => {
    const el = (ev.target as HTMLElement).closest(".w") as HTMLElement | null; if (!el) return;
    if (ev.detail >= 3) { window.getSelection()?.removeAllRanges(); show(el); }
  };
  const onPointerUp = (ev: React.PointerEvent) => {
    if (ev.pointerType !== "touch") return;
    const el = (ev.target as HTMLElement).closest(".w") as HTMLElement | null; if (!el) return;
    const now = Date.now();
    if (now - last.current.t < 380 && last.current.el === el) { ev.preventDefault(); show(el); last.current = { t: 0, el: null }; }
    else last.current = { t: now, el };
  };
  const parts = text.split(/(\p{L}[\p{L}\-]*)/u);
  return (
    <Tag className={className} onClick={onClick} onPointerUp={onPointerUp} style={{ touchAction: "manipulation" }}>
      {parts.map((p, i) => (i % 2 ? <span key={i} className="w">{p}</span> : p))}
    </Tag>
  );
}
