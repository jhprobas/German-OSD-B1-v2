"use client";
// Every German word is tappable: double-tap on a phone, triple-click on a computer (as in 1.x).
// The tooltip shows the base form, up to 3 meanings, and reads the word aloud.
import { WordPicture } from "./WordPicture";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { loadLookup, look, loadExtra, type Extra } from "@/lib/lookup";
import { speak } from "@/lib/speech";
import { useStore } from "@/lib/store";
import { Icon } from "./Icon";

type Tip = { word: string; x: number; top: number; bottom: number; entry: ReturnType<typeof look> } | null;
const Ctx = createContext<(el: HTMLElement) => void>(() => {});

export function WordTipProvider({ children }: { children: React.ReactNode }) {
  const [tip, setTip] = useState<Tip>(null);
  const [extra, setExtra] = useState<{ key: string; x: Extra | null } | null>(null);
  const settings = useStore((s) => s.settings);
  const ref = useRef<HTMLDivElement>(null);
  const showAt = useCallback((raw: string, r: DOMRect) => {
    const word = raw.replace(/^[^\p{L}]+|[^\p{L}-]+$/gu, "");
    if (!word) return;
    loadLookup().then(() => {
      const entry = look(word);
      setTip({ word, x: r.left + r.width / 2, top: r.top, bottom: r.bottom, entry });
      const key = entry?.[4];
      if (key) loadExtra(key).then((x) => setExtra({ key, x })); else setExtra(null);
    });
  }, []);
  const show = useCallback((el: HTMLElement) => {
    document.querySelectorAll(".w.hit").forEach((x) => x.classList.remove("hit")); el.classList.add("hit");
    showAt(el.textContent || "", el.getBoundingClientRect());
  }, [showAt]);
  // Any other German word on the page (headings, buttons' neighbours, hints): find the word under the pointer.
  useEffect(() => {
    const SKIP = "a, button, input, textarea, select, label, [lang=en], [role=dialog], .w, [contenteditable]";
    const wordAt = (x: number, y: number): { w: string; r: DOMRect } | null => {
      type CP = { offsetNode: Node; offset: number };
      const d = document as Document & { caretPositionFromPoint?: (x: number, y: number) => CP | null; caretRangeFromPoint?: (x: number, y: number) => Range | null };
      let node: Node | null = null, off = 0;
      const cp = d.caretPositionFromPoint?.(x, y);
      if (cp) { node = cp.offsetNode; off = cp.offset; } else { const cr = d.caretRangeFromPoint?.(x, y); if (cr) { node = cr.startContainer; off = cr.startOffset; } }
      if (!node || node.nodeType !== 3) return null;
      const t = node.nodeValue || ""; let a = off, b = off;
      while (a > 0 && /[\p{L}-]/u.test(t[a - 1])) a--;
      while (b < t.length && /[\p{L}-]/u.test(t[b])) b++;
      if (b - a < 2) return null;
      const rg = document.createRange(); rg.setStart(node, a); rg.setEnd(node, b);
      return { w: t.slice(a, b), r: rg.getBoundingClientRect() };
    };
    const ok = (el: EventTarget | null) => el instanceof Element && !el.closest(SKIP) && !!el.closest("main, [data-words]") && (el.closest("[lang]")?.getAttribute("lang") ?? "de").startsWith("de");
    const onClick = (e: MouseEvent) => { if (e.detail < 3 || !ok(e.target)) return; const h = wordAt(e.clientX, e.clientY); if (!h) return; window.getSelection()?.removeAllRanges(); showAt(h.w, h.r); };
    let last = { t: 0, x: 0, y: 0 };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "touch" || !ok(e.target)) return;
      const now = Date.now(), near = Math.abs(e.clientX - last.x) < 24 && Math.abs(e.clientY - last.y) < 24;
      if (now - last.t < 380 && near) { const h = wordAt(e.clientX, e.clientY); if (h) { e.preventDefault(); window.getSelection()?.removeAllRanges(); showAt(h.w, h.r); } last = { t: 0, x: 0, y: 0 }; }
      else last = { t: now, x: e.clientX, y: e.clientY };
    };
    document.addEventListener("click", onClick); document.addEventListener("pointerup", onUp);
    return () => { document.removeEventListener("click", onClick); document.removeEventListener("pointerup", onUp); };
  }, [showAt]);
  useEffect(() => {
    if (!tip) return;
    const close = (e: Event) => { if (ref.current && !ref.current.contains(e.target as Node)) { setTip(null); document.querySelectorAll(".w.hit").forEach((x) => x.classList.remove("hit")); } };
    const closeScroll = (e: Event) => { if (ref.current && e.target instanceof Node && ref.current.contains(e.target)) return; setTip(null); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setTip(null); };
    const t = setTimeout(() => { document.addEventListener("pointerdown", close); window.addEventListener("scroll", closeScroll, { passive: true, capture: true }); document.addEventListener("keydown", esc); }, 0);
    return () => { clearTimeout(t); document.removeEventListener("pointerdown", close); window.removeEventListener("scroll", closeScroll, { capture: true }); document.removeEventListener("keydown", esc); };
  }, [tip]);
  // Place the tip where it fits: below the word, else above, else on the side with more room (then it scrolls).
  const [pos, setPos] = useState<{ top: number; maxH: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!tip || !el) { setPos(null); return; }
    const place = () => {
      const vh = window.innerHeight, gap = 10, edge = 8;
      const cap = Math.min(vh * 0.7, 480);
      const h = Math.min(el.scrollHeight, cap);
      const below = vh - tip.bottom - gap - edge, above = tip.top - gap - edge;
      if (h <= below) setPos({ top: tip.bottom + gap, maxH: cap });
      else if (h <= above) setPos({ top: tip.top - gap - h, maxH: cap });
      else if (below >= above) setPos({ top: tip.bottom + gap, maxH: Math.max(120, below) });
      else { const m = Math.max(120, above); setPos({ top: Math.max(edge, tip.top - gap - m), maxH: m }); }
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [tip, extra]);
  const e = tip?.entry;
  const x = extra && e?.[4] === extra.key ? extra.x : null;
  return (
    <Ctx.Provider value={show}>
      {children}
      {tip && (
        <div ref={ref} role="dialog" aria-label={`Bedeutung von ${tip.word}`}
          className="fixed z-[100] w-[min(320px,calc(100vw-16px))] overflow-y-auto overscroll-contain rounded-[14px] bg-ink p-3.5 text-[14px] leading-snug text-paper shadow-[0_10px_28px_rgba(0,0,0,.25)]"
          style={{ left: Math.max(8, Math.min(tip.x - 160, (typeof window !== "undefined" ? window.innerWidth : 400) - 328)), top: pos?.top ?? tip.bottom + 10, maxHeight: pos?.maxH, visibility: pos ? "visible" : "hidden" }}>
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
          <WordPicture word={e?.[4]} className="mt-3" />
          {x && x[1].length > 0 && (
            <div className="mt-3 border-t border-white/20 pt-2.5">
              <div className="text-xs font-semibold opacity-70">Synonyme</div>
              <ul className="mt-1 flex flex-wrap gap-1.5">{x[1].map(([de, en]) => <li key={de} className="rounded-full bg-white/10 px-2.5 py-1 text-[13px]"><span lang="de">{de}</span>{settings.showEn && <span lang="en" className="opacity-70"> · {en}</span>}</li>)}</ul>
            </div>
          )}
          {x && x[0].length > 0 && (
            <div className="mt-3 border-t border-white/20 pt-2.5">
              <div className="text-xs font-semibold opacity-70">Beispiele</div>
              <ol className="mt-1 space-y-2">{x[0].map(([de, en], i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="min-w-0 flex-1"><span lang="de" className="block">{de}</span>{settings.showEn && <span lang="en" className="block text-[13px] opacity-70">{en}</span>}</span>
                  <button aria-label={`Beispiel ${i + 1} anhören`} onClick={() => speak(de, settings)} className="flex size-11 flex-none items-center justify-center rounded-full bg-white/10"><Icon name="speaker" size={16} /></button>
                </li>))}</ol>
            </div>
          )}
        </div>
      )}
    </Ctx.Provider>
  );
}

