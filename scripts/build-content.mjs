// Build-time content pipeline: reads the content in data/ (shared with B1 Praxis 1.x), validates it and writes
// what 2.0 needs. Server-only files go to src/content (never shipped whole to the browser);
// the word lookup for tooltips and search goes to public/content (fetched on demand).
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

const root = path.resolve(import.meta.dirname, '..');
const src = path.resolve(root, 'data');
const read = (f) => JSON.parse(fs.readFileSync(path.join(src, f), 'utf8'));
const out = (f, data) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(data)); };

const Text = z.object({ head: z.string(), sub: z.string().optional().default(''), body: z.array(z.string()) });
const Item = z.object({ n: z.number(), q: z.string(), a: z.string(), o: z.array(z.string()).optional(), ev: z.string().optional(), who: z.string().optional(), t: z.number().optional() });
const LesenPart = z.object({
  n: z.number().int().min(1).max(5), title: z.string(), time: z.number(), type: z.enum(['rf', 'abc', 'match', 'jn']),
  intro: z.string(), texts: z.array(Text).optional().default([]), example: z.any().optional(),
  ads: z.array(z.tuple([z.string(), z.string(), z.string()])).optional(), items: z.array(Item).min(4),
});
const HoerenPart = z.object({ n: z.number(), title: z.string(), plays: z.string(), intro: z.string(), audio: z.string().optional(), items: z.array(z.any()) });
const Set = z.object({ name: z.string(), src: z.string().optional().default(''), official: z.boolean().optional().default(false), lesen: z.array(LesenPart).length(5), hoeren: z.array(HoerenPart).length(4), schreiben: z.array(z.any()).length(3) });
const Entry = z.tuple([z.string(), z.string(), z.array(z.string()).min(1), z.string()]);
const Ex = z.tuple([z.array(z.string()).min(1), z.array(z.tuple([z.string(), z.string()])), z.array(z.any()).optional()]);

const data = read('data.json');
const sets = z.array(Set).min(20).parse(data.sets);
const dict = z.record(z.string(), Entry).parse(read('dict.json'));
const ex = z.record(z.string(), Ex.or(z.array(z.any()))).parse(read('ex.json'));
const extra = z.record(z.string(), Entry).parse(read('extra.json'));

// Item counts must match the ÖSD B1 format: 6, 6, 7, 7, 4 = 30 items in Lesen.
const want = [6, 6, 7, 7, 4];
sets.forEach((s, i) => s.lesen.forEach((p, j) => {
  if (p.items.length !== want[j]) throw new Error(`Set ${i + 1} Lesen Teil ${j + 1}: ${p.items.length} items, expected ${want[j]}`);
  p.items.forEach((it) => {
    if (p.type === 'abc' && !['a', 'b', 'c'].includes(it.a)) throw new Error(`Set ${i + 1} L${j + 1} item ${it.n}: answer ${it.a}`);
    if (p.type === 'rf' && !['R', 'F'].includes(it.a)) throw new Error(`Set ${i + 1} L${j + 1} item ${it.n}: answer ${it.a}`);
    if (p.type === 'jn' && !['J', 'N'].includes(it.a)) throw new Error(`Set ${i + 1} L${j + 1} item ${it.n}: answer ${it.a}`);
    if (p.type === 'match' && !(it.a === '0' || (p.ads || []).some((a) => a[0] === it.a))) throw new Error(`Set ${i + 1} L3 item ${it.n}: answer ${it.a} not an ad`);
  });
}));

