# 08 · Gujarati copy review (Language & Copy Editor)

**Scope:** every piece of user-facing text in `index.html`, across all 7 roles and 52 tabs, in both ગુજરાતી and EN modes. I also checked the dialogs (role picker, notifications, search palette, receipt, demo UPI, certificate previews, add student), the toasts, the form errors, the empty states, the SMS and WhatsApp templates, and the amount and date in words.
**Method:** Playwright (chromium). I picked each role through the demo role picker, visited every NAV tab, and read `document.body.innerText`, then repeated the pass with EN switched on. I walked through the enquiry, track, careers, leave, attendance, fee counter, receipt and certificate flows, and called `rupeeWords()`, `numToGujaratiWords()`, `dateWords()`, `money()` and `fmtDate()` directly with `page.evaluate`. I located every string in `build/parts/*`. **I did not edit `index.html` or `build/`.**
**How to apply the fixes:** the "Current" column holds the exact text in the source part (it may sit inside a JS template, so search for it verbatim). After editing the parts, rebuild with `build/parts/build.sh`.

---

## 1. Overall assessment

**Grade: B+ (good, warm, mostly native-sounding; a short list of real errors).**

What works well:
- The **honorific is consistent**: the app uses આપ / આપનું / આપની for parents everywhere (19 uses) and never mixes in તમે. To the child it uses તું / તને, which is right for a Std 5 student and warm.
- **Gujarati numerals are applied everywhere** through `gu()`, with Indian digit grouping (`₹૧૨,૩૪,૫૬૭`), dates as `DD/MM/YYYY` (`૦૯/૧૨/૨૦૨૬`), and long dates as `૯ ડિસેમ્બર ૨૦૨૬, બુધવાર`. Division letters (૫-અ, ૫-બ) and the abbreviation ધો. are correct.
- **The school terms are authentic**: GR નં., LC / શાળા છોડ્યાનું પ્રમાણપત્ર, બોનાફાઇડ, રોજમેળ, પાવતી, હપ્તો, બાકીદાર, ફી રાહત, મંડળ સંચાલિત, ટ્રસ્ટ મંડળ, મંત્રી, એકમ કસોટી, સત્રાંત પરીક્ષા, વાસી ઉત્તરાયણ, સવારની શાળા, ધ્વજવંદન, પ્રાર્થના સભા.
- **The tone for parents is kind and plain**, for example: "હાથે લખેલી ચિઠ્ઠીની જરૂર નથી", "તબિયત સાચવજો.", "બાળક ૧ જૂને ૫ વર્ષનું થશે — ધોરણ ૧ માટે હજી નાનું છે", and "અનુકૂળતાએ … ભરશો. આભાર."
- **The amount in words is correct** for every amount the brief asked for (see section 5). Only 23 (and so any amount ending in 23) is misspelled, and ₹1 is not grammatical.

What needs fixing, by importance:
1. **Gender agreement on document status.** "જન્મનો દાખલો: ✓ મળ્યું" and "રહેઠાણનો પુરાવો: ✓ મળ્યું" are both masculine nouns, and the photos are plural. The status word should not carry gender at all.
2. **"જાતિ" means two different things** on the same screens: gender (the enquiry form, the register and careers) and caste ("જાતિનો દાખલો", "ધર્મ / જાતિ" on the LC). In the register, the caste category also sits in a column headed **"વર્ગ"**, a word that means class or section everywhere else.
3. **The wrong board for a primary school.** The About page says the school follows the "GSEB" curriculum, but GSEB is the Std 9–12 board. Std 1–8 follows GCERT and the state textbook board.
4. **Plural and number agreement:** "૫-અના ૨૪ વાલીએ", "કસોટી કે ઇન્ટરવ્યૂ લેવાતો નથી", "₹૧ → એક રૂપિયા પૂરા".
5. **Term drift:** અસ્વીકાર vs નામંજૂર for the same action; "સૂચના" is used both for notices and for bell notifications; "રાહ યાદી" (a calque) is used where Gujarat admissions say "પ્રતીક્ષા યાદી"; "જન્મ દાખલો" vs "જન્મનો દાખલો"; "કોપી" vs "કૉપી".
6. **English leaking into Gujarati screens:** `VPA`, `UPI ref`, `૮૫૨k`, `enquiry`/`homework` (raw SMS trigger codes), `ડૅશબોર્ડ`, `ટ્રૅક`, `પાઇપલાઇન`, `શોર્ટલિસ્ટ`, `ઓફર લેટર`, `સબમિટ`, `(Undo)`.
7. **The time format is mixed.** Parent and child screens show 24-hour times (`૧૭:૦૦`, `૧૩:૦૦–૧૩:૪૦`, `સાંજે આશરે ૧૭:૩૩`) right next to 12-hour times with સવારે/સાંજે. Low-literacy parents read "સાંજે ૫:૦૦", not "૧૭:૦૦".
8. **The EN switch translates only the menu, page titles and role names.** Everything else, including the role-picker title, the subbar ("ભૂમિકા: Parent") and the tab title suffix, stays in Gujarati. That is acceptable as a design choice (D2), but it should say so.

---

## 2. Glossary of approved terms (one word per concept)

