#!/bin/sh
# Joins the parts into <repo>/index.html (override with OUT=...). Runs from any cwd.
# JS parts are concatenated in C-locale filename order (02-core, 03-seed, 03b-..., 04-shell, ... 09-boot).
P=$(cd "$(dirname "$0")" && pwd); OUT=${OUT:-$P/../../index.html}
JS=$(cd "$P" && LC_ALL=C ls [0-9][0-9]*.js | grep -v '^01-')
# EN dictionary is inlined into index.html (single-file, works offline)
{ python3 -c "import sys;h=open(sys.argv[1],encoding='utf-8').read();d=open(sys.argv[2],encoding='utf-8').read();i=h.find('<script>try{if(JSON.parse(localStorage.getItem(\'anandvan.session\')');j=h.find('</script>',i)+9;sys.stdout.write(h[:i]+'<script>'+d+'</script>'+h[j:])" "$P/01-head.html" "$P/i18n-en.dict.js"; cat "$P/body.html"; for f in $JS; do cat "$P/$f"; done; printf '</script>\n</body>\n</html>\n'; } > "$OUT.tmp" && mv "$OUT.tmp" "$OUT"
T=$(mktemp); python3 -c "import sys;s=open(sys.argv[1],encoding='utf-8').read();i=s.rfind('<script>');open(sys.argv[2],'w',encoding='utf-8').write(s[i+8:s.rfind('</script>')])" "$OUT" "$T.js" && node --check "$T.js" || echo "!! SYNTAX ERROR in build"; rm -f "$T" "$T.js"
echo "parts: $(echo $JS | tr '\n' ' ')"
wc -c "$OUT"
