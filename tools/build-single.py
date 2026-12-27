# Joins src/ into one standalone page. Usage: python3 tools/build-single.py src index.html
import re,sys,pathlib
src=pathlib.Path(sys.argv[1]);h=(src/'index.html').read_text()
def f(m):
    n=m.group(1);t=(src/n).read_text();assert '</script' not in t.lower(),n
    return f'<script>\n/* ===== {n} ===== */\n{t}</script>'
h,n=re.subn(r'<script src="([\w.\-]+)"></script>',f,h);pathlib.Path(sys.argv[2]).write_text(h);print(n,'scripts joined',len(h),'characters')
