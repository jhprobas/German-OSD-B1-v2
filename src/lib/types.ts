export type Item = { n: number; q: string; a: string; o?: string[]; ev?: string; who?: string; t?: number };
export type LText = { head: string; sub?: string; body: string[] };
export type LesenPart = {
  n: number; title: string; time: number; type: "rf" | "abc" | "match" | "jn";
  intro: string; texts: LText[]; example?: { q: string; a: string; who?: string; o?: string[] } | null;
  ads?: [string, string, string][]; items: Item[];
};
export type SetData = {
  id: number; name: string; official: boolean; src: string; lesen: LesenPart[];
  hoeren: { n: number; title: string; plays: string; items: number }[];
};
export type Word = { base: string; art: string; level: string; means: string[]; sents: [string, string][]; syn: [string, string][] };
export type Level = "A1" | "A2" | "B1";
export const LEVELS: Level[] = ["A1", "A2", "B1"];
export const MODULES = [
  { id: "lesen", name: "Lesen", time: "65 Min." },
  { id: "hoeren", name: "Hören", time: "ca. 40 Min." },
  { id: "schreiben", name: "Schreiben", time: "60 Min." },
  { id: "sprechen", name: "Sprechen", time: "ca. 15 Min." },
] as const;
export type ModuleId = (typeof MODULES)[number]["id"];