| Concept | Use (ગુજરાતી) | Do not use / avoid | EN label | Notes |
|---|---|---|---|---|
| Attendance | **હાજરી** | — | Attendance | હાજર / ગેરહાજર; to take attendance = "હાજરી પૂરવી" (keep "હાજરી પૂરો") |
| Student leave (requested) | **રજા** · રજા અરજી | છુટ્ટી | Leave | "ર" in the calendar |
| School holiday | **જાહેર રજા** / "શાળામાં રજા" | bare "રજા" when it could be confused with leave | Holiday | Calendar abbreviation "જા.ર."; Sunday is "રવિ" (not a holiday code) |
| Fee receipt | **પાવતી** | રસીદ, રિસીપ્ટ | Receipt | Receipt no. = "પાવતી નં." |
| Notice (school-wide or class) | **સૂચના** (plural: સૂચનાઓ) | — | Notice | Keep "પરિપત્ર" only for formal staff circulars, or drop it |
| In-app bell notification | **જાણકારી / નવો સંદેશ** | "સૂચના" (clashes with notices) | Alerts | e.g. toast "· ૧ નવો સંદેશ" |
| Parent | **વાલી** (plural: વાલીઓ) | પેરેન્ટ | Parent | |
| Class teacher | **વર્ગશિક્ષક** (one word) | વર્ગ-શિક્ષક | Class teacher | The code currently has "વર્ગ શિક્ષક" ×25. It is consistent, so this is optional, but the closed form is the usual school usage |
| Principal | **આચાર્ય** (respectful: આચાર્યશ્રી) | પ્રિન્સિપાલ | Principal | |
| Trustee / trust board | **ટ્રસ્ટી** · **ટ્રસ્ટ મંડળ** · **કેળવણી મંડળ** | — | Trustee | Secretary = મંત્રી |
| Clerk | **કારકુન** | ક્લાર્ક | Clerk | |
| General Register no. | **GR નં.** | જી.આર. | GR no. | |
| Leaving certificate | **શાળા છોડ્યાનું પ્રમાણપત્ર (LC)** | ટી.સી. | LC | |
| Bonafide | **બોનાફાઇડ પ્રમાણપત્ર** | | Bonafide | |
| Birth certificate | **જન્મનો દાખલો** | જન્મ દાખલો | Birth certificate | Use one form everywhere |
| Caste certificate | **જાતિનો દાખલો** | | | Keep: this is the official name |
| Gender (forms) | **લિંગ** with options છોકરો / છોકરી (adult forms: પુરુષ / સ્ત્રી) | "જાતિ" (ambiguous with caste) | Gender | Registers and UDISE may use **કુમાર / કન્યા** |
| Social category | **સામાજિક વર્ગ (કેટેગરી)**: સામાન્ય, EWS, SEBC, અ.જા., અ.જ.જા. | bare "વર્ગ" | Category | The add-student dialog already uses "સામાજિક વર્ગ" |
| Class / section | **ધોરણ** (std) · **વર્ગ** (section: ૫-અ) | | Std / Class | |
| Instalment | **હપ્તો** | ઇન્સ્ટોલમેન્ટ | Instalment | |
| Due date | **છેલ્લી તારીખ** (parents) / મુદત (office) | | Due date | Overdue = **મુદત વીતી** (one form; not "મુદત વીતેલ") |
| Paid (status) | **ભરાઈ ગયો** (હપ્તો) | ભરેલ | Paid | |
| Pay (button) | **ફી ભરો** | ચૂકવો, પે | Pay fee | Parents say "ફી ભરવી" |
| Concession | **ફી રાહત** | કન્સેશન | Concession | |
| Defaulters | **બાકીદાર** (staff only) | | Fees overdue | Never shown to parents |
| Approve / reject | **મંજૂર / નામંજૂર** | અસ્વીકાર, મંજુર (no anusvara) | Approve / Reject | Admissions, hiring and leave should all use this pair |
| Waiting list | **પ્રતીક્ષા યાદી** | રાહ યાદી | Waiting list | "વેઇટિંગ" is acceptable as a spoken alternative |
| Homework | **ગૃહકાર્ય** | | Homework | Parents also say "લેસન / હોમવર્ક"; add it to search keywords, not to labels |
| Shortlist | **પસંદગી યાદી** | શોર્ટલિસ્ટ | Shortlist | |
| Offer / appointment letter | **નિમણૂક પત્ર** | ઓફર લેટર | Appointment letter | Already used in `offerDoc` ("નિમણૂક ઓફર") |
| Copy | **કૉપી** | કોપી (currently mixed: 4 કૉપી / 4 કોપી) | Copy | Pick one |
| Online | **ઓનલાઈન** | ઓનલાઇન | Online | Already consistent |
| Fee words line | "**અંકે** … **રૂપિયા પૂરા**" (₹1 = "એક રૂપિયો પૂરો") | | | |
| Times shown to parents and children | **સવારે ૧૦:૩૦**, **બપોરે ૧:૦૦**, **સાંજે ૫:૦૦** | ૧૭:૦૦ | | 24-hour time only in office logs |
| Curriculum | **GCERT / રાજ્ય પાઠ્યપુસ્તક મંડળનો અભ્યાસક્રમ** | GSEB (Std 9–12 board) | State curriculum | |

---

## 3. Fix table (exact search-and-replace strings)

Priority key: **P1** = an error a Gujarati reader will notice (spelling, grammar, wrong fact); **P2** = consistency or plain-language; **P3** = polish.

### 3a. Spelling, grammar and agreement

