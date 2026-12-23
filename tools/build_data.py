"""Build web/data/ricci-data.js from data/palace.json and the open sources.

    python tools/fetch_sources.py   # once
    python tools/build_data.py      # writes web/data/ricci-data.js
    python tools/build_data.py --check   # fail if the committed file is stale

Same input gives the same bytes (sorted keys, no timestamps).
"""
import json
import pathlib
import re
import sys
import unicodedata

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / ".cache" / "sources"
OUT = ROOT / "web" / "data" / "ricci-data.js"
IDS_OPS = set(chr(c) for c in range(0x2FF0, 0x2FFC)) | {"？"}

TONE_MARKS = {"a": "āáǎà", "e": "ēéěè", "i": "īíǐì", "o": "ōóǒò", "u": "ūúǔù", "ü": "ǖǘǚǜ"}


def syllable_marks(s):
    """'zhong1' -> 'zhōng'; 'lu:4' -> 'lǜ'; neutral tone 5 -> no mark."""
    m = re.fullmatch(r"([A-Za-zü:]+)([1-5])", s)
    if not m:
        return s
    base, tone = m.group(1).replace("u:", "ü").replace("U:", "Ü"), int(m.group(2))
    if tone == 5:
        return base
    low = base.lower()
    if "a" in low:
        i = low.index("a")
    elif "e" in low:
        i = low.index("e")
    elif "ou" in low:
        i = low.index("o")
    else:
        i = max(low.rfind(v) for v in "iouü")
    if i < 0:
        return base
    ch = low[i]
    mark = TONE_MARKS[ch][tone - 1]
    if base[i].isupper():
        mark = mark.upper()
    return base[:i] + mark + base[i + 1:]


def pinyin_marks(p):
    return " ".join(syllable_marks(s) for s in p.split())


def load_sources():
    mmah = {}
    with open(SRC / "makemeahanzi-dictionary.txt", encoding="utf-8") as f:
        for line in f:
            j = json.loads(line)
            mmah[j["character"]] = j
    strokes_dir = SRC / "hanzi-writer-data-2.0.1" / "package"
    ced = json.loads((SRC / "cedict-json-1.3.20251213" / "package" / "cedict.json").read_text(encoding="utf-8"))
    by_trad = {}
    for e in ced:
        by_trad.setdefault(e["traditional"], []).append(e)
    return mmah, strokes_dir, by_trad


def parts(decomp):
    return [c for c in decomp or "" if c not in IDS_OPS]


PUNCT = set("，。！？：；、")


def resolve(tok, ced):
    """One space-separated token of a reading -> {w, py, en}. Fails loudly on a word
    CC-CEDICT lacks or one with two readings and no word|pinyin choice."""
    if tok in PUNCT:
        return {"w": tok, "punct": True}
    w, _, rest = tok.partition("|")
    pick, _, en = rest.partition("|")
    pick = " ".join(re.findall(r"[A-Za-zü:]+[1-5]", pick))  # "yun4he2" -> "yun4 he2"
    es = ced.get(w, [])
    if en:  # not in CC-CEDICT: our own pinyin and gloss
        return {"w": w, "py": pinyin_marks(pick), "en": en, "own": True}
    if not es:
        raise SystemExit(f"FAIL reading word {w!r} is not in CC-CEDICT: write it as {w}|pinyin|English")
    if pick:
        hit = [e for e in es if e["pinyin"].lower() == pick.lower()]
        if not hit:
            raise SystemExit(f"FAIL {w}|{pick}: CC-CEDICT has {sorted({e['pinyin'] for e in es})}")
    else:
        low = [e for e in es if not e["pinyin"][:1].isupper()] or es
        if len({e["pinyin"].lower() for e in low}) > 1:
            raise SystemExit(f"FAIL {w} has more than one reading {sorted({e['pinyin'] for e in low})}: write {w}|pinyin")
        hit = low
    e = hit[0]
    py = pick or e["pinyin"]  # our choice keeps its own case (he2, not He2)
    senses = [x for x in e["english"] if not x.startswith("see ") and not x.startswith("CL:")]
    return {"w": w, "py": pinyin_marks(py), "en": "; ".join(senses[:2]) or "(place name)"}


