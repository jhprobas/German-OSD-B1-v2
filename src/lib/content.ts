// Server-only content access (runs at build time). Pages pass only what they need to the client.
import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { HoerenPart, Level, SchreibenTask, SetData, SprechenData, Word } from "./types";
import type { SetLite } from "./path";

const dir = path.join(process.cwd(), "src/content");
const read = <T,>(f: string): T => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as T;

export const sets = read<SetData[]>("sets.json");
export const lessons = read<Record<Level, string[][]>>("lessons.json");
const hoeren = read<HoerenPart[][]>("hoeren.json");
const schreiben = read<SchreibenTask[][]>("schreiben.json");
export const sprechen = read<SprechenData>("sprechen.json");
const words = read<Record<string, Word>>("words.json");

export const getHoeren = (id: number, teil: number) => hoeren[id - 1][teil - 1];
export const getSchreiben = (id: number, teil: number) => schreiben[id - 1][teil - 1];
export const getSet = (id: number) => sets[id - 1];
export const lessonWords = (lv: Level, n: number) => (lessons[lv][n - 1] || []).map((k) => ({ key: k, ...words[k] }));
export const lessonPreview = (lv: Level) => lessons[lv].map((ks) => ks.slice(0, 4).map((k) => words[k].base));
export const setSummaries = (): SetLite[] => sets.map((s) => ({ id: s.id, name: s.name, official: s.official, parts: s.lesen.map((p) => ({ n: p.n, title: p.title, items: p.items.length, time: p.time })), hoeren: hoeren[s.id - 1].map((h) => ({ n: h.n, title: h.title, items: h.items.length, audio: !!h.audio })), schreiben: schreiben[s.id - 1].map((t) => ({ n: t.n, title: t.title, words: t.words, time: t.time })) }));