/** Renders German text with each word as a tappable span. */
export function De({ text: raw, className, as: Tag = "span", hi }: { text: string; hi?: boolean; className?: string; as?: "span" | "p" | "div" | "h2" | "h3" }) {
  // hi: *stars* in the text mark a highlighted part, also inside one word (*auf*stehen stays one tappable word).
  const on: boolean[] = []; let text = raw;
  if (hi) { text = ""; let m = false; for (const c of raw) { if (c === "*") m = !m; else { for (let i = 0; i < c.length; i++) on.push(m); text += c; } } }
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
  const at = parts.map((_, i) => parts.slice(0, i).join("").length);
  const mark = (p: string, from: number) => {
    if (!hi) return p;
    const out: React.ReactNode[] = []; let i = 0;
    while (i < p.length) { let j = i; while (j < p.length && on[from + j] === on[from + i]) j++; const t = p.slice(i, j); out.push(on[from + i] ? <mark key={i} className="rounded bg-mark text-ink">{t}</mark> : t); i = j; }
    return out;
  };
  return (
    <Tag className={className} onClick={onClick} onPointerUp={onPointerUp} style={{ touchAction: "manipulation" }}>
      {parts.map((p, i) => (i % 2 ? <span key={i} className="w">{mark(p, at[i])}</span> : hi ? <span key={i}>{mark(p, at[i])}</span> : p))}
    </Tag>
  );
}
