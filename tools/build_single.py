"""Make one self-contained HTML file from web/ for the phone (and for sharing as an artifact).

    python tools/build_single.py          # writes dist/ricci-palace.html
    python tools/build_single.py --check  # fail if dist/ is stale

It is the SAME page as web/index.html: every <script src="..."> and stylesheet is inlined, and recorded
clips (if any) become data: URLs. Nothing is edited by hand, so desktop and phone match.
"""
import base64
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
WEB = ROOT / "web"
OUT = ROOT / "dist" / "ricci-palace.html"


def inline_audio(js):
    """Swap "audio/<voice>/<file>.mp3" paths in the audio index for data URLs."""
    def sub(m):
        f = WEB / m.group(1)
        if not f.exists():
            sys.exit(f"FAIL audio index names a missing clip: {m.group(1)}")
        return '"data:audio/mpeg;base64,' + base64.b64encode(f.read_bytes()).decode() + '"'
    return re.sub(r'"(audio/[^"]+\.mp3)"', sub, js)


def build():
    html = (WEB / "index.html").read_text(encoding="utf-8")

    def script(m):
        src = m.group(1)
        js = (WEB / src).read_text(encoding="utf-8")
        if src.endswith("audio-index.js"):
            js = inline_audio(js)
        assert "</script" not in js.lower(), src
        return f"<script>/* {src} */\n{js}\n</script>"

    out = re.sub(r'<script src="([^"]+)"></script>', script, html)
    out = re.sub(r'<link rel="stylesheet" href="([^"]+)">',
                 lambda m: "<style>\n" + (WEB / m.group(1)).read_text(encoding="utf-8") + "\n</style>", out)
    if 'src="' in re.sub(r"<script>.*?</script>", "", out, flags=re.S):
        sys.exit("FAIL a file reference is left in the single page")
    return out


def main():
    text = build()
    if "--check" in sys.argv:
        if not OUT.exists() or OUT.read_text(encoding="utf-8") != text:
            sys.exit("FAIL dist/ricci-palace.html is stale: run python tools/build_single.py")
        print("ok dist/ricci-palace.html matches web/")
        return
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(text, encoding="utf-8")
    print(f"wrote {OUT.relative_to(ROOT)} ({len(text.encode()) // 1024} KB)")


if __name__ == "__main__":
    main()
