"""Palace health check: the invariants from docs/PLAN.md and docs/LOCI.md.

    python tools/check.py            # prints a table, exits 1 on any failure
    python tools/check.py --summary  # markdown table (for CI)
"""
import json
import pathlib
import sys
from collections import Counter

ROOT = pathlib.Path(__file__).resolve().parent.parent


def load_data():
    t = (ROOT / "web" / "data" / "ricci-data.js").read_text(encoding="utf-8")
    return json.loads(t[t.index("=") + 1:].rstrip().rstrip(";"))


def main():
    d = load_data()
    st, places, chars, words = d["stations"], {p["id"]: p for p in d["places"]}, d["chars"], d["words"]
    rows = []

    def check(name, ok, detail=""):
        rows.append((name, bool(ok), detail))

    cities = [p for p in places.values() if p["tier"] in ("major", "minor")]
    tiers = Counter(p["tier"] for p in cities)
    check("10 major + 10 minor cities", tiers["major"] == 10 and tiers["minor"] == 10, dict(tiers))
    hooks = Counter(s["place"] for s in st if places[s["place"]]["tier"] in ("major", "minor"))
    bad = [p for p in (c["id"] for c in cities) if hooks[p] != 3]
    check("3 hooks per city (60 loci)", not bad and sum(hooks.values()) == 60, f"{sum(hooks.values())} loci" + (f", wrong: {bad}" if bad else ""))
    for p in cities:
        kinds = sorted(s["hook"].split()[0] for s in st if s["place"] == p["id"])
        if kinds != sorted(["看", "聽", "手"]):
            check(f"{p['en']} has sight, sound, hand", False, kinds)
    heads = [s["char"] for s in st]
    dup = [c for c, n in Counter(heads).items() if n > 1]
    check("no repeated head character", not dup, dup)
    wdup = [w for w, n in Counter(s["word"] for s in st).items() if n > 1]
    check("no repeated word", not wdup, wdup)
    check("stations numbered 1..N", [s["n"] for s in st] == list(range(1, len(st) + 1)), f"{len(st)} stations")
    check("十 mark on every 10th station", all(s["ten"] == (s["n"] % 10 == 0) for s in st))
    nostroke = [c for c in chars if "strokes" not in chars[c]]
    check("every character has stroke data", not nostroke, f"{len(chars)} characters" + (f", missing {nostroke}" if nostroke else ""))
    badread = [f"{s['char']} {s['reading']}" for s in st if s["reading"] not in chars[s["char"]]["readings"]]
    check("readings found in CC-CEDICT", not badread, badread)
    badword = [s["word"] for s in st if not words[s["word"]]["pinyin"] or s["char"] not in s["word"]]
    check("every word is in CC-CEDICT and holds its character", not badword, badword)
    missing_part = [p for c in heads for p in chars[c]["parts"] if p not in chars]
    check("every part link resolves", not missing_part, missing_part)
    noplace = [s["n"] for s in st if s["place"] not in places]
    check("every station has a place", not noplace, noplace)
    nocoord = [p for p in places.values() if not (-90 <= p["lat"] <= 90 and -180 <= p["lon"] <= 180)]
    check("every place has coordinates", not nocoord)
    check("walk ends on 和平 (peace)", st[-1]["word"] == "和平")
    check("Reception Hall: 武 要 利 好 then 和", heads[:5] == list("武要利好和"))
    rd = d.get("readings", [])
    noread = [p for p in places if p not in {r["place"] for r in rd}]
    check("one reading for every place", not noread and len(rd) == len(places), f"{len(rd)} readings" + (f", missing {noread}" if noread else ""))
    import re
    han = lambda t: len(re.findall(r"[\u3400-\u9fff]", t))
    badpy = [r["zh"] for r in rd if han(r["zh"]) != len(r["py"].split())]
    check("reading pinyin: one syllable per character", not badpy, badpy)
    check("readings end on 和平 (peace)", bool(rd) and rd[-1]["zh"].rstrip("。").endswith("和平"))
    fr = d.get("friendship", [])
    check("On Friendship: 42 different maxims, one syllable per character", len({r["n"] for r in fr}) == len(fr) == 42 and all(han(r["zh"]) == len(r["py"].split()) for r in fr), f"{len(fr)} maxims")
    check("On Friendship keeps harmony as the root (maxim 10)", any(r["n"] == 10 and "以和為本" in r["zh"] for r in fr))
    ids = [t["id"] for t in d.get("threads", [])]
    order = [ids.index(r["thread"]) for r in fr if r.get("thread") in ids]
    check("friendship threads: every maxim in one, in order, ending on peace",
          len(order) == len(fr) and order == sorted(order) and len(set(order)) == len(ids) and ids[-1:] == ["peace"])
    threaded = [c for c in heads if any(c in r["zh"] for r in fr)]
    check("friendship reaches at least 19 stations", len(threaded) >= 19, f"{len(threaded)}: {''.join(threaded)}")
    t = (ROOT / "web" / "data" / "map-data.js").read_text(encoding="utf-8")
    m = json.loads(t[t.index("=") + 1:].rstrip().rstrip(";"))
    told = [p for c in m["chapters"] for p in c["places"]]
    check("story visits every place once, in palace order", sorted(told) == sorted(places) and [p for p in told if p != "hall"] == [p for p in places if p != "hall"], f"{len(m['chapters'])} chapters, {len(told)} places")
    stops = [p for p in told if p != "hall"]
    check("story road has a leg to every stop", sorted(m["legs"]) == sorted(stops[1:]) and all(g["mode"] in ("sea", "river", "land") for g in m["legs"].values()))
    check("every story chapter has a text and a source", all(c["text"] and c["source"] for c in m["chapters"]))
    check("story ends on 和平 (peace)", "和平" in m["chapters"][-1]["text"])
    nat = sum(1 for r in rd if not r["native_check"])
    rows.append(("readings waiting for a native speaker check ⚠️", True, f"{nat} of {len(rd)}"))
    pending = [f"{s['n']} {s['char']}" for s in st if s["verify"]]
    rows.append(("facts still marked to verify ⚠️", True, ", ".join(pending)))
    for f in ["ARPHIC-PUBLIC-LICENSE.txt", "LGPL-3.0.txt", "CC-BY-SA-4.0.txt"]:
        check(f"licence file {f}", (ROOT / "LICENSES" / f).exists())

    fails = [r for r in rows if not r[1]]
    if "--summary" in sys.argv:
        print("| Check | Result | Detail |\n|---|---|---|")
        for n, ok, det in rows:
            print(f"| {n} | {'✅' if ok else '❌'} | {det} |")
    else:
        for n, ok, det in rows:
            print(f"{'ok  ' if ok else 'FAIL'} {n}  {det}")
    if fails:
        sys.exit(1)


if __name__ == "__main__":
    main()