// Sets for the app: Lesen in full, other modules as summaries (their engines come later).
out(path.join(root, 'src/content/sets.json'), sets.map((s, i) => ({
  id: i + 1, name: i === 0 ? 'Offizieller Modellsatz' : s.name, official: !!s.official, src: s.src,
  lesen: s.lesen, hoeren: s.hoeren.map((h) => ({ n: h.n, title: h.title, plays: h.plays, items: h.items.length })),
})));
out(path.join(root, 'src/content/conv.json'), data.conv);
out(path.join(root, 'src/content/meta.json'), { sets: sets.length });
// ---- Hören: full parts per set (items, transcript, computer-voice script where there is no recording).
const HItem = z.object({ n: z.number(), q: z.string(), a: z.string(), g: z.string().optional(), type: z.enum(['rf', 'abc', 'who']).optional(), o: z.array(z.string()).optional() });
const HPart = z.object({
  n: z.number().int().min(1).max(4), title: z.string(), plays: z.string(), intro: z.string(), audio: z.string().optional(),
  who: z.array(z.string()).optional(), items: z.array(HItem), transcript: z.array(z.string()),
  tts: z.array(z.object({ reps: z.number(), lines: z.array(z.tuple([z.string(), z.string(), z.string()])) })).optional(),
});
const H_COUNTS = [10, 5, 7, 8];
const hoeren = data.sets.map((s, i) => s.hoeren.map((h, j) => {
  const p = HPart.parse(h);
  if (p.items.length !== H_COUNTS[j]) throw new Error(`Set ${i + 1} Hören ${j + 1}: ${p.items.length} items`);
  if (!p.audio && !p.tts) throw new Error(`Set ${i + 1} Hören ${j + 1}: neither audio nor tts`);
  p.items.forEach((it) => {
    const t = it.type || 'abc';
    if (t === 'rf' && !['R', 'F'].includes(it.a)) throw new Error(`Set ${i + 1} H${j + 1} item ${it.n}: answer ${it.a}`);
    if (t === 'abc' && (!['a', 'b', 'c'].includes(it.a) || (it.o || []).length !== 3)) throw new Error(`Set ${i + 1} H${j + 1} item ${it.n}: abc`);
    if (t === 'who' && (!['a', 'b', 'c'].includes(it.a) || (p.who || []).length !== 3)) throw new Error(`Set ${i + 1} H${j + 1} item ${it.n}: who`);
  });
  return p;
}));
out(path.join(root, 'src/content/hoeren.json'), hoeren);

// Schreiben: 3 tasks per set (informal e-mail, opinion post, formal e-mail), each with Inhaltspunkte, checks and a model text.
const STask = z.object({
  n: z.number().int().min(1).max(3), title: z.string(), words: z.number(), time: z.number(), formal: z.boolean(), task: z.string(),
  post: z.object({ who: z.string(), when: z.string(), text: z.string() }).optional(),
  points: z.array(z.string()).min(2), hint: z.string(), chips: z.array(z.string()).min(5),
  checks: z.array(z.tuple([z.string(), z.array(z.string()).min(1)])).min(3), model: z.string().min(80),
});
const schreiben = data.sets.map((s, i) => z.array(STask).length(3).parse(s.schreiben).map((t) => {
  if (t.n === 2 && !t.post) throw new Error(`Set ${i + 1} Schreiben Teil 2 needs the guestbook post`);
  return t;
}));
out(path.join(root, 'src/content/schreiben.json'), schreiben);

// Sprechen: Teil 1 partner tasks (4 steps, 2-3 answers each), Teil 2 topics and slide structure, Teil 3 reaction blocks, plus Redemittel for Teil 1.
const SOpt = z.tuple([z.string(), z.string(), z.string()]);
const STask1 = z.object({ title: z.string(), task: z.string(), src: z.string().optional().default(''), script: z.array(z.object({ q: z.string(), p: z.string(), o: z.array(SOpt).min(2).max(3) })).length(4) });
const sprechen = {
  t1: z.array(STask1).min(20).parse(data.sprechen1.tasks),
  t2: z.object({
    topics: z.array(z.object({ t: z.string(), src: z.string() })).min(2),
    more: z.array(z.string()).min(10),
    slides: z.array(z.tuple([z.string(), z.string(), z.array(z.string()).min(2)])).length(5),
  }).parse(data.sprechen2),
  t3: z.array(z.tuple([z.string(), z.string(), z.string(), z.array(z.string()).min(3)])).length(3).parse(data.sprechen3),
  phrases: z.array(z.tuple([z.string(), z.string()])).min(8).parse(data.redemittel[0].groups.flatMap((g) => g[2]).slice(0, 8)),
};
out(path.join(root, 'src/content/sprechen.json'), sprechen);