| # | P | Screen | File | Current (exact) | Corrected | Reason |
|---|---|---|---|---|---|---|
| 1 | P1 | Principal → પ્રવેશ મંજૂરી (document list) | 07-staff.js | `'✓ મળ્યું'` | `'✓ જમા'` | દાખલો and પુરાવો are masculine (→ મળ્યો) and ફોટા is plural (→ મળ્યા). A gender-neutral "જમા" fits every document |
| 2 | P1 | Principal → પ્રવેશ મંજૂરી (optional docs) | 07-staff.js | `e.docs[k] === 'na' ? 'લાગુ નથી'` | `e.docs[k] === 'na' ? 'આપ્યું નથી (ફરજિયાત નથી)'` | "લાગુ નથી" next to Aadhaar or caste certificate reads as "not applicable to this child", which is wrong |
| 3 | P1 | Principal → સૂચનાઓ (read status) | 07-staff.js | `વાલીએ હજી વાંચ્યું નથી` | `વાલીઓએ હજી વાંચ્યું નથી` | The number is plural (૨૪ વાલીઓએ) |
| 4 | P1 | Public → અમારા વિશે → FAQ | 05-public.js | `બાળક કે વાલીની કોઈ કસોટી કે ઇન્ટરવ્યૂ લેવાતો નથી.` | `બાળક કે વાલીની કોઈ કસોટી કે ઇન્ટરવ્યૂ લેવાતાં નથી.` | Two subjects of different genders (કસોટી f. + ઇન્ટરવ્યૂ m.) take neuter plural agreement |
| 5 | P1 | Receipt / offer letter (amount in words) | 02-core.js | `ત્રણ ચાર પાંચ છ સાત આઠ નવ દસ અગિયાર બાર તેર ચૌદ પંદર સોળ સત્તર અઢાર ઓગણીસ ' +` … `એકવીસ બાવીસ તેવીસ ચોવીસ` | `… એકવીસ બાવીસ ત્રેવીસ ચોવીસ` | Gujarati 23 is **ત્રેવીસ**; "તેવીસ" is the Hindi form (तेईस) |
| 6 | P1 | Receipt (₹1) | 02-core.js | `const rupeeWords = n => numToGujaratiWords(n) + ' રૂપિયા પૂરા';` | `const rupeeWords = n => numToGujaratiWords(n) + (Math.floor(n) === 1 ? ' રૂપિયો પૂરો' : ' રૂપિયા પૂરા');` | Singular: "એક રૂપિયો પૂરો" |
| 7 | P1 | Public → અમારા વિશે (header) | 05-public.js | `ગુજરાત માધ્યમિક અને ઉચ્ચતર માધ્યમિક શિક્ષણ બોર્ડ (GSEB) અભ્યાસક્રમ` | `ગુજરાત રાજ્યનો અભ્યાસક્રમ (GCERT / પાઠ્યપુસ્તક મંડળ)` | GSEB is the board for Std 9–12. A Std 1–8 school follows the GCERT curriculum and the state textbooks |
| 8 | P1 | Student → રમતો → કક્કો | 06-family.js | `['ડ', 'ડમરુ'], ['ઢ', 'ઢોલ'], ['ત', 'તડબૂચ']` | `['ડ', 'ડમરુ'], ['ઢ', 'ઢોલ'], ['ણ', 'બાણ — શબ્દની શરૂઆતમાં ન આવે'], ['ત', 'તડબૂચ']` | **ણ is missing** from the kakko |
| 9 | P1 | Student → રમતો → કક્કો | 06-family.js | `['શ', 'શરણાઈ'], ['સ', 'સસલું']` | `['શ', 'શરણાઈ'], ['ષ', 'ષટ્કોણ'], ['સ', 'સસલું']` | **ષ is missing** from the kakko |
| 10 | P2 | Student → રમતો → કક્કો | 06-family.js | `['ન', 'નળ']` … `['ળ', 'નળ — છેલ્લે આવે']` | `['ન', 'નગારું']` … `['ળ', 'નળ — શબ્દની શરૂઆતમાં ન આવે']` | "નળ" was used twice, and "છેલ્લે આવે" is unclear (last in the alphabet, or last in a word?) |
| 11 | P2 | Student → રમતો → કક્કો | 06-family.js | `['ટ', 'ટમેટું']` | `['ટ', 'ટામેટું']` | The standard spelling is ટામેટું |
| 12 | P1 | Clerk → પ્રમાણપત્ર → બોનાફાઇડ | 08-office.js | `ધોરણ <b>${secLabel(s.sectionId)}</b> માં શૈક્ષણિક` | `ધોરણ <b>${secLabel(s.sectionId)}</b>માં શૈક્ષણિક` | Postpositions attach to the word they follow |
| 13 | P1 | Clerk → પ્રમાણપત્ર → બોનાફાઇડ | 08-office.js | `(${esc(dateWords(s.dob))}) (શાળાના રેકોર્ડ મુજબ).` | `(શબ્દોમાં: ${esc(dateWords(s.dob))}), શાળાના રેકોર્ડ મુજબ.` | Two parenthetical groups in a row read badly on a certificate |
| 14 | P1 | Clerk → LC | 08-office.js | `R('કયા ધોરણમાં અભ્યાસ કરતા',` | `R('કયા ધોરણમાં અભ્યાસ કરતા હતા',` | The sentence was incomplete. This is the standard LC field |
| 15 | P1 | Clerk → LC | 08-office.js | `R('આપ્યા તારીખ',` | `R('પ્રમાણપત્ર આપ્યાની તારીખ',` | "આપ્યા તારીખ" is ungrammatical |
| 16 | P3 | Clerk → LC and form | 08-office.js | `R('વર્તણૂક',` and `>વર્તણૂક<` | `R('વર્તન',` and `>વર્તન<` | The usual LC wording is "વર્તન" |
| 17 | P1 | Homework title (all roles) | 03-seed.js | `પાઠ ૭ – પ્રશ્ન ૧ થી ૫ ના ઉત્તર` (2 places) | `પાઠ ૭ – પ્રશ્ન ૧ થી ૫ના ઉત્તર` | The postposition attaches |
| 18 | P2 | Parent → ગૃહકાર્ય | 06-family.js | `આપે ${fmtDate(h.parentSeen[sid])} ના રોજ જોયું` | `આપે ${fmtDate(h.parentSeen[sid])}એ જોયું` | Attach the postposition, and use the same pattern as #19 |
| 19 | P2 | Parent → સૂચનાઓ | 05-public.js | `✓ આપે ${fmtDate(ack.at)} તારીખે વાંચ્યું` | `✓ આપે ${fmtDate(ack.at)}એ વાંચ્યું` | One pattern for "seen on" and "read on" |
| 20 | P1 | SMS: absence | 07-staff.js | `આપનું બાળક ${s.name} આજે તા. ${fmtDate(T)} ના રોજ શાળામાં ગેરહાજર છે. – વર્ગ શિક્ષક` | `આપનું બાળક ${s.name} આજે (${fmtDate(T)}) શાળામાં ગેરહાજર છે. કારણ હોય તો વર્ગશિક્ષકને જણાવશો. – વર્ગશિક્ષક` | "આજે" and "તા. … ના રોજ" say the same thing twice. Also tell the parent what to do |
| 21 | P2 | Principal → આજની ઝલક | 07-staff.js | `' · ૧૧:૦૦ વીતી ગયા'` | `' · ૧૧ વાગી ગયા'` | Unidiomatic. One says "૧૧ વાગી ગયા" |
| 22 | P2 | Principal → આજની ઝલક (POCSO) | 07-staff.js | `POCSO કલમ ૧૯: જાણ થાય તો તરત અધિકારીને જાણ કરવી ફરજિયાત.` | `POCSO કલમ ૧૯: બાળ શોષણની જાણ થાય તો તરત પોલીસને જણાવવું ફરજિયાત.` | Removes the repeated "જાણ … જાણ" and names the authority |
| 23 | P2 | Trustee → નાણાકીય ઝલક and Clerk → RTE | 08-office.js | `દર વિદ્યાર્થી દીઠ ` | `વિદ્યાર્થી દીઠ ` | "દર" and "દીઠ" mean the same thing (redundant) |
| 24 | P2 | Clerk → ભરતી ચકાસણી (heading) | 08-office.js | `ઉમેદવારોના દસ્તાવેજ ચકાસણી` | `ઉમેદવારોના દસ્તાવેજોની ચકાસણી` | Missing genitive ("ની") |
| 25 | P2 | Public → પ્રવેશ પૂછપરછ (consent) | 05-public.js | `હું સંમતિ આપું છું કે આ માહિતી માત્ર પ્રવેશ પ્રક્રિયા માટે શાળા વાપરે.` | `શાળા આ માહિતી માત્ર પ્રવેશ માટે વાપરે — તે માટે મારી સંમતિ છે.` | The original word order reads as a translation |
| 26 | P2 | Student → રમતો | 06-family.js | `ઘડિયા રમત` | `ઘડિયાની રમત` | Genitive |
| 27 | P3 | Teacher → ગુણ અને પરિણામ | 07-staff.js | `ગુણ પત્રક` | `ગુણપત્રક` | Compound noun |
| 28 | P1 | Seed notices (parent, public) | 03-seed.js | `'પ્રવેશ ' + NY + ': પૂછપરછ શરૂ'` | `'પ્રવેશ ' + gu(NY) + ': પૂછપરછ શરૂ'` | ASCII digits "2027-28" inside Gujarati copy |
| 29 | P1 | Seed notices | 03-seed.js | `+ AY + 'નો બીજો હપ્તો` | `+ gu(AY) + 'નો બીજો હપ્તો` | ASCII "2026-27" inside Gujarati copy |
| 30 | P1 | Seed enquiry note | 03-seed.js | `NY + ' માટે જગ્યા નથી;` | `gu(NY) + ' માટે જગ્યા નથી;` | Same issue as #28 |
| 31 | P2 | Parent → હાજરી (legend) | 06-family.js | `રવિ / જા.ર. = જાહેર રજા` | `રવિ = રવિવાર · જા.ર. = જાહેર રજા` | "રવિ" is Sunday, not "public holiday" |
| 32 | P2 | Public → કાર્યક્રમો (date range) | 05-public.js | `${fmtLong(e.date)}${e.endDate ? ' થી ' + fmtDate(e.endDate) : ''}` | `${fmtLong(e.date)}${e.endDate ? ' થી ' + fmtLong(e.endDate) : ''}` | The range mixed formats ("૧૪ જાન્યુઆરી ૨૦૨૭, ગુરુવાર થી ૧૫/૦૧/૨૦૨૭"). Use one format |
| 33 | P2 | Public → કાર્યક્રમો (chip) | 05-public.js | `'<span class="chip info">વાલી મીટિંગ</span>'` | `'<span class="chip info">મીટિંગ</span>'` | The card read "વાલી મીટિંગ વાલી મીટિંગ" |
| 34 | P3 | Home / events (abbrev.) | 02-core.js | `'એપ્રિ', 'મે', 'જૂન', 'જુલા', 'ઓગ',` | `'એપ્રિલ', 'મે', 'જૂન', 'જુલાઈ', 'ઑગ',` | "એપ્રિ" and "જુલા" are not used abbreviations. The full words are just as short |

