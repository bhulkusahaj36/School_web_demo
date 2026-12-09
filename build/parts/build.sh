#!/bin/sh
P=$(cd "$(dirname "$0")" && pwd); OUT=/home/user/anandvan-school/index.html
{ cat $P/01-head.html $P/body.html; cat $P/02-core.js $P/03-seed.js $P/04-shell.js $P/04b-privacy.js $P/05-public.js $P/06-family.js $P/07-staff.js $P/08-office.js $P/09-boot.js; printf '</script>\n</body>\n</html>\n'; } > $OUT
S=/tmp/claude-0/-home-user/760f7ce2-2e50-5b83-a9be-cee51e08fe39/scratchpad/parts; [ -d $S ] && cp $P/* $S/ 2>/dev/null
wc -c $OUT
