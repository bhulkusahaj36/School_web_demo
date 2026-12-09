#!/bin/sh
# Joins the parts into index.html. JS parts are concatenated in C-locale filename order
# (02-core, 03-seed, 03b-…, 04-shell, 04b-…, 04c-…, 05-…, … 09-boot), so a new part only needs a meaningful prefix.
P=$(cd "$(dirname "$0")" && pwd); OUT=${OUT:-/home/user/anandvan-school/index.html}
JS=$(cd $P && LC_ALL=C ls [0-9][0-9]*.js | grep -v '^01-')
{ cat $P/01-head.html $P/body.html; for f in $JS; do cat $P/$f; done; printf '</script>\n</body>\n</html>\n'; } > $OUT
S=/tmp/claude-0/-home-user/760f7ce2-2e50-5b83-a9be-cee51e08fe39/scratchpad/parts; [ -d $S ] && cp $P/* $S/ 2>/dev/null
T=$(mktemp); python3 -c "import sys;s=open(sys.argv[1],encoding='utf-8').read();i=s.rfind('<script>');open(sys.argv[2],'w',encoding='utf-8').write(s[i+8:s.rfind('</script>')])" $OUT $T.js && node --check $T.js || echo "!! SYNTAX ERROR in build"; rm -f $T $T.js
echo "parts: $(echo $JS | tr '\n' ' ')"
wc -c $OUT