### 3b. Term consistency

| # | P | Screen | File | Current (exact) | Corrected | Reason |
|---|---|---|---|---|---|---|
| 35 | P1 | Enquiry form, careers form, register, add student | 05-public.js, 08-office.js | `<label for="eq-g">જાતિ *` · `>જાતિ</label><select id="jb-g"` · `<th>જાતિ</th>` · (dialog) `જાતિ *` | `<label for="eq-g">લિંગ *` · `>લિંગ</label><select id="jb-g"` · `<th>લિંગ</th>` · `લિંગ *` | "જાતિ" is also used for caste on the same page ("જાતિનો દાખલો") and on the LC ("ધર્મ / જાતિ") |
| 36 | P1 | Clerk → રજિસ્ટર | 08-office.js (line ~183 only; the other two `<th>વર્ગ</th>` really mean class/section) | `<th>પ્રવેશ</th><th>વર્ગ</th><th>RTE</th>` | `<th>પ્રવેશ</th><th>સામાજિક વર્ગ</th><th>RTE</th>` | "વર્ગ" means class/section everywhere else. Matches the add-student dialog |
| 37 | P2 | Clerk → UDISE+ | 08-office.js | `` `<th class="num">છો. ${CAT_GU[c]}</th>` `` | `` `<th class="num">કુમાર ${CAT_GU[c]}</th>` `` (and `છોકરી ${…}` → `કન્યા ${…}`) | "છો." could mean either છોકરો or છોકરી. UDISE and GR registers use કુમાર/કન્યા |
| 38 | P2 | Clerk → રજિસ્ટર | 08-office.js | `>છોડ્યા</th>` | `>શાળા છોડ્યાની તારીખ</th>` | The header reads as unfinished |
| 39 | P1 | Admissions (principal, clerk, track, trustee) | 02-core.js | `waitlisted: 'રાહ યાદી', rejected: 'અસ્વીકાર'` | `waitlisted: 'પ્રતીક્ષા યાદી', rejected: 'નામંજૂર'` | "રાહ યાદી" is a calque, and approve/reject should be the same pair app-wide |
| 40 | P1 | Principal → પ્રવેશ મંજૂરી (buttons) | 07-staff.js | `data-v="waitlisted">રાહ યાદી</button>` · `data-v="rejected">અસ્વીકાર</button>` · `(રાહ યાદી કે અસ્વીકાર માટે જરૂરી)` | `>પ્રતીક્ષા યાદી</button>` · `>નામંજૂર</button>` · `(પ્રતીક્ષા યાદી કે નામંજૂર માટે જરૂરી)` | Same as #39 |
| 41 | P1 | Track application | 05-public.js | `'પ્રવેશ નિશ્ચિત / રાહ યાદી / અસ્વીકાર'` (in `final`) | `'પ્રવેશ નિશ્ચિત / પ્રતીક્ષા યાદી / નામંજૂર'` | Same as #39 |
| 42 | P2 | Hiring | 02-core.js | `.concat([['rejected', 'અસ્વીકાર']])` | `.concat([['rejected', 'નામંજૂર']])` | Same pair as above |
| 43 | P2 | Hiring toast | 07-staff.js | `toast('અરજી અસ્વીકાર', 'ok')` | `toast('અરજી નામંજૂર કરી', 'ok')` | Verb missing; same pair as above |
| 44 | P2 | Clerk → પ્રવેશ (chip) | 08-office.js | `જન્મ દાખલો બાકી` | `જન્મનો દાખલો બાકી` | One form, as in DOCS |
| 45 | P2 | Fees status (parent, clerk) | 04-shell.js | `paid: 'ભરેલ'` | `paid: 'ભરાઈ ગયો'` | Plain spoken Gujarati, with gender agreeing with હપ્તો |
| 46 | P2 | Clerk → ફી કાઉન્ટર, trustee | 08-office.js | `મુદત વીતેલ:` (2 places) · `મુદત વીતેલ વિદ્યાર્થી` | `મુદત વીતી:` · `મુદત વીતી હોય તેવા વિદ્યાર્થી` | Parents see "મુદત વીતી", so use one form |
| 47 | P2 | Parent → ફી (button) | 06-family.js | `હમણાં ચૂકવો` | `હમણાં ફી ભરો` | Parents say "ફી ભરવી". This also matches the home quick action "ફી ભરો" |
| 48 | P2 | Bell dialog + toast + aria | 04-shell.js | `openDlg('સૂચનાઓ (' + esc(ROLES[SES.role].gu) + ')'` · `' નવી સૂચના'` · `aria-label="સૂચનાઓ: ${gu(unread)} નવી"` | `openDlg('નવા સંદેશ (' + …` · `' નવા સંદેશ'` · `aria-label="નવા સંદેશ: ${gu(unread)}"` | The bell lists homework, fee and leave alerts, not notices. On login, "૧ નવી સૂચના" sends people to the Notices tab, where nothing is new |
| 49 | P2 | Principal → સૂચનાઓ (eyebrow) | 07-staff.js | `pageHead('પરિપત્ર', 'સૂચના બનાવો અને ટ્રૅક કરો', '')` | `pageHead('સૂચનાઓ', 'સૂચના મોકલો અને કોણે વાંચી તે જુઓ', '')` | Use one term, and drop "ટ્રૅક" |
| 50 | P3 | Copy button/toast | 04-shell.js, 05-public.js, 08-office.js | `કોપી` | `કૉપી` | Mixed spellings; choose કૉપી |
| 51 | P3 | Staff titles (25×) | 02-core.js, 03-seed.js, 06-family.js, 07-staff.js | `વર્ગ શિક્ષક` | `વર્ગશિક્ષક` | Optional; it is consistent today. Usual school usage is the closed form |

