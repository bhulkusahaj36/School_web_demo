#!/bin/sh
P=$(dirname "$0"); OUT=/home/user/anandvan-school/index.html
{ cat $P/01-head.html $P/body.html; cat $P/02-core.js $P/03-seed.js $P/04-shell.js $P/04b-privacy.js $P/05-public.js $P/06-family.js $P/07-staff.js $P/08-office.js $P/09-boot.js; printf '</script>\n</body>\n</html>\n'; } > $OUT
cp $P/*.html $P/*.js /home/user/anandvan-school/build/parts/ 2>/dev/null
wc -c $OUT