def readings(ced, heads, name="readings.json", key="readings"):
    src = json.loads((ROOT / "data" / name).read_text(encoding="utf-8"))
    out = []
    for r in src[key]:
        toks = [resolve(t, ced) for t in r["zh"].split()]
        for t in toks:
            if not t.get("punct"):
                t["heads"] = [c for c in t["w"] if c in heads]
        out.append({
            "place": r.get("place", f"f{r.get('n')}"), "n": r.get("n"), "zh": "".join(t["w"] for t in toks), "tokens": toks, "en": r["en"],
            "py": " ".join(t["py"] for t in toks if not t.get("punct")),
            **({"thread": r["thread"]} if "thread" in r else {}),
            "note": r.get("note", ""), "source": r.get("source", ""), "native_check": r.get("native_check", False),
        })
    return out


def build():
    palace = json.loads((ROOT / "data" / "palace.json").read_text(encoding="utf-8"))
    over = json.loads((ROOT / "data" / "overrides.json").read_text(encoding="utf-8"))
    mmah, strokes_dir, ced = load_sources()

    heads = [s["char"] for s in palace["stations"]]
    wanted = list(dict.fromkeys(heads))
    for c in heads:
        for p in parts(mmah[c].get("decomposition")):
            if p not in wanted:
                wanted.append(p)

    chars = {}
    for c in wanted:
        m = mmah.get(c, {})
        entry = {
            "def": m.get("definition", ""),
            "decomp": m.get("decomposition", ""),
            "parts": parts(m.get("decomposition")),
            "radical": m.get("radical", ""),
            "etym": m.get("etymology", {}),
            "readings": sorted({pinyin_marks(e["pinyin"]) for e in ced.get(c, [])}),
            "head": c in heads,
        }
        if c in over:
            o = over[c]
            if "etymology" in o:
                entry["etym"] = o["etymology"]
            if "definition" in o:
                entry["def"] = o["definition"]
            entry["note"] = o.get("note", "")
        sf = strokes_dir / f"{c}.json"
        if sf.exists():
            entry["strokes"] = json.loads(sf.read_text(encoding="utf-8"))
        chars[c] = entry

    # families: which head characters share a part (the links between characters)
    families = {}
    for c in heads:
        for p in chars[c]["parts"]:
            families.setdefault(p, [])
            if c not in families[p]:
                families[p].append(c)
    families = {p: v for p, v in families.items() if len(v) > 1 or p in heads}

    words = {}
    for s in palace["stations"]:
        w = s["word"]
        es = ced.get(w, [])
        words[w] = {
            "pinyin": pinyin_marks(es[0]["pinyin"]) if es else "",
            "en": "; ".join(es[0]["english"][:3]) if es else "",
            "simplified": es[0]["simplified"] if es else "",
        }

    data = {
        "title": palace["title"],
        "script": palace["script"],
        "places": palace["places"],
        "stations": palace["stations"],
        "chars": chars,
        "families": families,
        "words": words,
        "readings": readings(ced, set(heads)),
        "friendship": readings(ced, set(heads), "friendship.json", "maxims"),
        "threads": json.loads((ROOT / "data" / "friendship.json").read_text(encoding="utf-8"))["threads"],
        "sources": {
            "strokes": "hanzi-writer-data 2.0.1 (Make Me a Hanzi graphics, Arphic Public License)",
            "parts": "Make Me a Hanzi dictionary.txt (LGPL-3.0), with corrections in data/overrides.json",
            "words": "CC-CEDICT via cedict-json 1.3.20251213 (CC BY-SA 4.0)",
        },
    }
    text = json.dumps(data, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return "// Generated by tools/build_data.py. Do not edit by hand.\nwindow.RICCI_DATA=" + text + ";\n"


def main():
    text = build()
    if "--check" in sys.argv:
        if not OUT.exists() or OUT.read_text(encoding="utf-8") != text:
            sys.exit("FAIL web/data/ricci-data.js is stale: run python tools/build_data.py")
        print("ok ricci-data.js is up to date")
        return
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(text, encoding="utf-8")
    print(f"wrote {OUT.relative_to(ROOT)} ({len(text.encode()) // 1024} KB)")


if __name__ == "__main__":
    main()