### 3c. English loanwords and jargon on Gujarati screens

| # | P | Screen | File | Current (exact) | Corrected | Reason |
|---|---|---|---|---|---|---|
| 52 | P1 | Parent → ડેમો UPI dialog | 06-family.js | `VPA: anandvan@demo` | `UPI ID: anandvan@demo` | Parents know "UPI ID". "VPA" is bank jargon |
| 53 | P2 | Clerk → ફી કાઉન્ટર | 08-office.js | `સંદર્ભ (UPI ref / ચેક નં. અને બેંક)` | `સંદર્ભ નંબર (UPI નંબર / ચેક નં. અને બેંક)` | "ref" is English |
| 54 | P1 | Trustee → નાણાકીય ઝલક chart | 08-office.js | `` ${gu(Math.round(mx / 1000))}k</text> `` | `` ₹${gu((mx / 1e5).toFixed(1))} લાખ</text> `` | "૮૫૨k" mixes an English unit with Gujarati digits. Indian finance readers think in lakh (₹૮.૫ લાખ) |
| 55 | P1 | Principal → SMS અને લોગ (reason column) | 04-shell.js | `<td>${esc(m.trigger)}</td>` | `<td>${esc(SMS_TRIGGER_GU[m.trigger] \|\| m.trigger)}</td>` with `SMS_TRIGGER_GU = { enquiry: 'પ્રવેશ પૂછપરછ', homework: 'ગૃહકાર્ય', absence: 'ગેરહાજરી', leave: 'રજા', fee: 'ફી', notice: 'સૂચના', reminder: 'યાદ', job: 'ભરતી', admission: 'પ્રવેશ' }` | Raw codes such as `enquiry` and `homework` are shown to the user |
| 56 | P2 | Principal → activity log actor | 03-seed.js / 07-staff.js | `system` (shown as `· system`) | map to `સિસ્ટમ` | English shown |
| 57 | P2 | Teacher → હાજરી toast | 07-staff.js | `આચાર્યના ડૅશબોર્ડમાં` (2×) | `આચાર્યની "આજની ઝલક"માં` | Use the in-app name instead of "dashboard" |
| 58 | P2 | Teacher → હાજરી review | 07-staff.js | `← પાછા જાઓ (Undo)` · `સબમિટ કરો` | `← પાછા જાઓ` · `હાજરી સાચવો` | English "(Undo)" and "સબમિટ". Teachers can say what the button does |
| 59 | P2 | Track / principal / timeline | 02-core.js, 05-public.js, 07-staff.js | `'સબમિટ'` (ENQ_STEPS, track steps, timeline) | `'અરજી મળી'` | Plain Gujarati, and says what happened |
| 60 | P2 | Hiring board (principal, clerk) | 02-core.js | `['shortlist', 'શોર્ટલિસ્ટ']` · `['offer', 'ઓફર લેટર']` | `['shortlist', 'પસંદગી યાદી']` · `['offer', 'નિમણૂક પત્ર']` | The offer letter itself already says "નિમણૂક ઓફર" |
| 61 | P2 | Hiring toasts/notify | 07-staff.js | `મંજૂર — આચાર્ય ઓફર લેટર આપશે` · `ઓફર લેટર આપો` | `મંજૂર — આચાર્ય નિમણૂક પત્ર આપશે` · `નિમણૂક પત્ર આપો` | Same as #60 |
| 62 | P2 | Trustee → સંખ્યા અને દાન | 08-office.js | `— પાઇપલાઇન</h2>` | `— અરજીઓની સ્થિતિ</h2>` | Jargon |
| 63 | P3 | Role picker | 04-shell.js | `દરેક ભૂમિકાનો ડેટા એક જ સ્ટોરમાં જોડાયેલો છે` | `બધી ભૂમિકાનો ડેટા એક જ જગ્યાએ સચવાય છે` | "સ્ટોર" means shop to most readers |
| 64 | P3 | Role picker title | 04-shell.js | `ડેમો લૉગિન — ભૂમિકા પસંદ કરો` | `ડેમો — કોના તરીકે જોવું છે?` | Warmer and plainer (optional) |

### 3d. Time format (parents and children)

