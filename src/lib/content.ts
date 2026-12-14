// Server-only content access (runs at build time). Pages pass only what they need to the client.
import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { Level, SetData, Word } from "./types";
import type { SetLite } from "./path";

const dir = path.join(process.cwd(), "src/content");
const read = <T,>(f: string): T => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as T;

export const sets = read<SetData[]>("sets.json");
export const lessons = read<Record<Level, string[][]>>("lessons.json");
const words = read<Record<string, Word>>("words.json");

export const getSet = (id: number) => sets[id - 1];
export const lessonWords = (lv: Level, n: number) => (lessons[lv][n - 1] || []).map((k) => ({ key: k, ...words[k] }));
export const lessonPreview = (lv: Level) => lessons[lv].map((ks) => ks.slice(0, 4).map((k) => words[k].base));
export const setSummaries = (): SetLite[] => sets.map((s) => ({ id: s.id, name: s.name, official: s.official, parts: s.lesen.map((p) => ({ n: p.n, title: p.title, items: p.items.length, time: p.time })) }));
