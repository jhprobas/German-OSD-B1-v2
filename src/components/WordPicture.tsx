"use client";
// Scenes cut from JH's own Wortschatz books (scripts/pictures.py). Words without pictures render nothing.
import { useState } from "react";
import data from "../../data/pictures.json";
import { useStore } from "@/lib/store";

const PICS = data as unknown as Record<string, [string, [string, string][]]>;
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** `still`: the first scene only, without controls, for use inside a card that is itself a button. */
export function WordPicture({ word, still, className = "" }: { word?: string; still?: boolean; className?: string }) {
  const showEn = useStore((s) => s.settings.showEn);
  const [at, setAt] = useState<{ w: string; n: number }>({ w: "", n: 0 });
  const e = word ? PICS[word.toLowerCase()] : undefined;
  if (!e) return null;
  const [slug, scenes] = e, n = at.w === word ? at.n : 0, [de, en] = scenes[n];
  // eslint-disable-next-line @next/next/no-img-element
  const img = <img src={`${base}/pictures/${slug}-${n + 1}.webp`} width={516} height={255} alt={de} className="block h-auto w-full rounded-xl" />;
  if (still) return <span className={`block w-full ${className}`}>{img}</span>;
  return (
    <figure className={className}>
      <button type="button" aria-label={`Nächstes Bild (${n + 1} von ${scenes.length})`} onClick={() => setAt({ w: word!, n: (n + 1) % scenes.length })} className="block w-full">{img}</button>
      <figcaption className="mt-1.5 flex items-start gap-3 text-[14px] leading-snug">
        <span className="min-w-0 flex-1"><span lang="de" className="block">{de}</span>{showEn && <span lang="en" className="block text-[13px] opacity-70">{en}</span>}</span>
        <span className="flex-none text-[13px] opacity-70">Bild {n + 1}/{scenes.length}</span>
      </figcaption>
    </figure>
  );
}