| # | P | Screen | File | Current (exact) | Corrected | Reason |
|---|---|---|---|---|---|---|
| 65 | P1 | Public home "આજે", parent | 03-seed.js | `'શાળા ચાલુ ૧૦:૩૦–૧૭:૦૦'` | `'શાળા ચાલુ: સવારે ૧૦:૩૦ થી સાંજે ૫:૦૦'` | Parents do not read 24-hour time |
| 66 | P1 | Public FAQ | 05-public.js | `'સોમ–શુક્ર ૧૦:૩૦ થી ૧૭:૦૦;` | `'સોમ–શુક્ર સવારે ૧૦:૩૦ થી સાંજે ૫:૦૦;` | Same as #65 |
| 67 | P1 | Parent → સ્કૂલ વાન | 06-family.js | `સવારે આશરે ${gu('09:57')} · સાંજે આશરે ${gu('17:33')}` | `સવારે આશરે ${gu('9:57')} · સાંજે આશરે ${gu('5:33')}` | "સાંજે ૧૭:૩૩" contradicts itself, and the line above already uses 12-hour time |
| 68 | P2 | Student timetable, parent timeline, "૧૫:૫૪ વાગ્યે ભરી" | 06-family.js (`ttHtml`, timeline), 07-staff.js | `fmtTime` output such as `૧૩:૦૦–૧૩:૪૦`, `૧૭:૦૦`, `૧૫:૫૪ વાગ્યે` | Add `fmtTime12(s)` → `બપોરે ૧:૦૦`, `સાંજે ૫:૦૦`; use it on the student, parent and public screens | Keep 24-hour time in receipts, logs and the day book |

### 3e. Data and display issues spotted while reading the copy (outside copy scope; for the developer)

- **Parent → રજા અરજી:** the history reads `૨૮/૧૦/૨૦૨૬ – ૧૯/૧૧/૨૦૨૬`, which looks like 23 days even though the form says "વધુમાં વધુ ૧૫ દિવસ". The seed takes two school days on either side of the Diwali vacation (`03-seed.js`, `leaveDays = [days[22], days[23]]`). Either pick two adjacent dates or show "(૨ શાળા દિવસ)".
- **The trustee overdue totals disagree**: Finance shows `બાકી (મુદત વીતી) ₹૩,૯૬,૬૨૭ · ૭૧ વિદ્યાર્થી`, but Defaulters shows `કુલ ૭૧ ₹૪,૦૦,૫૮૭`.
- **Teacher counts:** the read status says `શિક્ષકો: વાંચ્યું ૦ / ૧૯`, while the home page says "૨૦ શિક્ષકો". If the principal is excluded on purpose, label it "(આચાર્ય સિવાય)".
- **Track page:** the future step "પ્રવેશ નિશ્ચિત / …" already shows the date `૦૧/૧૨/૨૦૨૬`. Show "—" until it happens.
- **Enquiry success screen:** it shows both `નંબર કૉપી કરો` and `કૉપી કરો` (from `waPair`). Keep one.

---

## 4. Microcopy improvements

### Buttons
| Where | File | Now | Suggested |
|---|---|---|---|
| Student homework card | 06-family.js | `પૂર્ણ કર્યું` | `થઈ ગયું ✓` (child-friendly) |
| Student homework (undo) | 06-family.js | `પૂર્ણ નિશાની હટાવો` | `હજી બાકી છે` |
| Bell dialog | 04-shell.js | `બધી વાંચી` | `બધા વાંચેલા ગણો` |
| Grade bands | 07-staff.js | `મૂળ સેટિંગ` | `મૂળ પ્રમાણે કરો` |
| Teacher homework | 07-staff.js | `પ્રકાશિત કરો` (homework form) | `ગૃહકાર્ય મોકલો` (keep "પ્રકાશિત કરો" for notices) |
| Marks table row | 07-staff.js | `પત્રક` | `પ્રગતિ પત્રક` |
| Parent homework | 06-family.js | `વાલીએ જોયું` | `મેં જોયું ✓` (the parent is the one tapping) |
| Teacher leaves / principal concessions (heading) | 07-staff.js | `નિર્ણય લીધેલી` | `નિર્ણય થઈ ગયેલી અરજીઓ` |
| Notices | 07-staff.js | `ઉપર પિન કરો` | `સૌથી ઉપર રાખો` |
| Principal → સ્ટાફ | 07-staff.js | `જગ્યા જાહેર કરો` | fine, keep |

### Empty states (currently correct but terse; make them reassuring)
| File | Now | Suggested |
|---|---|---|
| 07-staff.js / 08-office.js | `કોઈ નથી.` / `હજી કોઈ નથી.` | name the thing: `હજી કોઈ ઉમેદવાર મંજૂર થયા નથી.` / `હજી કોઈ ઓડિટ નોંધ નથી.` |
| 06-family.js (van) | `આપનું બાળક શાળાની વાનમાં આવતું નથી.` | `આપનું બાળક શાળાની વાનમાં આવતું નથી. વાન જોઈએ તો કચેરીમાં વાત કરો.` |
| 05-public.js (careers) | `હાલ કોઈ જગ્યા ખુલ્લી નથી.` | `હાલ કોઈ જગ્યા ખુલ્લી નથી — નવી જગ્યા અહીં જાહેર થશે.` |
| 06-family.js (student) | `બધું ગૃહકાર્ય પૂર્ણ! શાબાશ ⭐` | keep (good) |
| 04-shell.js (palette) | `કંઈ મળ્યું નથી` | `કંઈ મળ્યું નથી — બીજો શબ્દ લખી જુઓ.` |

### Form errors
| File | Now | Suggested |
|---|---|---|
| 05-public.js (enquiry gender) | `પસંદ કરો.` | `છોકરો કે છોકરી પસંદ કરો.` |
| 05-public.js (careers TET) | `પસંદ કરો.` | `TET / TAT સ્થિતિ પસંદ કરો.` |
| 05-public.js (careers) | `આ માહિતી જરૂરી છે.` (×4) | name the field: `પૂરું નામ લખો.`, `લાયકાત લખો.`, `વિષય લખો.`, `ટૂંકો રિઝ્યુમે લખો.` |
| 08-office.js (add student) | `જરૂરી.` | `આ ખાનું ભરો.` |
| 08-office.js (add student) | `સાચો ૧૦ અંકનો નંબર.` | `સાચો ૧૦ અંકનો મોબાઇલ નંબર લખો.` |
| 07-staff.js | `નામંજૂર માટે ટિપ્પણી જરૂરી છે` | `નામંજૂર કરવાનું કારણ લખો — વાલીને દેખાશે.` |
| 07-staff.js | `કારણ જરૂરી છે` / `કારણ લખવું જરૂરી છે` | use one: `કારણ લખો.` |

