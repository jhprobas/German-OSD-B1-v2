#!/usr/bin/env python3
"""data/verbs.txt -> data/verbs.json: forms by rule, strong verbs from the table below.
Usage: python3 scripts/verbs.py [folder with A1.txt A2.txt B1.txt word-book text, for levels]"""
import json, re, sys, os

# base: er-Präsens, Präteritum, Partizip II
STRONG = {}
for row in """sein ist war gewesen|haben hat hatte gehabt|werden wird wurde geworden|können kann konnte gekonnt|müssen muss musste gemusst|dürfen darf durfte gedurft|wollen will wollte gewollt|mögen mag mochte gemocht|wissen weiß wusste gewusst|tun tut tat getan
backen backt backte gebacken|befehlen befiehlt befahl befohlen|beißen beißt biss gebissen|beginnen beginnt begann begonnen|bieten bietet bot geboten|binden bindet band gebunden|bitten bittet bat gebeten|blasen bläst blies geblasen|bleiben bleibt blieb geblieben|brechen bricht brach gebrochen|bringen bringt brachte gebracht|denken denkt dachte gedacht|empfehlen empfiehlt empfahl empfohlen|essen isst aß gegessen
fahren fährt fuhr gefahren|fallen fällt fiel gefallen|fangen fängt fing gefangen|fechten ficht focht gefochten|finden findet fand gefunden|fliegen fliegt flog geflogen|fliehen flieht floh geflohen|fließen fließt floss geflossen|fressen frisst fraß gefressen|frieren friert fror gefroren|geben gibt gab gegeben|gedeihen gedeiht gedieh gediehen|gehen geht ging gegangen|gelingen gelingt gelang gelungen|gelten gilt galt gegolten|genießen genießt genoss genossen|geschehen geschieht geschah geschehen|gewinnen gewinnt gewann gewonnen|gießen gießt goss gegossen|gleichen gleicht glich geglichen|gleiten gleitet glitt geglitten|greifen greift griff gegriffen
halten hält hielt gehalten|hauen haut haute gehauen|heben hebt hob gehoben|helfen hilft half geholfen|kennen kennt kannte gekannt|kneifen kneift kniff gekniffen|kommen kommt kam gekommen|kriechen kriecht kroch gekrochen|laden lädt lud geladen|lassen lässt ließ gelassen|laufen läuft lief gelaufen|leiden leidet litt gelitten|leihen leiht lieh geliehen|lesen liest las gelesen|liegen liegt lag gelegen|lügen lügt log gelogen|mahlen mahlt mahlte gemahlen|meiden meidet mied gemieden|melken melkt melkte gemolken|messen misst maß gemessen|nehmen nimmt nahm genommen|nennen nennt nannte genannt
pfeifen pfeift pfiff gepfiffen|preisen preist pries gepriesen|quellen quillt quoll gequollen|raten rät riet geraten|reiben reibt rieb gerieben|reißen reißt riss gerissen|reiten reitet ritt geritten|rennen rennt rannte gerannt|riechen riecht roch gerochen|ringen ringt rang gerungen|rinnen rinnt rann geronnen|rufen ruft rief gerufen|scheiden scheidet schied geschieden|scheinen scheint schien geschienen|schießen schießt schoss geschossen|schlafen schläft schlief geschlafen|schlagen schlägt schlug geschlagen|schleichen schleicht schlich geschlichen|schließen schließt schloss geschlossen|schmeißen schmeißt schmiss geschmissen|schmelzen schmilzt schmolz geschmolzen|schneiden schneidet schnitt geschnitten|schreiben schreibt schrieb geschrieben|schreien schreit schrie geschrien|schweigen schweigt schwieg geschwiegen|schwimmen schwimmt schwamm geschwommen|schwören schwört schwor geschworen|sehen sieht sah gesehen|singen singt sang gesungen|sinken sinkt sank gesunken|sitzen sitzt saß gesessen|sprechen spricht sprach gesprochen|springen springt sprang gesprungen|stechen sticht stach gestochen|stehen steht stand gestanden|stehlen stiehlt stahl gestohlen|steigen steigt stieg gestiegen|sterben stirbt starb gestorben|stinken stinkt stank gestunken|streiten streitet stritt gestritten
tragen trägt trug getragen|treffen trifft traf getroffen|treiben treibt trieb getrieben|trinken trinkt trank getrunken|verlieren verliert verlor verloren|verzeihen verzeiht verzieh verziehen|wachsen wächst wuchs gewachsen|waschen wäscht wusch gewaschen|weisen weist wies gewiesen|werben wirbt warb geworben|werfen wirft warf geworfen|ziehen zieht zog gezogen|zwingen zwingt zwang gezwungen|vergessen vergisst vergaß vergessen|schwinden schwindet schwand geschwunden|trügen trügt trog getrogen""".replace("\n", "|").split("|"):
    b, er, pt, p2 = row.split(); STRONG[b] = (er, pt, p2)
