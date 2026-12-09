"""Version every local file reference in a GitHub Pages build (Hannes 09.12.: a push must show up on the next reload).

GitHub Pages' CDN keeps files ~10 min. index.html already opens app.html with a fresh query; this adds ?v=<build> to every
reference to a file of the build (scripts, styles, images, data), so a new build never mixes with cached old files.
"""
import re
from pathlib import Path

TEXT = {".html", ".js", ".css", ".md", ".json"}

def version_refs(out: Path, v: str, skip=("index.html",)):
    files = sorted((p.relative_to(out).as_posix() for p in out.rglob("*") if p.is_file()), key=len, reverse=True)
    names = [f for f in files if f not in skip]
    if not names:
        return 0
    alt = "|".join(re.escape(f) for f in names)
    # a reference: quote/paren/= then optional ./ then the file, not already followed by ?v=
    rx = re.compile(r'(?P<pre>["\'(=]\s*(?:\./)?)(?P<f>' + alt + r')(?P<q>\?v=\d+)?(?=["\')\s>#\\])')   # \\ for refs inside escaped JS strings (src=\"assets/x.png\")
    n = 0
    for p in out.rglob("*"):
        if p.is_file() and p.suffix in TEXT and p.name not in skip:
            s = p.read_text()
            t, k = rx.subn(lambda m: m.group("pre") + m.group("f") + "?v=" + v, s)
            if k and t != s:
                p.write_text(t); n += k
    return n