### Toasts
| File | Now | Suggested |
|---|---|---|
| 07-staff.js | `પોલીસ વેરિફિકેશન અને આચારસંહિતા પહેલાં` | `પહેલાં પોલીસ વેરિફિકેશન અને આચારસંહિતા પર સહી — બંને ટિક કરો.` (the sentence was incomplete) |
| 08-office.js | `` `ઉમેર્યા · GR નં. ${gu(gr)}` `` | `` `વિદ્યાર્થી ઉમેરાયો · GR નં. ${gu(gr)}` `` |
| 07-staff.js | `ન વાંચનારને ડેમો SMS યાદી મોકલી` | `ન વાંચનાર વાલીઓને યાદ-સંદેશ મોકલ્યો (ડેમો SMS)` |
| 07-staff.js | `` v.status === 'open' ? … : 'જગ્યા બંધ' `` | `'જગ્યા બંધ કરી'` |
| 07-staff.js | `સુધારો સચવાયો` | fine |
| 07-staff.js | `ધો. ૫-અની હાજરી પૂરી થઈ — આચાર્યના ડૅશબોર્ડમાં દેખાય છે` | `ધો. ૫-અની હાજરી સચવાઈ — આચાર્યને દેખાય છે` |
| 04-shell.js | `કોપી થયું` / `કોપી ન થયું — જાતે પસંદ કરો` | `કૉપી થયું` / `કૉપી ન થયું — લખાણ પસંદ કરી જાતે કૉપી કરો` |
| 04-shell.js | `` `હવે આપ ${…} તરીકે છો · N નવી સૂચના` `` | `` `હવે આપ ${…} તરીકે છો · N નવા સંદેશ` `` (see #48) |
| 06-family.js | `શાબાશ! ⭐ સ્ટાર મળ્યો` | keep (good) |

### Other plain-language rewrites (P3)
| File | Now | Suggested |
|---|---|---|
| 06-family.js | `પૂર્ણ કરો એટલે ટિક કરો — શિક્ષક અને મમ્મીને ખબર પડશે.` | `કામ પૂરું થાય એટલે ટિક કરો — શિક્ષક અને ઘરે ખબર પડશે.` (not every child's carer is "mummy") |
| 07-staff.js | `રાહત માત્ર શિક્ષણ ફીમાં — બાકી હપ્તાઓમાં સમાયોજિત થાય છે.` | `રાહત માત્ર શિક્ષણ ફીમાં — બાકી હપ્તામાંથી એટલી રકમ ઓછી થાય છે.` |
| 08-office.js | `ફી ₹૦ — દરેક ફી પ્રકાર માફ` | `ફી ₹૦ — બધી ફી માફ` |
| 06-family.js | `મુદત ${…}` (fee cards) | `છેલ્લી તારીખ ${…}` |
| 06-family.js | parent home `આજે: હાજરી હજી ભરાઈ નથી` | `આજની હાજરી હજી પુરાઈ નથી` |
| 06-family.js (calendar legend) | `ર = રજા (અરજી મંજૂર)` | keep (clear) |
| 05-public.js | `અનુભવી, TET/TAT પાસ, ગુજરાતી માધ્યમમાં ભણાવવાનો પ્રેમ.` | `અનુભવી, TET/TAT પાસ, ગુજરાતી માધ્યમમાં ભણાવવાનો પ્રેમ ધરાવતા શિક્ષકો.` |

### English (EN switch) and mixed-language labels
The EN switch translates only the nav, the page titles and the role names (`L()`, `VIEWS[].en`). Everything else stays Gujarati. Recommendations:
1. **Say so:** change the toggle's `aria-label` and title from `ભાષા` to `ભાષા (EN: મેનુ અને શીર્ષક જ)`, or show a one-line note in EN mode: "English: menus and page titles only; content stays in Gujarati."
2. **Translate the shell strings, which are few and frequently seen** (04-shell.js): the subbar `ભૂમિકા:` → Role, `ડેમો મોડ` → Demo mode, `ભૂમિકા બદલો` → Switch role, the role-picker title and intro, the footer buttons, and the document-title suffix `આનંદવન પ્રાથમિક શાળા (ડેમો)` → `Anandvan Primary School (demo)`. Today EN shows "ભૂમિકા: Parent · ગીતાબેન પટેલ" and "Home · આનંદવન પ્રાથમિક શાળા (ડેમો)".
3. **Make nav and title pairs match** (04-shell.js NAV vs `VIEWS[].en`): `Admission` / `Admission enquiry` → both **Admission enquiry**; `Track` / `Track application` → **Track application**; `Leave` / `Leave request` → **Leave request**; `Hiring docs` / `Hiring documents` → **Hiring documents**; `Enrolment` / `Enrolment & donations` → **Enrolment & donations**; `RTE` / `RTE register` / `RTE reimbursement` → keep the long forms as titles; `Marks` (Gujarati says "ગુણ અને પરિણામ") → **Marks & results**; principal `Today` → **Today at a glance**; trustee `Finance` → **Finance overview**.
4. **Tone:** `Defaulters` → **Fees overdue** (it is a trustee-only screen, but the softer word costs nothing). `Concessions` → **Fee concessions**. `portal` in `Parent portal` is fine.
5. **Mixed labels to keep as they are** (parents know them): GR, LC, RTE, UPI, SMS, WhatsApp, TET/TAT, UDISE+, EWS/SEBC, CSV (clerk only), `Lesson 4` (an English-subject homework title), `Tab / Enter` (teacher only). Mixed labels to change: `VPA`, `UPI ref`, `k`, raw `enquiry`/`homework`/`system`, `(Undo)`, `સબમિટ`, `ડૅશબોર્ડ`, `ટ્રૅક`, `પાઇપલાઇન`, `શોર્ટલિસ્ટ`, `ઓફર લેટર` (see 3c).
6. **The fixed English disclaimer in the footer** ("This is a fictional demo; all people, numbers and donors are invented.") is fine to keep in both modes.

---

## 5. Amount-in-words test results

Called on the live page with `page.evaluate(() => [money(n), rupeeWords(n)])`. The receipt prints the same output after `અંકે:`. I checked this against the parent receipt AVR/૨૦૨૬-૨૭/૦૨૩૨, which printed `અંકે: ચાર હજાર ત્રણસો નેવું રૂપિયા પૂરા` for ₹૪,૩૯૦.

| Amount | `money()` | `rupeeWords()` (actual) | Verdict | Expected |
|---|---|---|---|---|
| ₹1 | ₹૧ | એક રૂપિયા પૂરા | **Fix** | એક રૂપિયો પૂરો (fix #6) |
| ₹15 | ₹૧૫ | પંદર રૂપિયા પૂરા | Correct | |
| ₹100 | ₹૧૦૦ | એકસો રૂપિયા પૂરા | Correct | |
| ₹1,033 | ₹૧,૦૩૩ | એક હજાર તેત્રીસ રૂપિયા પૂરા | Correct | |
| ₹27,967 | ₹૨૭,૯૬૭ | સત્તાવીસ હજાર નવસો સડસઠ રૂપિયા પૂરા | Correct | |
| ₹1,00,000 | ₹૧,૦૦,૦૦૦ | એક લાખ રૂપિયા પૂરા | Correct | |
| ₹12,34,567 | ₹૧૨,૩૪,૫૬૭ | બાર લાખ ચોત્રીસ હજાર પાંચસો સડસઠ રૂપિયા પૂરા | Correct | |
| *extra* ₹0 | ₹૦ | શૂન્ય રૂપિયા પૂરા | OK | (edge case) |
| *extra* ₹23 | ₹૨૩ | તેવીસ રૂપિયા પૂરા | **Fix** | ત્રેવીસ રૂપિયા પૂરા (fix #5). This affects every amount ending in 23 (₹1,023, ₹23,000 …) |
| *extra* ₹72 | ₹૭૨ | બોતેર રૂપિયા પૂરા | Acceptable | Many dictionaries print બોંતેર (with anusvara); consider બોંતેર / તોંતેર / છોંતેર for 72/73/76 |
| *extra* ₹101 | ₹૧૦૧ | એકસો એક રૂપિયા પૂરા | Correct | |
| *extra* ₹200 | ₹૨૦૦ | બસો રૂપિયા પૂરા | Correct | (special case handled) |
| *extra* ₹999 | ₹૯૯૯ | નવસો નવ્વાણું રૂપિયા પૂરા | Correct | |
| *extra* ₹99,99,999 | ₹૯૯,૯૯,૯૯૯ | નવ્વાણું લાખ નવ્વાણું હજાર નવસો નવ્વાણું રૂપિયા પૂરા | Correct | |
| *extra* ₹1,00,00,000 | ₹૧,૦૦,૦૦,૦૦૦ | એક કરોડ રૂપિયા પૂરા | Correct | |

**Number-word table (`W99` in 02-core.js):** I reviewed all 100 words. The only definite error is 23 (તેવીસ → **ત્રેવીસ**). The other spellings are accepted forms. Optional dictionary-style forms are બોંતેર (72), તોંતેર (73), છોંતેર (76) and સિત્તોતેર (77).
**Paise:** `numToGujaratiWords` floors the value, so ₹10.50 becomes "દસ રૂપિયા પૂરા". That is fine while every fee is in whole rupees. If paise are ever possible, add "અને પચાસ પૈસા".

**Date in words (`dateWords`, LC and bonafide):** `2016-08-21` → "એકવીસ ઓગસ્ટ બે હજાર સોળ"; `2015-07-01` → "એક જુલાઈ બે હજાર પંદર"; `2000-12-31` → "એકત્રીસ ડિસેમ્બર બે હજાર". All three are correct. Optionally use the ordinal "પહેલી" for day 1 ("પહેલી જુલાઈ"), which is the more natural spoken form on certificates.
**Date and currency formats:** `fmtDate` gives `૨૧/૦૮/૨૦૧૬` (correct, with Gujarati digits). `fmtLong` gives `૨૧ ઓગસ્ટ ૨૦૧૬, રવિવાર` (correct). `money` uses the ₹ prefix, no space, and Indian grouping (correct).

---

## Top 10 fixes (in order)
1. **Document status gender:** `'✓ મળ્યું'` → `'✓ જમા'`, and `'લાગુ નથી'` → `'આપ્યું નથી (ફરજિયાત નથી)'` (07-staff.js).
2. **Gender vs caste:** relabel the gender fields `જાતિ` → `લિંગ`, and the register column `વર્ગ` → `સામાજિક વર્ગ` (05-public.js, 08-office.js).
3. **Board name:** `ગુજરાત માધ્યમિક અને ઉચ્ચતર માધ્યમિક શિક્ષણ બોર્ડ (GSEB) અભ્યાસક્રમ` → `ગુજરાત રાજ્યનો અભ્યાસક્રમ (GCERT / પાઠ્યપુસ્તક મંડળ)` (05-public.js).
4. **Number words:** `તેવીસ` → `ત્રેવીસ`, and ₹1 → `એક રૂપિયો પૂરો` (02-core.js).
5. **Approve/reject pair:** `અસ્વીકાર` → `નામંજૂર` and `રાહ યાદી` → `પ્રતીક્ષા યાદી` across ENQ_LABEL, JOB_LABEL, buttons, track and toasts (02-core.js, 07-staff.js, 05-public.js).
6. **Plural agreement:** `વાલીએ હજી વાંચ્યું નથી` → `વાલીઓએ…` (07-staff.js), and `કસોટી કે ઇન્ટરવ્યૂ લેવાતો નથી` → `લેવાતાં નથી` (05-public.js).
7. **Time on parent and child screens:** use 12-hour time with સવારે/બપોરે/સાંજે ("સાંજે આશરે ૧૭:૩૩" → "સાંજે આશરે ૫:૩૩"; "૧૦:૩૦–૧૭:૦૦" → "સવારે ૧૦:૩૦ થી સાંજે ૫:૦૦") (03-seed.js, 05-public.js, 06-family.js).
8. **English leaks:** `VPA` → `UPI ID`, `૮૫૨k` → `₹૮.૫ લાખ`, raw SMS trigger codes → Gujarati, `સબમિટ`/`(Undo)`/`ડૅશબોર્ડ`/`ટ્રૅક`/`પાઇપલાઇન`/`શોર્ટલિસ્ટ`/`ઓફર લેટર` → Gujarati equivalents (06-family.js, 08-office.js, 04-shell.js, 07-staff.js, 02-core.js).
9. **Certificates:** LC `કયા ધોરણમાં અભ્યાસ કરતા` → `…કરતા હતા`, `આપ્યા તારીખ` → `પ્રમાણપત્ર આપ્યાની તારીખ`, bonafide `</b> માં` → `</b>માં` plus a single parenthetical (08-office.js).
10. **Kakko and notices:** add the missing **ણ** and **ષ**, and fix `ટમેટું` and the duplicate `નળ` (06-family.js). Wrap the seed year labels in `gu()` so notices don't show "2027-28" and "2026-27" in ASCII (03-seed.js). Rename bell "સૂચના" to "સંદેશ" so it doesn't clash with Notices (04-shell.js).
