#!/bin/sh
# Generate the single HTML artifact from source parts; fail before replacing OUT.
set -eu
export LC_ALL=C
P=$(cd "$(dirname "$0")" && pwd)
OUT=${OUT:-$P/../../index.html}
TMP=$(mktemp "${OUT}.tmp.XXXXXX")
trap 'rm -f "$TMP"' EXIT
trap 'exit 1' HUP INT TERM
python3 - "$P" "$TMP" <<'PY'
from pathlib import Path
import re
import sys
parts, output = map(Path, sys.argv[1:])
head = (parts / '01-head.html').read_text(encoding='utf-8')
dictionary = (parts / 'i18n-en.dict.js').read_text(encoding='utf-8')
marker = "<script>try{if(JSON.parse(localStorage.getItem('anandvan.session')"
start = head.find(marker)
end = head.find('</script>', start)
if start < 0 or end < 0:
    raise SystemExit('Missing dictionary insertion marker in 01-head.html')
scripts = sorted(p for p in parts.glob('*.js') if re.match(r'^[0-9]{2}', p.name) and not p.name.startswith('01-'))
if not scripts:
    raise SystemExit('No application script parts found')
with output.open('w', encoding='utf-8', newline='\n') as out:
    out.write(head[:start] + '<script>' + dictionary + '</script>' + head[end + 9:])
    out.write((parts / 'body.html').read_text(encoding='utf-8'))
    for script in scripts:
        out.write(script.read_text(encoding='utf-8'))
    out.write('</script>\n</body>\n</html>\n')
print('parts:', ' '.join(p.name for p in scripts))
PY
# Shared parser-backed compaction; this operates only on the temporary artifact.
node "$P/../compact-app.cjs" "$TMP"
# Check all inline scripts, including the dictionary and early boot code.
python3 - "$TMP" <<'PY'
from html.parser import HTMLParser
from pathlib import Path
import subprocess
import sys
class Scripts(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.current = None
        self.scripts = []
    def handle_starttag(self, tag, attrs):
        if tag == 'script' and 'src' not in dict(attrs):
            self.current = []
    def handle_data(self, data):
        if self.current is not None:
            self.current.append(data)
    def handle_endtag(self, tag):
        if tag == 'script' and self.current is not None:
            self.scripts.append(''.join(self.current))
            self.current = None
parser = Scripts()
parser.feed(Path(sys.argv[1]).read_text(encoding='utf-8'))
parser.close()
if parser.current is not None or not parser.scripts:
    raise SystemExit('Missing or unclosed generated scripts')
for index, script in enumerate(parser.scripts, 1):
    print(f'Checking inline script {index}', flush=True)
    subprocess.run(['node', '--check', '-'], input=script, text=True, check=True)
PY
chmod 644 "$TMP"
mv "$TMP" "$OUT"
wc -c "$OUT"
