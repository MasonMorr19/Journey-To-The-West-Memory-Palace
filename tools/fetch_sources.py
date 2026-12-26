"""Download the open character data the palace is built from.

Each file is pinned by version and sha256, so a changed upstream file stops
the build loudly instead of slipping in. Files go to .cache/sources/ (not
committed). Standard library only.

    python tools/fetch_sources.py
"""
import hashlib
import pathlib
import sys
import tarfile
import time
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / ".cache" / "sources"

SOURCES = [
    # name, url, sha256, licence
    ("makemeahanzi-dictionary.txt",
     "https://raw.githubusercontent.com/skishore/makemeahanzi/master/dictionary.txt",
     "744bb05d5b0742e9ee35c37791f94d56a173349b3367569e7ca11e510364d203",
     "LGPL-3.0 (Make Me a Hanzi dictionary.txt)"),
    ("hanzi-writer-data-2.0.1.tgz",
     "https://registry.npmjs.org/hanzi-writer-data/-/hanzi-writer-data-2.0.1.tgz",
     "72baf3d82b114e60d6e40ea05f24d2262a05cd39d544e2f322ba2fceb7beff15",
     "Arphic Public License (stroke shapes from Arphic fonts via Make Me a Hanzi)"),
    ("cedict-json-1.3.20251213.tgz",
     "https://registry.npmjs.org/cedict-json/-/cedict-json-1.3.20251213.tgz",
     "9a1857e4eb6f1cfd558eee6b31fe55bf850765b1fa7c5bc640af5b703b5f8949",
     "CC BY-SA 4.0 (CC-CEDICT)"),
    ("world-atlas-2.0.2.tgz",
     "https://registry.npmjs.org/world-atlas/-/world-atlas-2.0.2.tgz",
     "032e7765f2ce00edaeafec23ff22bc3b77e42987c257da944cc585b452c05b97",
     "public domain (Natural Earth coastline)"),
    ("ne_10m_rivers.geojson",
     "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_rivers_lake_centerlines.geojson",
     "bb854a900ecbd3b408df46d5e16e3e0f974ba55993f9d8b5c26e855273c0905a",
     "public domain (Natural Earth rivers)"),
    ("ne_50m_lakes.geojson",
     "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_lakes.geojson",
     "d350b75978b26fe839b797c2c529b2fb8f47fb3983c03f4964e36d5df9378a52",
     "public domain (Natural Earth lakes)"),
]


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def download(url, path, tries=5):
    """The hosts answer 5xx or 429 when busy: wait 2, 4, 8, 16 seconds and try again."""
    for k in range(1, tries + 1):
        try:
            urllib.request.urlretrieve(url, path)
            return
        except urllib.error.URLError as e:
            code = getattr(e, "code", 503)  # no code: the connection itself failed
            if k == tries or (code < 500 and code != 429):
                raise
            print(f"  {e}; trying again")
            time.sleep(2 ** k)


def fetch():
    CACHE.mkdir(parents=True, exist_ok=True)
    for name, url, want, _lic in SOURCES:
        path = CACHE / name
        if not path.exists() or sha256(path) != want:
            print(f"downloading {name}")
            download(url, path)
        got = sha256(path)
        if got != want:
            sys.exit(f"FAIL {name}: sha256 {got} != pinned {want}. Upstream changed; "
                     "check the new file and its licence, then update the pin.")
        if name.endswith(".tgz"):
            out = CACHE / name[:-4]
            if not out.exists():
                with tarfile.open(path) as t:
                    t.extractall(out, filter="data")
        print(f"ok {name}")


if __name__ == "__main__":
    fetch()
