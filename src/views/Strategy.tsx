"use client";
import { useRouter } from "next/navigation";
import { STRATEGIES, HOEREN_STRATEGIES, SCHREIBEN_STRATEGIES, SPRECHEN_STRATEGIES } from "@/lib/strategies";
import { useStore } from "@/lib/store";
import { De } from "@/components/Words";
import { Icon } from "@/components/Icon";
import { FocusBar, Primary, Secondary } from "@/components/ui";

export function StrategyCard({ teil, mod = "lesen" }: { teil: number; mod?: "lesen" | "hoeren" | "schreiben" | "sprechen" }) {
  const list = { lesen: STRATEGIES, hoeren: HOEREN_STRATEGIES, schreiben: SCHREIBEN_STRATEGIES, sprechen: SPRECHEN_STRATEGIES }[mod], last = list.length;
  const base = { lesen: "/lernpfad/strategie/", hoeren: "/lernpfad/hoeren-strategie/", schreiben: "/lernpfad/schreiben-strategie/", sprechen: "/lernpfad/sprechen-strategie/" }[mod], name = { lesen: "Lesen", hoeren: "Hören", schreiben: "Schreiben", sprechen: "Sprechen" }[mod];
  const s = list[teil - 1]; const router = useRouter();
  const { seeStrategy, settings } = useStore();
  const done = () => { seeStrategy(`${mod}-${teil}`); router.push(teil < last ? `${base}${teil + 1}/` : "/lernpfad/"); };
  return (
    <>
      <FocusBar close="/lernpfad/" title={`Strategie · ${name} Teil ${teil}`} sub={`Stufe 1 · Karte ${teil} von ${last}`} />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-5 px-5 py-6 md:py-10">
        <div className="text-sm text-mute">{s.format}</div>
        <h1 className="font-serif text-[32px] leading-tight font-semibold md:text-[40px]">{s.title}</h1>
        <ol className="flex flex-col gap-4">
          {s.steps.map(([de, en], i) => (
            <li key={i} className="flex gap-3.5">
              <span className="flex size-9 flex-none items-center justify-center rounded-[10px] bg-fog font-serif text-lg font-semibold">{i + 1}</span>
              <div><De as="p" text={de} className="text-[17px] leading-relaxed" />{settings.showEn && <p className="text-sm text-mute" lang="en">{en}</p>}</div>
            </li>
          ))}
        </ol>
        <section className="rounded-2xl bg-mark p-4">
          <div className="text-[13px] font-semibold">Typische Falle</div>
          <De as="p" text={s.trap[0]} className="mt-1 text-[16px] leading-relaxed" />
          {settings.showEn && <p className="text-sm opacity-75" lang="en">{s.trap[1]}</p>}
        </section>
        <div className="mt-auto flex gap-2.5 pt-2">{teil > 1 && <Secondary href={`${base}${teil - 1}/`} aria-label={`Zurück zu Karte ${teil - 1}`} className="w-14 flex-none px-0"><Icon name="back" size={18} /></Secondary>}<Primary className="flex-1" onClick={done}>{teil < last ? "Verstanden, nächste Karte" : "Verstanden, zum Lernpfad"}</Primary></div>
      </main>
    </>
  );
}