// Word lessons: 30 words each, in textbook order per level (same order as 1.x).
const LSZ = 30, levels = ['A1', 'A2', 'B1'];
const lessons = Object.fromEntries(levels.map((lv) => {
  const ks = Object.keys(dict).filter((k) => dict[k][3] === lv); const L = [];
  for (let i = 0; i < ks.length; i += LSZ) L.push(ks.slice(i, i + LSZ));
  return [lv, L];
}));
out(path.join(root, 'src/content/lessons.json'), lessons);

// Full word entries for lesson pages (server-side only).
const words = Object.fromEntries(Object.entries(dict).map(([k, e]) => {
  const x = ex[k];
  const syn = x && x[2] ? x[2].map((s) => (Array.isArray(s) ? s : [s, ''])) : [];
  return [k, { base: e[0], art: e[1], level: e[3], means: (x ? x[0] : e[2]).slice(0, 3), sents: x ? x[1].slice(0, 3) : [], syn: syn.slice(0, 4) }];
}));
out(path.join(root, 'src/content/words.json'), words);

// Items for the Fehlerheft: key "L-<set>-<teil>" or "H-<set>-<teil>" -> [title, map, items]; item = [n, question, answerCode, evidence, options?]
const RF = { R: 'Richtig', F: 'Falsch' }, JN = { J: 'Ja', N: 'Nein' };
const itemsOut = {};
sets.forEach((s, si) => {
  s.lesen.forEach((p) => {
    const m = p.type === 'rf' ? RF : p.type === 'jn' ? JN : p.type === 'match' ? { ...Object.fromEntries((p.ads || []).map((a) => [a[0], `${a[0]}: ${a[1]}`])), 0: 'keine passende Anzeige' } : {};
    itemsOut[`L-${si + 1}-${p.n}`] = [p.title, m, p.items.map((it) => [it.n, it.q, it.a, it.ev || '', p.type === 'abc' ? it.o : undefined])];
  });
  hoeren[si].forEach((p) => {
    itemsOut[`H-${si + 1}-${p.n}`] = [p.title, { ...RF }, p.items.map((it) => [it.n, it.q, it.a, '', it.type === 'who' ? p.who : it.type === 'rf' ? undefined : it.o])];
  });
});
out(path.join(root, 'public/content/items.json'), itemsOut);

// Lookup for tooltips and search: key -> [base, article, meanings(<=3), level]. Function words from 1.x.
const FW = read('fw.json');
const lookup = {};
for (const [k, e] of Object.entries(extra)) lookup[k] = [e[0], e[1], e[2].slice(0, 3), e[3]];
for (const [k, w] of Object.entries(words)) lookup[k] = [w.base, w.art, w.means, w.level];
const lessonOf = {};
for (const lv of levels) lessons[lv].forEach((ks, i) => ks.forEach((k) => { lessonOf[k] = `${lv}-${i + 1}`; }));
out(path.join(root, 'public/content/lookup.json'), { v: 1, words: lookup, fw: FW, lessonOf });

// Synonyms and example sentences for the word tooltip, split by first letter so a tap loads ~30 KB, not 2 MB.
const shard = (k) => (/^[a-zäöüß]/.test(k[0]) ? k[0].replace('ä', 'ae').replace('ö', 'oe').replace('ü', 'ue').replace('ß', 'ss') : '_');
const exOut = {};
for (const [k, e] of Object.entries(ex)) { if (!Array.isArray(e) || !Array.isArray(e[1])) continue; (exOut[shard(k)] ||= {})[k] = [e[1].slice(0, 3), (e[2] || []).slice(0, 3)]; }
for (const [s, d] of Object.entries(exOut)) out(path.join(root, `public/content/ex/${s}.json`), d);

const counts = Object.fromEntries(levels.map((lv) => [lv, lessons[lv].length]));
console.log(`content ok: ${sets.length} sets, ${sets.length * 3} Schreiben tasks, 21+36+3 Sprechen tasks, ${sets.length * 4} Hören parts, ${Object.keys(words).length} words, lessons ${JSON.stringify(counts)}, lookup ${Object.keys(lookup).length}`);
