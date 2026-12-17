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

export type HItem = { n: number; q: string; a: string; g?: string; type?: "rf" | "abc" | "who"; o?: string[] };
export type HoerenPart = {
  n: number; title: string; plays: string; intro: string; audio?: string; who?: string[];
  items: HItem[]; transcript: string[];
  tts?: { reps: number; lines: [string, string, string][] }[];
};

export type SchreibenTask = {
  n: number; title: string; words: number; time: number; formal: boolean; task: string;
  post?: { who: string; when: string; text: string };
  points: string[]; hint: string; chips: string[]; checks: [string, string[]][]; model: string;
};

export type SprechenData = {
  t1: { title: string; task: string; src: string; script: { q: string; p: string; o: [string, string, string][] }[] }[];
  t2: { topics: { t: string; src: string }[]; more: string[]; slides: [string, string, string[]][] };
  t3: [string, string, string, string[]][];
  phrases: [string, string][];
};
