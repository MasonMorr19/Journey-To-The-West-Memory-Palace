"""Build web/data/map-data.js for the Story room: coastline, China's rivers and the story.

    python tools/fetch_sources.py       # once
    python tools/build_map.py           # writes web/data/map-data.js
    python tools/build_map.py --check   # fail if the committed file is stale

Natural Earth is public domain. No borders are drawn: today's borders are not Ricci's.
Same input gives the same bytes. Standard library only.
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / ".cache" / "sources"
OUT = ROOT / "web" / "data" / "map-data.js"
WORLD = (-40, -48, 160, 75)  # lon/lat box around the whole road
CHINA = (98, 17, 126, 43)  # finer detail here
RIVERS = {"Chang Jiang", "Yangtze", "Jinsha", "Huang", "Gan", "Bei", "Xi", "Xun", "Han", "Jialing", "Min", "Xiang", "Huai", "Hai", "Fuchun"}
LAKES = {"Poyang Hu", "Tai Hu"}


def inside(p, box):
    return box[0] <= p[0] <= box[2] and box[1] <= p[1] <= box[3]


def clip(ring, box):
    """Sutherland-Hodgman: cut a closed ring to a lon/lat box."""
    for axis, limit, keep_low in ((0, box[0], False), (0, box[2], True), (1, box[1], False), (1, box[3], True)):
        out = []
        for a, b in zip(ring, ring[1:] + ring[:1]):
            a_in = a[axis] <= limit if keep_low else a[axis] >= limit
            b_in = b[axis] <= limit if keep_low else b[axis] >= limit
            if a_in:
                out.append(a)
            if a_in != b_in:
                t = (limit - a[axis]) / (b[axis] - a[axis])
                out.append([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])])
        ring = out
        if not ring:
            break
    return ring


def simplify(pts, fine=0.015, coarse=0.12):
    """Douglas-Peucker, with a smaller tolerance inside CHINA."""
    keep = {0, len(pts) - 1}
    stack = [(0, len(pts) - 1)]
    while stack:
        i, j = stack.pop()
        (ax, ay), (bx, by) = pts[i], pts[j]
        dx, dy = bx - ax, by - ay
        length = dx * dx + dy * dy
        worst, at = 1, None
        for k in range(i + 1, j):
            px, py = pts[k]
            t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / length)) if length else 0
            d = ((px - ax - t * dx) ** 2 + (py - ay - t * dy) ** 2) ** 0.5
            d /= fine if inside(pts[k], CHINA) else coarse
            if d > worst:
                worst, at = d, k
        if at is not None:
            keep.add(at)
            stack += [(i, at), (at, j)]
    return [pts[k] for k in sorted(keep)]


def latlon(pts):
    return [[round(y, 2), round(x, 2)] for x, y in pts]


def area(ring):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(ring, ring[1:] + ring[:1]))) / 2


def ring_out(ring, box):
    ring = clip([list(p[:2]) for p in ring[:-1]], box)
    if len(ring) < 3 or area(ring) < (0.002 if inside(ring[0], CHINA) else 0.15):
        return None
    ring = simplify(ring + ring[:1])[:-1]
    return latlon(ring) if len(ring) > 2 else None


def unwrap(ring):
    """A coast that crosses 180 degrees jumps from +180 to -180: make it continuous."""
    out = [ring[0]]
    for x, y in ring[1:]:
        while x - out[-1][0] > 180:
            x -= 360
        while x - out[-1][0] < -180:
            x += 360
        out.append([x, y])
    return out


def land():
    topo = json.loads((SRC / "world-atlas-2.0.2" / "package" / "land-50m.json").read_text(encoding="utf-8"))
    (sx, sy), (tx, ty) = topo["transform"]["scale"], topo["transform"]["translate"]
    arcs = []
    for arc in topo["arcs"]:
        x = y = 0
        pts = []
        for dx, dy in arc:
            x, y = x + dx, y + dy
            pts.append([x * sx + tx, y * sy + ty])
        arcs.append(pts)

    def ring(ids):
        pts = []
        for i in ids:
            a = arcs[i] if i >= 0 else arcs[~i][::-1]
            pts += a[1:] if pts else a
        return pts

    out = []
    for g in topo["objects"]["land"]["geometries"]:
        for poly in g["arcs"]:
            whole = [unwrap(ring(ids)) for ids in poly]
            for shift in (-360, 0, 360):
                rings = [r for r in (ring_out([[x + shift, y] for x, y in w], WORLD) for w in whole) if r]
                if rings:
                    out.append(rings)
    return out


def rivers():
    g = json.loads((SRC / "ne_10m_rivers.geojson").read_text(encoding="utf-8"))
    out = []
    for f in g["features"]:
        if f["properties"].get("name") not in RIVERS or not f["geometry"]:
            continue
        geo = f["geometry"]
        for line in [geo["coordinates"]] if geo["type"] == "LineString" else geo["coordinates"]:
            part = []
            for p in line + [None]:
                if p and inside(p, CHINA):
                    part.append(p[:2])
                    continue
                if len(part) > 1:
                    out.append(latlon(simplify(part)))
                part = []
    return out


def lakes():
    g = json.loads((SRC / "ne_50m_lakes.geojson").read_text(encoding="utf-8"))
    return [latlon(f["geometry"]["coordinates"][0]) for f in g["features"] if f["properties"].get("name") in LAKES]


def build():
    story = json.loads((ROOT / "data" / "story.json").read_text(encoding="utf-8"))
    data = {"land": land(), "rivers": rivers(), "lakes": lakes(),
            "parts": story["parts"], "chapters": story["chapters"], "legs": story["legs"]}
    text = json.dumps(data, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return "// Generated by tools/build_map.py. Do not edit by hand.\nwindow.RICCI_MAP=" + text + ";\n"


def main():
    text = build()
    if "--check" in sys.argv:
        if not OUT.exists() or OUT.read_text(encoding="utf-8") != text:
            sys.exit("FAIL web/data/map-data.js is stale: run python tools/build_map.py")
        print("ok map-data.js is up to date")
        return
    OUT.write_text(text, encoding="utf-8")
    print(f"wrote {OUT.relative_to(ROOT)} ({len(text.encode()) // 1024} KB)")


if __name__ == "__main__":
    main()
