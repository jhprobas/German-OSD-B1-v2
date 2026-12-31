#!/usr/bin/env python3
"""Cuts the three scenes of each word out of a Wortschatz book (JH's own books).
Usage: python3 -I scripts/pictures.py <book.pdf> <how many words>
Writes public/pictures/<slug>-1..3.webp and data/pictures.json {dictKey: [slug, [[de, en] x3]]}."""
import io, json, os, re, sys
import pymupdf
from PIL import Image

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
book, limit = sys.argv[1], int(sys.argv[2])
dic = json.load(open(os.path.join(root, "data/dict.json"), encoding="utf-8"))
out = os.path.join(root, "data/pictures.json")
done = json.load(open(out, encoding="utf-8")) if os.path.exists(out) else {}
outdir = os.path.join(root, "public/pictures"); os.makedirs(outdir, exist_ok=True)
SKIP_KINDS = ("language", "pronoun", "answer words", "phrase", "interjection", "article", "conjunction", "preposition", "particle")

def slug(w): return re.sub(r"[^a-z0-9]+", "-", w.lower().replace("ä", "ae").replace("ö", "oe").replace("ü", "ue").replace("ß", "ss")).strip("-")

added = 0
for page in pymupdf.open(book):
    panels = sorted({tuple(round(v, 1) for v in d["rect"]) for d in page.get_drawings() if d["type"] == "f" and 150 < d["rect"].width < 190 and 70 < d["rect"].height < 120}, key=lambda r: (r[1], r[0]))
    spans = [s for b in page.get_text("dict")["blocks"] for l in b.get("lines", []) for s in l["spans"] if s["text"].strip()]
    rows = {}
    for r in panels: rows.setdefault(r[1], []).append(r)
    for y0, row in rows.items():
        if added >= limit or len(row) != 3: continue
        head = [s for s in spans if y0 - 32 < s["bbox"][1] < y0 - 8]
        if not head: continue
        head.sort(key=lambda s: s["bbox"][0])
        word = max(head, key=lambda s: s["size"])["text"].strip()
        line = " ".join(s["text"] for s in head)
        key = word.lower()
        if key not in dic or key in done or any(f" {k}" in line.split("=")[0] for k in SKIP_KINDS): continue
        caps = []
        for r in row:
            under = sorted((s for s in spans if r[3] - 1.5 < s["bbox"][1] < r[3] + 34 and r[0] - 2 < s["bbox"][0] < r[2] - 20 and s["text"].strip() not in ("Präsens", "Perfekt", "Präteritum")), key=lambda s: (s["bbox"][1], s["bbox"][0]))
            if not under: break
            de_font = under[0]["font"]
            de = " ".join(s["text"].strip() for s in under if s["font"] == de_font)
            en = " ".join(s["text"].strip() for s in under if s["font"] != de_font)
            caps.append([de, en])
        if len(caps) != 3 or not all(a and b for a, b in caps): continue
        name = slug(word)
        for n, r in enumerate(row, 1):
            pix = page.get_pixmap(matrix=pymupdf.Matrix(3, 3), clip=pymupdf.Rect(r[0], r[1], r[2], r[3] - 0.6), alpha=False)
            Image.open(io.BytesIO(pix.tobytes("png"))).save(os.path.join(outdir, f"{name}-{n}.webp"), "WEBP", quality=78, method=6)
        done[key] = [name, caps]; added += 1
json.dump(done, open(out, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("added", added, "total", len(done))