INSEP = ("wider", "wieder", "über", "unter", "miss", "emp", "ent", "ver", "zer", "um", "be", "ge", "er")
WEAK = {"begleiten", "bereiten"}  # look like prefix + strong verb, but are weak
NOTE = {"hängen": "hängen, hängte, gehängt (etwas aufhängen). Etwas hängt an der Wand: hing, gehangen.",
        "erschrecken": "", "schaffen": "schaffen = managen: schaffte, geschafft. Erschaffen (create): schuf, geschaffen.",
        "bewegen": "Im Sinn von „to move“ regelmäßig.", "senden": "Auch: sandte, gesandt.", "wenden": "Auch: wandte, gewandt.",
        "backen": "er backt oder bäckt.", "fahren": "Mit Objekt: Ich habe das Auto gefahren.", "saugen": "Auch: sog, gesogen."}
REFL = set("beeilen ausruhen aufregen amüsieren bedanken befinden bemühen beschweren bewerben freuen kümmern schämen verlieben weigern wundern verhalten irren verbeugen rentieren".split())
FIX = {"knien": ("kniet", "kniete", "gekniet"), "recyceln": ("recycelt", "recycelte", "recycelt"), "anwenden": ("wendet an", "wandte an", "angewandt")}

def weak(v):
    stem = v[:-1] if v.endswith(("eln", "ern")) else v[:-2]
    e = "e" if stem.endswith(("t", "d")) or re.search(r"[^aeiouäöülrhmn][mn]$|chn$|ffn$|gn$", stem) else ""
    return stem + e + "t", stem + e + "te", stem + e + "t"

def forms(inf):
    pre, base = (inf.split("|") + [None])[:2] if "|" in inf else ("", inf)
    full = pre + base
    insep = ""
    if base not in STRONG and base not in WEAK:
        for p in INSEP:
            if base.startswith(p) and base[len(p):] in STRONG: insep = p; break
    root = base[len(insep):]
    if root in STRONG:
        er, pt, p2 = STRONG[root]
        if insep and p2.startswith("ge") and root not in ("geben",): p2 = p2[2:]
        elif insep and root == "geben": p2 = "geben"
        er, pt, p2 = insep + er, insep + pt, insep + p2
    else:
        er, pt, p2 = weak(base)
        no_ge = base.endswith("ieren") or base.startswith(("be", "emp", "ent", "er", "ge", "miss", "ver", "zer", "über", "unter", "wider", "wieder", "um", "posaun")) and base not in ("beten", "betteln", "bellen", "beichten", "beugen", "erben", "ernten", "geigen", "geizen", "gellen")
        if not no_ge: p2 = "ge" + p2
    if full in FIX: return FIX[full]
    if pre:
        sp = " " if pre == "Rad" else ""
        return f"{er} {pre}", f"{pt} {pre}", pre + sp + p2
    return er, pt, p2

def main():
    books = {}
    if len(sys.argv) > 1:
        for lv in ("A1", "A2", "B1"):
            for l in open(f"{sys.argv[1]}/{lv}.txt", encoding="utf-8"):
                m = re.match(r"\s*\d+\s+(.+?)\s+verb:", l)
                if m: books.setdefault(re.sub(r"\s*\(.*?\)", "", m[1]).strip().lower(), lv)
    root = os.path.join(os.path.dirname(__file__), "..")
    out, lv = {}, None
    ex = json.load(open(os.path.join(root, "data/ex.json"), encoding="utf-8"))
    for line in open(os.path.join(root, "data/verbs.txt"), encoding="utf-8"):
        line = line.strip()
        if not line or line.startswith("#"): continue
        if line.startswith("["): lv = line[1:-1]; continue
        for item in line.split(";"):
            k, en = item.split("=", 1)
            if en == "x": continue
            aux = "sein" if k.endswith("*") else "hat/ist" if k.endswith("~") else "haben"
            k = k.rstrip("*~"); v = k.replace("|", "")
            key = v.lower() if v != "Radfahren" else "radfahren"
            if key in out: continue
            er, pt, p2 = forms(k)
            inf = "Rad fahren" if v == "Radfahren" else v
            row = [inf, books.get(key, lv), en, er, pt, p2, aux, 1 if "|" in k else 0, 1 if key in REFL else 0]
            s = ex.get(key)
            first = s[1][0] if isinstance(s, list) and len(s) > 1 and s[1] and isinstance(s[1][0], list) else ["", ""]
            row += [NOTE.get(key, ""), first[0], first[1]]
            out[key] = row
    rows = sorted(out.values(), key=lambda r: r[0].lower().translate(str.maketrans("äöü", "aou")))
    json.dump(rows, open(os.path.join(root, "data/verbs.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    n = {}
    for r in rows: n[r[1]] = n.get(r[1], 0) + 1
    print(len(rows), dict(sorted(n.items())))

main()
