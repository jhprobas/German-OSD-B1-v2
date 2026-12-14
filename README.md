# B1 Praxis 2.0

The new app from the plan doc "B1 Praxis redesign plan": four places (Heute, Lernpfad, Prüfungen, Bibliothek) plus Profil, Stufen per module, focus mode for practice. Version 1.2.1 (repo German-OSD-B1) stays live until the exam.

## What is in 2.0 alpha
- Onboarding (name, time per day, exam date and centre)
- Heute (direction B): one next session, readiness against the 60 line, words due, path strip
- Lernpfad for Lesen: Stufe 1 strategy cards, Stufe 2 Teil für Teil (60 % to pass), Stufe 3 whole Lesen, Stufe 4 Generalprobe
- Lesen practice in focus mode for all 5 Teile of all 20 sets (R/F, a/b/c, ads, Ja/Nein), instant feedback with the evidence marked in the text, results per part
- Prüfungen: 20 sets with Lesen scores; Hören, Schreiben, Sprechen marked as coming next
- Bibliothek: search (German or English), A1/A2/B1 in 186 lessons of 30 words, each word with 3 meanings, synonyms, 3 practice sentences and audio; flashcards with spaced repetition (lesson and due)
- Profil: voice, speed, English, dark mode, reset
- Every German word in texts is tappable (double-tap on phone, triple-click on computer)
- Progress is saved on the device and, after sign-in (email link, Supabase Auth), synced to the account: table `public.user_progress`, one row per learner, Row Level Security so only the owner can read or write it. Device and cloud are merged on sign-in (newest attempt wins).

## Run
```
npm install
npm run dev          # http://localhost:3000 (builds content first)
npm run build        # static export to out/ (any static host)
CHROME_PATH=... npm run test:e2e   # 32 Playwright tests, phone + desktop, axe accessibility
```
Content lives in `data/` (data.json, dict.json, ex.json, extra.json, fw.json), copied from the 1.x repo German-OSD-B1. `scripts/build-content.mjs` validates every set (30 Lesen items, valid answers) and fails the build on bad data.

## Deploy
Static export. On Vercel: import this repo, framework Next.js, keep the defaults (build `npm run build`, root `./`). Vercel picks up the static export by itself.

## Stack
Next.js 16 (App Router, static export), React 19, TypeScript, Tailwind CSS 4 with the 1.x tokens, Zustand (persisted), Zod (content validation), self-hosted Inter and Newsreader, Playwright + axe.

## Next
Hören engine (audio player, plays left, no rewind in exam mode), Schreiben (editor with word count and checklist), Sprechen (prep timer, prompts, recording), placement check, Supabase accounts and sync, recorded neural voices.
