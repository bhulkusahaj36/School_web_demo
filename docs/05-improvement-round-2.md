# 05 · Improvement round 2: growth, learning outcomes, trustee intelligence, UX critique

Team: market analyst, growth strategist and UX researcher (continuous-improvement team, see 00-plan D5)
Date: 9 December 2026 · Inputs: `00-plan.md`, `01-requirements.md`, `02-innovation.md`, `03-backlog.md`, `05-improvement-round-1.md`, light web research (sources at the end)
Status: proposal for the PM. Nothing here changes `index.html`; the PM moves accepted items into `03-backlog.md`.
Not available at review time: `06-requirements-v1.2.md`, `07-privacy-safety.md` and `index.html`. The folder was checked twice on 9 December 2026 and none of the three existed yet. §5 is therefore a **pre-build critique of the specified screens**, and each item comes with a Playwright check so QA can confirm it once the build exists.

> **Ground rules for every idea in this document**
> - **Fictional only.** Every person, testimonial, alumnus, peer school, figure and number is invented. Phone numbers use only `90000 00xxx`, shown as `૯૦૦૦૦ ૦૦xxx (ડેમો)`. Emails use `.example`.
> - **Government material is "ready to copy" only and carries a ડેમો chip.** This covers NIPUN Bharat alignment, HPC style, FRC fee proposals and anything to do with RTE. We never claim integration with, or approval by, a government body.
> - **No theme toggle.** No idea here changes colours. The admission-season mode in R2-14 changes *content*, not the palette.
> - **RTE status is never visible to peers.** Testimonials, referrals, results, the FLN tracker, the HPC card and home cards never show, filter by or hint at RTE status. Every aggregate on a public page has a minimum cell size of 5 children, and smaller groups show "—".
> - The school is **Std 1–8, Gujarati medium, private unaided**. There is no Balvatika (D3) and no PM POSHAN.

---

## 0. Summary for the PM (one screen)

- **Round 1 made the portal calm and trustworthy for *current* families. Round 2 is about the families who have not joined yet, and about proving that children learn.** A private unaided school in a tier-3 town lives or dies by its Std 1 intake each January to April. Today the public site is a brochure: it collects an enquiry and then goes silent.
- **The key insight: in Visnagar, the competitor is not another portal. It is the parent's fear.** Parents ask four things: *Will my child learn English? Are the results good? Is my child safe? What will it really cost over 8 years?* The English-medium school next door answers these with a label. **We can answer them with evidence the portal already holds**: English periods from the timetable, reading levels from the FLN tracker, the pickup and gate log, and the full 8-year fee total. Evidence beats labels, and only a school that runs its operations on the same system can show it.
- **30 new ideas** are in §2. None repeats round 1; the novelty check is in §2.6.
- **Top 8 for v1.3** (specs in §3):
  1. Fee transparency calculator ("કુલ ખર્ચ કેટલો?")
  2. Open-day booking ("શાળા જોવા આવો")
  3. Admission-season funnel with lost reasons and follow-ups ("પ્રવેશ યાત્રા")
  4. Parent-worry cards backed by live evidence ("વાલીઓની ચિંતા, અમારો જવાબ")
  5. Parent referral with a non-monetary thank-you ("મિત્રને આમંત્રણ")
  6. FLN tracker for Std 1–3 ("પાયાનું વાંચન-ગણન", NIPUN-aligned, ડેમો)
  7. Home-learning activity cards ("ઘરે ૧૦ મિનિટ"), driven by the FLN tracker
  8. Class capacity planner with honest "seats available" ("બેઠક આયોજન")
- **Next in line** (round 3 or v1.4): HPC-style holistic progress card (R2-18), virtual school tour (R2-03), fee-pricing scenarios (R2-24), teacher-retention radar (R2-23).
- **Four spec defects to fix before the build** (from §5): Balvatika still appears in PUB-01, PUB-10, the seed enquiries and the section table; the font lists in NFR-02 and 02 §4.4 conflict; there is no tap-to-call on mobile; and the 9-field enquiry form is too long for the visitor persona (P1).

---

## 1. Market scan for round 2: admissions in a tier-3 Gujarat town

### 1.1 How a Visnagar family chooses a primary school (synthesis)

| Stage | What the parent does | Where they look | What usually goes wrong |
|---|---|---|---|
| **Awareness** (Oct–Jan) | Hears names from relatives, neighbours, the van driver, and WhatsApp forwards of admission banners | WhatsApp, word of mouth, banners at ચાર રસ્તા, Google Maps search "school near me" | The school's own site is out of date or English-only; the banner has a phone number that nobody answers after 2 pm |
| **Consideration** (Jan–Mar) | Visits 2–4 schools, asks about fees, van, English and results | The school office, the gate, other parents at pickup time | Fees are told verbally and differ between visits; there is no structured visit; "English" is asserted, not shown |
| **Decision** (Feb–Apr) | Compares total cost against perceived quality; checks recognition and safety | Family discussion, one trusted relative | Hidden extras surface late (uniform, books, "development fund"); trust breaks |
| **Admission** (Apr–Jun) | Documents, fee instalment 1, uniform | The clerk's counter | Document running around; the child's first-day anxiety |
| **Advocacy** (year-round) | Recommends, or warns others | WhatsApp, the temple, the dairy, relatives | No structured way to turn happy parents into referrals |

**What we found in research (2025–26):**
- Rising aspiration and the perceived link between English and jobs push families towards private English-medium schools. However, an India-wide study reported a "huge mismatch" between low-fee private schools' English-medium *claims* and what actually happens in the classroom. **Claims without evidence are a credibility risk**, and that is an opening for an honest Gujarati-medium school.
- Cost anxiety is real: reporting from other states describes admission charges of tens of thousands of rupees justified by an "English-medium" label. Gujarat parents have also asked schools to confirm their recognition and registration status before paying.
- Gujarati-medium schools still took the larger share of RTE admissions in a recent Gujarat round (about 48,000 against about 37,000 for English medium). Demand exists. It needs reassurance, not conversion.
- NIPUN Bharat sets end-of-grade foundational targets (Grade 2: read with meaning at about 45–60 words per minute; Grade 3: at least 60 words per minute correctly; numeracy up to 99, 999 and 9999 across Grades 1–3, with simple multiplication by Grade 3). A private school that *shows* these outcomes for its own children has a marketing asset no brochure has.

### 1.2 Gap matrix for round 2

Legend: ● strong · ◐ partial · ○ absent. "Anandvan" means v1 plus the planned v1.1 and v1.2 items.

| Capability | National ERP suites | Small-school sites | Anandvan v1–v1.2 | Opportunity |
|---|---|---|---|---|
| Enquiry capture and tracking | ● (English CRM) | ◐ (contact form) | ● | Ahead |
| Funnel analytics: source, stage conversion, lost reasons | ◐ (CRM add-on) | ○ | ○ (pipeline count only, TRU-04) | **R2-01, R2-12, R2-26** |
| Visit or open-day booking | ◐ | ○ | ○ | **R2-02** |
| Total-cost transparency (8-year view, "what we don't charge") | ○ | ○ (fee PDF at best) | ◐ (fee table on About) | **R2-04** |
| Evidence-based answers to parent worries | ○ | ○ | ○ | **R2-05, R2-06, R2-13** |
| Referral programme | ◐ (cash rewards) | ○ | ○ | **R2-08** (non-monetary) |
| Testimonials with consent workflow | ○ | ◐ (static quotes) | ○ | **R2-07** |
| Local Gujarati SEO | ○ | ○ | ○ | **R2-09** |
| FLN tracking for Std 1–3 | ◐ (LMS assessments) | ○ | ○ (marks and grades only) | **R2-15, R2-16** |
| Home-learning loop with the parent | ◐ (content apps) | ○ | ◐ (homework flow) | **R2-17** |
| Holistic progress card | ◐ (HPC templates) | ○ | ◐ (report card plus R1-11 remarks) | **R2-18** |
| Capacity and intake planning | ○ | ○ | ○ | **R2-25** |
| Fee-pricing scenarios with affordability | ○ | ○ | ◐ (R1-27 cash timing only) | **R2-24** |
| Teacher retention analytics | ◐ (HR module) | ○ | ◐ (WF-8 recruitment) | **R2-23** |

---

## 2. New ideas (30)

Format: **ID · name · role(s)**, then *Problem*, *How it works in the demo*, and **Impact** (1–5) · **Effort** (S/M/L) · **Wow** (the moment that makes a demo audience lean in).

### 2.1 Growth: the public website as a sales tool

**R2-01 · પ્રવેશ યાત્રા: admission-season funnel board · principal, trustee**
- *Problem:* The trust learns how many children joined only in June, too late to act. Nobody knows which stage loses families.
- *How:* A funnel for 2027-28 runs visit → enquiry → open-day attended → documents → admitted. It shows counts and stage-to-stage conversion, the source of each enquiry, lost reasons, a weekly target line against actual, and the paid seats left. It is built from existing enquiries plus the new fields in §3.3.
- **Impact 5 · Effort M · Wow:** the funnel narrows live when the presenter admits an enquiry in the clerk portal.

**R2-02 · શાળા જોવા આવો: open-day booking · visitor, clerk, principal**
- *Problem:* Parents turn up at random times, see a closed office or a class in the middle of an exam, and leave unimpressed.
- *How:* Saturday open-day slots with a capacity per slot. Booking issues a token `ANV-VIS-xxxx` and WhatsApp-ready reminder text. The clerk checks families in, the visit becomes a funnel stage, and after the visit a one-question "શું ગમ્યું?" feedback chip set is collected.
- **Impact 5 · Effort M · Wow:** "૩ જગ્યા બાકી" (3 places left) on a real slot changes to 2 as you book.

**R2-03 · ચાલો શાળામાં ફરીએ: virtual school tour · visitor**
- *Problem:* Photos are heavy (NFR-03 bans raster images), and a village parent may not visit before deciding.
- *How:* A hand-drawn SVG campus map with 9 hotspots: gate with CCTV, prayer ground, Std 1 classroom, library, computer room, RO water, separate girls' and boys' toilets, playground and the office. Each hotspot has a 2-line caption, a "what happens here" time ("૧૦:૩૦ પ્રાર્થના") and a read-aloud button. A "Std 1 નો એક દિવસ" mode walks the hotspots in timetable order with a moving dot. It works with arrow keys and has a list view for screen readers.
- **Impact 4 · Effort M · Wow:** the dot walks the child's day across the map in about 20 seconds, at under 15 KB of SVG.

**R2-04 · કુલ ખર્ચ કેટલો?: fee transparency calculator · visitor, parent**
- *Problem:* Fee anxiety and late surprises break trust; the fee table on the About page is static and wide.
- *How:* The parent picks a standard, a van zone and whether there is a sibling. The calculator shows the year total, the 3 instalments with due dates and an 8-year total (Std 1→8 at today's fees, labelled as not a promise), plus a "આ અમે લેતા નથી" (what we do not charge) list. Detail in §3.1.
- **Impact 5 · Effort S · Wow:** the "આઠ વર્ષનો કુલ ખર્ચ" (8-year total) appears in Gujarati words with nothing hidden.

**R2-05 · વાલીઓની ચિંતા, અમારો જવાબ: parent-worry cards with live evidence · visitor**
- *Problem:* Parents' four worries (English, results, safety, cost) are answered with slogans everywhere.
- *How:* Four cards. Each one states the worry honestly, gives our answer and shows **one live number from the system**: English periods per week from the timetable, the share of Std 3 children at reading level 4+ from FLN, the share of pickups through an authorised list or gate pass (R1-15), and the 8-year cost from R2-04. Each card has a "કેવી રીતે ગણ્યું?" (how is this calculated?) popover. Detail in §3.4.
- **Impact 5 · Effort M · Wow:** "આ આંકડો આજના ડેટામાંથી છે" (this number comes from today's data). Change a timetable period and the English card updates.

**R2-06 · અંગ્રેજી પણ, ગુજરાતી સાથે: visible English exposure · student, parent, visitor**
- *Problem:* A Gujarati-medium school's biggest objection is "my child won't speak English".
- *How:* A per-standard English "can-do" ladder ("I can say my name and class", "I can read a 3-letter word", "I can ask for water politely"), a bilingual word of the day on the home page and in the student portal with Gujarati meaning and read-aloud, and a weekly English-minutes counter per class taken from the timetable. Parents see their child's can-do ticks. The public page shows the ladder and class-level percentages, with the 5-child minimum rule.
- **Impact 4 · Effort M · Wow:** the word of the day is pronounced in both languages, and the ladder shows what an 8-year Gujarati-medium child *can* do in English.

**R2-07 · વાલીઓ કહે છે: consented testimonials · parent, principal, visitor**
- *Problem:* Static quotes look fake, and real ones need consent.
- *How:* In the parent portal, "શાળા વિશે બે શબ્દો" (a few words about the school) offers a 280-character text box, a consent checkbox and a display choice of either "first name + standard" or "anonymous parent". The principal approves or rejects it (a bell item). Approved items rotate on the home page with a "કાલ્પનિક ડેમો" chip. Withdrawing consent removes the item at once. It never shows surname, section, photo or any category.
- **Impact 4 · Effort S · Wow:** the presenter writes a testimonial as ગીતાબેન, approves it as the principal, and sees it on the home page within 10 seconds.

**R2-08 · મિત્રને આમંત્રણ: parent referral · parent, clerk, trustee**
- *Problem:* Word of mouth is the strongest channel and is completely untracked.
- *How:* A parent gets a code `ANV-REF-xxxx` and WhatsApp-ready invitation text (sent with no phone number). The enquiry form gains "કોના દ્વારા જાણ્યું?" and an optional code. When the referred child is admitted, the parent gets a **non-monetary** thank-you: a certificate and a library book dedicated in the family's name. Detail in §3.5.
- **Impact 4 · Effort S · Wow:** "આપના આમંત્રણથી ૨ પરિવાર જોડાયા 🌱" (2 families joined through your invitation).

**R2-09 · Local SEO in Gujarati · trustee, visitor (invisible plumbing)**
- *Problem:* A Gujarati parent types "વિસનગર ગુજરાતી માધ્યમ શાળા ફી" or "visnagar ni school" and finds nothing useful.
- *How:*
  - A Gujarati `<title>` and meta description.
  - JSON-LD `School` and `FAQPage` with fictional data (the `.example` email and a `90000 00178` phone).
  - A `<noscript>` summary of the key facts so crawlers see content in a hash-routed single page.
  - A "ready to copy" card for a business-listing profile: a 750-character Gujarati description, categories, hours and 10 FAQ answers (ડેમો).
  - A keyword sheet in Gujarati script and in Gujlish.
- **Impact 3 · Effort S · Wow:** a "Google માં આ રીતે દેખાશે" (how it will look in Google) preview card, drawn in CSS and labelled ડેમો.

**R2-10 · આપણા જૂના વિદ્યાર્થીઓ: alumni circle · trustee, visitor, alumni**
- *Problem:* A school founded in 1978 has 45 years of alumni and no visible link to them, which is a lost trust signal and a lost donor base.
- *How:* An alumni sign-up (name, batch year, village, profession category, "how I can help": career talk, library donation, mentoring). A public "where are they now" wall shows 8 fictional cards by profession only (teacher, nurse, dairy co-operative manager, engineer, shop owner). There is an alumni-reunion event type and an alumni line in the donation register (TRU-03).
- **Impact 3 · Effort M · Wow:** a timeline strip "૧૯૭૮ થી ૨૦૨૬" with batch dots.

**R2-11 · ઉનાળુ બાળ મેળો and શનિવાર વાર્તા કલાક: community feeder events · visitor, principal**
- *Problem:* Families with a 4–5 year old have no reason to enter the school before deciding.
- *How:* Bookable community events for *non-students*: a May summer fair and a monthly Saturday story hour for ages 4–7. Booking uses the same slot engine as R2-02. Attendance creates a "warm lead" with the child's expected Std 1 year computed from the DOB with the 1 June rule (no Balvatika).
- **Impact 3 · Effort S (reuses R2-02) · Wow:** "આવતા વર્ષના સંભવિત ધોરણ ૧ પરિવાર: ૧૪" (likely Std 1 families next year: 14) appears in the funnel.

**R2-12 · ફોલો-અપ યાદી: enquiry follow-up and response time · clerk**
- *Problem:* Enquiries go cold. The clerk is overloaded in January, and no one measures how fast families are called back.
- *How:* A daily list of enquiries with no contact for 2 days or more, ordered by age. One-tap Gujarati call script and WhatsApp text. A call-outcome log (ફોન ન લાગ્યો / રસ છે / મુલાકાત નક્કી / બીજી શાળા પસંદ કરી + reason). A "first response time" KPI with a 24-hour target. Lost reasons feed R2-01.
- **Impact 4 · Effort S · Wow:** a red "૩ દિવસથી બાકી" (pending 3 days) chip goes green after one tap.

**R2-13 · પરિણામ ઝલક: honest results page · visitor, principal**
- *Problem:* "Good results" is a slogan; parents of a K-8 school also worry about what happens after Std 8.
- *How:* Aggregated, anonymised outcomes for the year:
  - grade distribution by standard (bands only)
  - reading-level achievement (from R2-16)
  - Std 8 leavers by next-step type (fictional: Gujarati-medium secondary, English-medium secondary, other)
  - district-level prizes (fictional, PUB-11)

  The 5-child minimum rule applies. There is no ranking of children and no toppers' names.
- **Impact 4 · Effort S · Wow:** "આ પાનાં પર કોઈ બાળકનું નામ નથી" (no child's name on this page) shown as a feature, not an apology.

**R2-14 · Admission-season mode · visitor, principal**
- *Problem:* From January to April the home page should sell admissions; the rest of the year it should serve current families.
- *How:* Between 1 January and 30 April (the R1-12 demo clock can jump there), the hero swaps to an admission banner. It shows key dates, the next open day with a booking button, and **seats available by standard from R2-25** (never invented scarcity). The palette and layout stay the same; only content changes. Outside the season, a small "પ્રવેશ ૨૦૨૭-૨૮" link remains.
- **Impact 4 · Effort S · Wow:** the demo clock jumps to 15 January and the home page becomes an admission page.

**R2-15 · વર્ગની વાત: weekly public class card · teacher, visitor**
- *Problem:* Public sites go stale, and fresh content is what both parents and search engines reward.
- *How:* Each class teacher posts one weekly card: "આ અઠવાડિયે અમે શીખ્યા…" (this week we learnt), 3 bullets and an optional SVG sticker (leaf, kite, number). There are no child names, faces or marks. The principal approves before publishing. The public "વર્ગની વાત" feed is filterable by standard. Each card takes under 60 seconds to write, using templates.
- **Impact 3 · Effort S · Wow:** a living site with 13 fresh cards a week at almost no effort.

### 2.2 Learning outcomes and home engagement

**R2-16 · પાયાનું વાંચન-ગણન: FLN tracker for Std 1–3 (NIPUN-aligned, ડેમો) · teacher, principal, parent**
- *Problem:* Marks for Std 1–3 say little about whether a child can read or count; parents and trustees cannot see foundational progress.
- *How:* Per-child competency checklists across 3 checkpoints (baseline July, midline November, endline March), a class heatmap and a parent view phrased as "કરી શકે છે / અભ્યાસ ચાલુ" (can do / practising). Detail in §3.6.
- **Impact 5 · Effort L (M if limited to 5-અ-style detailed seed for one class) · Wow:** the heatmap cell turns green as the teacher taps a competency.

**R2-17 · વાંચન સીડી: reading levels and a one-minute fluency check · teacher, student, parent**
- *Problem:* "Reads well" is subjective; library books are not matched to the child.
- *How:*
  - Five levels: અક્ષર (letters), શબ્દ (words), વાક્ય (sentences), ફકરો (paragraph) and વાર્તા (story).
  - For Std 2–5, a 60-second oral reading timer. The teacher taps the words the child misses on a fictional Gujarati passage, and the timer computes correct words per minute.
  - Library books (from the v1.2 library) are tagged by level, and the student sees "તારા માટે ૩ પુસ્તકો" (3 books for you).
- **Impact 4 · Effort M · Wow:** a live words-per-minute counter during the timed reading.

**R2-18 · સર્વાંગી પ્રગતિ પત્રક: HPC-style holistic progress card (ડેમો) · teacher, parent, student**
- *Problem:* PARAKH's HPC asks for self, peer, teacher and parent voices; done by hand, that means more typing for teachers.
- *How:* A 2-page A4 card with:
  - "મારા વિશે": child self-assessment with 3-face icons, from R2-19
  - teacher observations by domain (physical, socio-emotional, cognitive, language, aesthetic), using R1-11 remark-bank phrases
  - "ઘરે મેં જોયું": a parent input of 3 tick-boxes plus one line, entered in the parent portal
  - FLN and reading level, pulled automatically
  - attendance

  It is labelled "HPC શૈલી, ડેમો – સત્તાવાર નમૂનો નથી" (HPC style, demo, not the official format).
- **Impact 5 · Effort L · Wow:** one card that 4 voices filled without anyone retyping.

**R2-19 · મને આજે શું ગમ્યું: weekly self-reflection · student**
- *Problem:* The child's voice is missing from every report.
- *How:* Every Saturday the student portal asks 3 picture questions (😊 😐 😟): "I enjoyed learning", "I helped a friend", "I felt safe". The answers feed the HPC self section. Any 😟 on "safe" twice in a row raises a private, gentle flag to the class teacher only.
- **Impact 3 · Effort S · Wow:** a safety signal from the child's own hands, seen only by the teacher.

**R2-20 · ઘરે ૧૦ મિનિટ: home-learning activity cards · parent, teacher**
- *Problem:* Parents want to help but do not know how, and many read slowly.
- *How:* Every week each Std 1–3 child gets one card aimed at their weakest FLN competency. Cards use household items (rotis for halves, prices at the shop for addition, reading a wedding card aloud). Each has a picture, 3 steps and read-aloud. The parent taps "કર્યું ✓" with an optional 😊/😐. The teacher sees completion per class. Detail in §3.7.
- **Impact 5 · Effort M · Wow:** the card changes when the child's weakest competency changes.

**R2-21 · PTM વાતચીતના ૩ મુદ્દા: PTM conversation starters · teacher, parent**
- *Problem:* PTMs (v1.1 slot booking) drift into marks only.
- *How:* For each booked slot, the system prepares 3 points: one strength (from FLN, the reading level or a remark), one area to practise with a linked home card, and one attendance or homework fact. Both sides see the points before the meeting. The teacher adds one agreed action, which appears in the parent timeline.
- **Impact 4 · Effort S · Wow:** a 5-minute PTM that ends with one written agreement.

**R2-22 · પાછા ફરીએ: vacation bridge · teacher, parent**
- *Problem:* Learning slips over the Diwali and summer vacations.
- *How:* Before a vacation, parents get a printable or shareable 14-day card pack (one 10-minute card a day). After the vacation, the teacher runs a 5-item quick check per child and the system builds a 2-week bridge group list.
- **Impact 3 · Effort M · Wow:** a vacation calendar strip with a tick per day.

### 2.3 Trustee and management intelligence

**R2-23 · શિક્ષક સ્થિરતા: teacher-retention radar · principal, trustee**
- *Problem:* Losing an experienced teacher in a small town costs months, and the trust notices only at the resignation letter.
- *How:*
  - **Trustee view (aggregates only):** tenure distribution, exits in the last 3 years with reasons, months to fill each vacancy (from WF-8) and an estimated replacement cost.
  - **Principal view (individual, private):** gentle risk signals (no increment for 2 years, load above 30 periods a week, long commute, a high share of substitution duty from v1.2) and a "stay conversation" checklist.
  - No signal is shown to the teacher's peers.
- **Impact 4 · Effort M · Wow:** "આ વર્ષે ૦ અણધાર્યા રાજીનામાં" (no unexpected resignations this year) next to the trend.

**R2-24 · ફી દર વિકલ્પો: fee-pricing scenarios · trustee**
- *Problem:* Fee revisions are argued from instinct. R1-27 models cash *timing*; nobody models *price structure*, affordability and the FRC proposal.
- *How:*
  - A per-band price matrix (Std 1–5 and 6–8), a sibling-discount slider and an increase-percentage slider.
  - Outputs: annual revenue (non-RTE students only), per-family burden as a share of 3 fictional household-income bands, estimated attrition from a demo elasticity setting, and break-even against the salary bill.
  - The FRC ceiling field is left for the user to type ("તમે દાખલ કરો – ડેમો"). A "ready to copy" fee-proposal table is labelled ડેમો.
- **Impact 4 · Effort M · Wow:** the affordability bar for the lowest income band turns amber when the increase crosses the threshold the trust has set.

**R2-25 · બેઠક આયોજન: class capacity planner · principal, trustee, clerk**
- *Problem:* Std 1–4 run single divisions of 44–50; one more admission can force a second division (a teacher plus a room), and nobody sees it coming.
- *How:* Capacity per division (setting), current strength, a roll-forward to next year (Std N → N+1 minus expected leavers), Std 1 intake with the RTE share computed and shown **only** to the principal, trustee and clerk, seats available per standard, and a 5-year view with a "second division needed" flag and its cost. Detail in §3.8.
- **Impact 5 · Effort M · Wow:** a flag "૨૦૨૯-૩૦ માં ધોરણ ૩ ને બીજો વર્ગ જોઈશે" (Std 3 will need a second division in 2029-30) with the teacher and room cost.

**R2-26 · પ્રચાર ખર્ચ: marketing spend and cost per admission · trustee**
- *Problem:* Banner printing, newspaper inserts and event costs are spent blind.
- *How:* A small ledger of campaigns (banner, pamphlet, open day, summer fair) with cost and date. The source field on each enquiry links admissions to campaigns. Output: cost per enquiry and cost per admission by channel, with referral shown at ₹0 cash cost.
- **Impact 3 · Effort S · Wow:** "મિત્રને આમંત્રણ: પ્રવેશ દીઠ ખર્ચ ₹૦" (referral: cost per admission ₹0) beside the banner's cost.

**R2-27 · આપણે ક્યાં છીએ?: benchmarking · trustee**
- *Problem:* A trust has no reference point. Is a 92% collection rate good? Is a 23:1 pupil-teacher ratio high?
- *How:* KPIs against two references: our own last 3 years, and a **fictional comparison group** ("સરખામણી જૂથ – કાલ્પનિક, ડેમો") of anonymised peer Gujarati-medium private schools. KPIs: pupil-teacher ratio, fee per student, collection %, average attendance, Std 1→2 retention, staff turnover, enquiry-to-admission conversion. Each metric has a "why it matters" line. No real school is named or implied.
- **Impact 3 · Effort S · Wow:** quartile dots ("આપણે ઉપરના ૨૫%માં") with a clear demo label.

**R2-28 · મંડળ નિર્ણય નોંધ: trust decision log · trustee, principal**
- *Problem:* Monthly meetings decide things (a fee revision, a second division, a teacher hire) that are forgotten by the next meeting.
- *How:* A decision is recorded from any trustee screen (the scenario, plan or approval is attached as a snapshot) with an owner, a due date and a status. The next meeting's printable pack (extending TRU-07) lists open decisions first.
- **Impact 3 · Effort S · Wow:** a "ગયા મહિનાના ૪ નિર્ણય: ૩ પૂર્ણ" (last month's 4 decisions: 3 done) strip.

### 2.4 Retention and transitions (growth from existing families)

**R2-29 · નાના ભાઈ-બહેનની નોંધ: sibling pre-registration · parent, clerk**
- *Problem:* Existing families' younger children are the most likely Std 1 admissions, and they are invisible until January.
- *How:* In the parent portal, "નાના ભાઈ/બહેન માટે નોંધ કરો" asks for the name and DOB. The system computes the eligible year with the 1 June rule and creates a warm lead in the funnel for that year. The parent sees the year in which to apply. This is information only and gives no seat guarantee; RTE seats are never involved.
- **Impact 4 · Effort S · Wow:** the capacity planner's Std 1 forecast for 2028-29 updates the moment a sibling is noted.

**R2-30 · ધોરણ ૮ પછી શું?: Std 8 transition guide · parent (Std 7–8), clerk**
- *Problem:* Because the school ends at Std 8, parents worry about the next step and sometimes leave at Std 5 or 6 for a K-12 school.
- *How:* A Std 7–8 parent page with:
  - a timeline (when to apply for Std 9, when to request the LC)
  - a document checklist
  - next-step types (no real school names)
  - an alumni talk from R2-10

  The clerk gets an "LC requests expected" forecast for April.
- **Impact 3 · Effort S · Wow:** "આપના બાળકનું LC ક્યારે તૈયાર થશે" (when your child's LC will be ready), with a date.

### 2.5 Scoreboard

| # | Idea | Primary role | Impact | Effort | Wow (short) | Pick |
|---|---|---|---|---|---|---|
| R2-01 | પ્રવેશ યાત્રા funnel | Principal, trustee | 5 | M | Funnel narrows live | ★3 |
| R2-02 | Open-day booking | Visitor, clerk | 5 | M | Places left drop | ★2 |
| R2-03 | Virtual tour | Visitor | 4 | M | Dot walks a Std 1 day | Next |
| R2-04 | Fee calculator | Visitor, parent | 5 | S | 8-year total in words | ★1 |
| R2-05 | Worry cards with evidence | Visitor | 5 | M | Live number per worry | ★4 |
| R2-06 | English exposure | Student, parent | 4 | M | Bilingual word, can-do ladder | Feeds ★4 |
| R2-07 | Consented testimonials | Parent, principal | 4 | S | Write → approve → live | Quick win |
| R2-08 | Parent referral | Parent, clerk | 4 | S | "2 families joined" | ★5 |
| R2-09 | Gujarati local SEO | Trustee | 3 | S | Search preview | Quick win |
| R2-10 | Alumni circle | Trustee | 3 | M | 1978→2026 strip | |
| R2-11 | Community feeder events | Visitor | 3 | S | Warm-lead count | With ★2 |
| R2-12 | Follow-up list and response time | Clerk | 4 | S | Red → green chip | In ★3 |
| R2-13 | Honest results page | Visitor | 4 | S | No child named | |
| R2-14 | Admission-season mode | Visitor | 4 | S | Home flips on 15 Jan | With ★8 |
| R2-15 | વર્ગની વાત weekly card | Teacher | 3 | S | Living site | |
| R2-16 | FLN tracker Std 1–3 | Teacher, parent | 5 | L→M | Heatmap turns green | ★6 |
| R2-17 | Reading levels and fluency timer | Teacher | 4 | M | Live wpm | Next |
| R2-18 | HPC-style card | Teacher, parent | 5 | L | 4 voices, no retyping | Next |
| R2-19 | Weekly self-reflection | Student | 3 | S | Safety signal | With R2-18 |
| R2-20 | ઘરે ૧૦ મિનિટ cards | Parent | 5 | M | Card follows the gap | ★7 |
| R2-21 | PTM talking points | Teacher, parent | 4 | S | One written agreement | |
| R2-22 | Vacation bridge | Teacher, parent | 3 | M | Daily tick strip | |
| R2-23 | Teacher-retention radar | Principal, trustee | 4 | M | Zero surprise exits | Next |
| R2-24 | Fee-pricing scenarios | Trustee | 4 | M | Affordability turns amber | Next |
| R2-25 | Capacity planner | Principal, trustee | 5 | M | "Second division in 2029-30" | ★8 |
| R2-26 | Cost per admission | Trustee | 3 | S | Referral ₹0 | |
| R2-27 | Benchmarking | Trustee | 3 | S | Quartile dots | |
| R2-28 | Decision log | Trustee | 3 | S | 3 of 4 done | |
| R2-29 | Sibling pre-registration | Parent | 4 | S | Forecast updates | Quick win |
| R2-30 | Std 8 transition guide | Parent | 3 | S | LC-ready date | |

**Selection logic.** Score = impact × effort weight (S = 3, M = 2, L = 1), then adjusted so that:
- the top 8 cover the full admission funnel: price (★1) → visit (★2) → measurement (★3) → persuasion (★4) → advocacy (★5);
- they include the learning-outcome loop that makes persuasion honest: measure (★6) → act at home (★7);
- they include one trustee planning tool that ties both together (★8).

R2-16 scores lower on effort but is chosen because ★4, ★7, R2-13 and R2-18 all depend on it.

**Quick wins with no spec needed:** R2-07 testimonials, R2-09 SEO plumbing, R2-29 sibling pre-registration (it reuses the age-rule helper).

### 2.6 Novelty check against 01, 02, 03 and round 1

| New idea | Closest existing item | Why it is new |
|---|---|---|
| R2-01 funnel | TRU-04 pipeline count; R1-28 retention funnel | TRU-04 counts; R1-28 covers *leavers*. This covers *joiners*, by stage, source and lost reason |
| R2-02 open day | v1.1 PTM slots | PTM is for enrolled parents; this is for prospects and creates a funnel stage |
| R2-03 tour | PUB-07 gallery; 02 hero line-art | The gallery is pictures; the tour is a spatial, timed walk-through |
| R2-04 fee calculator | PUB-02 fee table; R1-08 amount in words | Adds an interactive total, an 8-year view and a "what we don't charge" list |
| R2-05/06 worry cards, English | PUB-09 FAQ | The FAQ is static text; these bind each answer to live data |
| R2-07 testimonials | none | New, with a consent and withdrawal workflow |
| R2-08 referral | none | New |
| R2-09 SEO | NFR-03 performance | Discoverability, not speed |
| R2-10 alumni | TRU-03 donations | Adds people and the history strip, not money |
| R2-11 feeder events | PUB-04 events | Bookable, for non-students, creating leads |
| R2-12 follow-up | WF-1 kanban | The kanban tracks documents; this tracks contact and response time |
| R2-13 results | PUB-11 achievements | Adds learning and next-step aggregates with a minimum cell size |
| R2-14 season mode | NFR-12 seasonal touch | That is decoration; this changes content and calls to action |
| R2-15 class card | R1-04 paper weekly sheet | That goes to non-digital families; this is public site content |
| R2-16/17 FLN, reading | TEA marks grid; R1-31 skill map | The skill map gamifies games mastery; this is teacher-assessed foundational learning with checkpoints |
| R2-18/19 HPC, self-reflection | R1-11 remark bank (reused) | The remark bank writes remarks; HPC assembles 4 voices |
| R2-20 home cards | R1-26 local learning cards | R1-26 is "ask at home" curiosity; R2-20 is targeted at a measured gap and closes the loop |
| R2-21 PTM points | v1.1 PTM booking | Booking is logistics; this is content |
| R2-22 bridge | none | New |
| R2-23 retention | WF-8 recruitment; R1-10 fair roster | Recruitment fills vacancies; this prevents them |
| R2-24 pricing | R1-27 cash-flow what-if | R1-27 is timing and collection; this is price structure, affordability, elasticity and the FRC proposal |
| R2-25 capacity | none | New |
| R2-26–28 | TRU-07 monthly report | Adds cost per admission, peer reference and decision follow-through |
| R2-29/30 | none | New |

---

## 3. Top 8: implementation-ready specs

Shared conventions for all eight specs:
- New localStorage keys sit under the existing store (01 §5.4) and are seeded relative to today.
- All display numbers go through `gu()`, money through `fmtMoney()` and words through `numToGujaratiWords()`.
- All user text is escaped.
- Public routes stay under `#/` and portal routes under `#/<role>/...`.
- Every new government-style element carries a ડેમો chip.
- QA greps: no rendered "RTE" text on public, student, teacher or other-parent routes from any of these features; no theme or colour toggle.

---

### 3.1 ★1 · કુલ ખર્ચ કેટલો?: fee transparency calculator (R2-04)

**Placement**
- A new public route `#/fees` ("ફી"), linked from the home CTAs, the About page (which replaces its wide fee table with a link and a summary card), the FAQ and the R2-05 cost card.
- In the parent portal, a "આખા વર્ષનો હિસાબ" (whole-year account) card reuses the calculator, pre-filled with the child's standard, van and concession.

**Flow**
1. Choose the standard (chips ૧–૮), the van (none / zone A ≤ 3 km / zone B 3–8 km) and "પહેલું બાળક / બીજું બાળક" (sibling).
2. Results appear instantly with no submit button:
   - year total and its 3 instalments with due dates (15 Jun / 15 Oct / 15 Jan), each amount in Gujarati words;
   - the one-time ₹500 admission fee, shown separately as "માત્ર નવા પ્રવેશ વખતે" (new admissions only);
   - the 8-year projection from the chosen standard to Std 8 at **today's** fees, with the caption "આજના દરે અંદાજ; ભાવિ ફી FRC મંજૂરી મુજબ (ડેમો)" (estimate at today's rates; future fees as approved by FRC, demo).
3. A "આ અમે લેતા નથી" box. These are fictional policy lines, editable in `settings.notCharged`:
   - no capitation or donation as a condition of admission;
   - no entrance test fee;
   - uniform and notebooks may be bought from any shop;
   - no late fee this year;
   - no charge for the report card or the LC.
4. Buttons: "WhatsApp પર મોકલો" (`wa.me/?text=`, no number) produces a 6-line summary; "છાપો" (print) produces an A5 sheet with the watermark; "પ્રવેશ પૂછપરછ" carries the chosen standard into PUB-05.
5. Always visible: the FRC demo note, and a neutral line that RTE 25% Std 1 seats go only through the state online process and are free. There is no per-child rate.

**Data**
- Reads `school.feeHeads` (01 §0.2) and the concession rules.
- New: `settings.notCharged: string[]`; `settings.siblingConcessionPct` (default 10, on tuition only).
- Computation: Std 1–5 = 6,600 + 600 + 300 = **₹7,500**; Std 6–8 = 7,800 + 600 + 400 = **₹8,800**; van zone A ₹3,000, zone B ₹4,500, split across 3 instalments.
- Example: Std 1, no van, first child → 8-year total = 5 × 7,500 + 3 × 8,800 + 500 = **₹64,400** ("ચોસઠ હજાર ચારસો રૂપિયા").

**Acceptance criteria**
- AC1: Std 5, no van, first child shows instalments ₹૩,૩૯૦ / ₹૨,૧૩૦ / ₹૧,૯૮૦ and a total of ₹૭,૫૦૦, matching 01 §0.2 to the rupee.
- AC2: A sibling reduces only tuition, by 10% (Std 5: −₹૬૬૦), and the line "ભાઈ-બહેન રાહત" appears.
- AC3: The 8-year total for Std 1, no van, first child is ₹૬૪,૪૦૦, with correct Gujarati words.
- AC4: When the clerk or principal edits a fee head in settings, `#/fees` reflects it after navigation without a reload.
- AC5: At 360px and A+, nothing scrolls horizontally; results are stacked cards, not a table.
- AC6: The FRC ડેમો note and the RTE neutral note are visible; no FRC ceiling and no reimbursement rate appear anywhere.
- AC7: The print output fits A5, carries "નમૂનો / ડેમો" and hides the navigation.

---

### 3.2 ★2 · શાળા જોવા આવો: open-day booking (R2-02, with R2-11)

**Placement**
- A public route `#/visit`, linked from the home hero (always), the admission-season banner (R2-14) and the end of the virtual tour if it is built.
- Clerk portal: a "મુલાકાત" tab with today's list and check-in.
- Principal portal: a slot editor under "પ્રવેશ" (admissions).

**Flow**
1. The visitor sees the next 4 Saturdays, each with 2 slots (૮:૦૦ and ૯:૩૦, during Saturday morning school so parents see real classes). Each slot shows the places left, for example "૮ માંથી ૩ જગ્યા બાકી" (3 of 8 places left).
2. The visitor fills a short form: parent name, mobile (10 digits starting 6–9; the demo shows it masked), village or area, child's DOB (optional; if given, it shows the eligible standard with the 1 June rule) and the number of adults (1–3).
3. Confirmation:
   - token `ANV-VIS-0001…`, shown large with a copy button;
   - a demo SMS "આનંદવન શાળા: આપની મુલાકાત શનિ ૧૬/૦૧, ૮:૦૦ નક્કી છે. ટોકન ANV-VIS-0007. – ડેમો";
   - WhatsApp-ready reminder text;
   - a "what you will see" list: prayer, a Std 1 class, the library, toilets, the gate;
   - a cancel link that needs the token plus the last 4 digits of the mobile.
4. Clerk check-in marks each family "આવ્યા / ન આવ્યા". Check-in shows 4 feedback chips ("ગમ્યું: શિક્ષકો / સ્વચ્છતા / અંગ્રેજી / ફી / સલામતી"; multi-select, optional).
5. If the family later submits an enquiry with the same mobile, the enquiry is linked to the visit (stage "open day attended" in R2-01).
6. R2-11 community events use the same engine with `type: 'event'` and an age band.

**Data**
- `visitSlots[] {id, date, time, capacity, type: 'openday'|'event', title, ageBand?}`
- `visits[] {token, slotId, parentName, mobile, area, childDob?, eligibleStd?, adults, status: 'booked'|'cancelled'|'attended'|'no_show', likes: string[], enquiryId?, createdAt}`
- Seed: 4 Saturdays from the demo date, 2 slots each with capacity 8, and 11 bookings (3 attended, 1 no-show).

**Acceptance criteria**
- AC1: Booking reduces places left at once. A full slot shows "જગ્યા ભરાઈ ગઈ" and cannot be booked. Two bookings cannot exceed capacity, even from two tabs (check against storage on save).
- AC2: A DOB of 1 Jun 2021 shows "ધોરણ ૧ (૨૦૨૭-૨૮)"; a DOB of 2 Jun 2021 shows "આવતા વર્ષે ધોરણ ૧ (૨૦૨૮-૨૯)". The word Balvatika never appears.
- AC3: Cancelling with a wrong last-4 shows "મુલાકાત મળી નથી", with no hint about which field was wrong.
- AC4: The clerk's check-in updates the R2-01 funnel count for "open day attended".
- AC5: Fully usable with the keyboard alone; slot cards are buttons with `aria-pressed`.
- AC6: No mobile number is shown in full on any public screen.

---

### 3.3 ★3 · પ્રવેશ યાત્રા: admission funnel with follow-ups and lost reasons (R2-01, with R2-12)

**Placement**
- Principal: the "પ્રવેશ" tab, above the existing WF-1 kanban.
- Trustee: a card on the dashboard, with a click-through to a read-only full view.
- Clerk: a "ફોલો-અપ" sub-tab next to the admission kanban.

**Flow**
1. **Funnel** for the selected year (default 2027-28). It has 5 bars: મુલાકાત/ઇવેન્ટ (visits and events) → પૂછપરછ (enquiries) → ખુલ્લો દિવસ હાજર (open day attended) → દસ્તાવેજ પૂર્ણ (documents complete) → પ્રવેશ નિશ્ચિત (admitted).
   - Each bar shows a count and the conversion percentage from the previous stage.
   - Each bar is labelled with text, not colour alone.
2. **Source split.** Enquiries and admissions by source: મિત્ર/વાલી (referral), બેનર, WhatsApp forward, ખુલ્લો દિવસ, જૂના વિદ્યાર્થી, ભાઈ-બહેન, અન્ય.
3. **Weekly target line** from 1 January to 30 April against cumulative admissions. The target comes from R2-25: paid Std 1 seats plus vacancies in Std 2–8.
4. **Lost reasons** as horizontal bars: ફી વધુ લાગી, અંગ્રેજી માધ્યમ પસંદ કર્યું, અંતર/વાન, બીજી શાળા નજીક, જવાબ મળ્યો નહીં, અન્ય.
5. **Clerk follow-up list.** Enquiries whose last contact was 2 days or more ago, oldest first.
   - Each row has a script button (Gujarati call script in a modal), "WhatsApp લખાણ" and an outcome picker.
   - Choosing "બીજી શાળા પસંદ કરી" requires a lost reason.
   - The KPI "પહેલો સંપર્ક: સરેરાશ X કલાક" (first contact: average X hours) has a 24-hour target.
6. Clicking a funnel bar filters the WF-1 kanban to that stage.

**Data**
- Extend `enquiries[]` with `source`, `refCode?`, `visitToken?`, `contacts[] {at, by, outcome, note}`, `firstContactAt?`, `lostReason?` and `lostAt?`.
- New: `admissionTargets {year, std1PaidSeats, lateralSeats: {2..8: n}}`, computed from R2-25 and editable by the principal.
- Seed: about 40 enquiries for 2027-28 dated relative to the demo clock (the existing 12 plus 28 aggregate-only rows with source and stage), with 6 lost and their reasons.

**Acceptance criteria**
- AC1: Moving an enquiry to "admitted" in the clerk portal updates the funnel and the trustee card without a reload.
- AC2: Conversion percentages are correct (for example 28/40 → "૭૦%") and handle 0 without producing NaN.
- AC3: The follow-up list excludes admitted, rejected and lost enquiries, and excludes anything contacted within the last 48 hours of demo-clock time.
- AC4: Lost reasons are mandatory when the outcome is "બીજી શાળા".
- AC5: The trustee view shows no child names and no mobile numbers.
- AC6: No RTE breakdown appears in the funnel. RTE lottery admissions are counted only in R2-25, visible to the principal, trustee and clerk.

---

### 3.4 ★4 · વાલીઓની ચિંતા, અમારો જવાબ: worry cards with live evidence (R2-05, with R2-06)

**Placement**
- On the home page, directly under the hero: 4 cards, in a 2×2 grid on desktop and a horizontal snap-scroll on mobile with a visible "૧/૪" indicator.
- A longer version on `#/why` ("અમને કેમ પસંદ કરવા?").

**The four cards**

| Card | Worry (in the parent's voice) | Our answer (short) | Live evidence and its source |
|---|---|---|---|
| અંગ્રેજી | "ગુજરાતી માધ્યમમાં અંગ્રેજી નબળું રહેશે?" (Will English be weak in Gujarati medium?) | Gujarati for understanding, English every day for confidence | English periods per week for the chosen standard, from the timetable; the share of Std 3 children who can do 4 or more items on the English ladder (R2-06; "—" until assessed) |
| પરિણામ | "બાળક ખરેખર શીખે છે?" (Is my child really learning?) | We measure reading and numbers, not only marks | The share of Std 3 children at reading level "ફકરો" or above at the last checkpoint (R2-16/17), with the 5-child minimum |
| સલામતી | "બાળક સુરક્ષિત છે?" (Is my child safe?) | Children leave only with a listed adult | The share of pickups in the last 30 days through the authorised list or a gate pass (R1-15); the number of female staff; CCTV at the gate (fact from settings) |
| ખર્ચ | "કુલ ખર્ચ કેટલો?" (What is the total cost?) | All fees on one page, nothing hidden | The 8-year total for Std 1 from R2-04, with a link to `#/fees` |

**Behaviour**
- Each card has "કેવી રીતે ગણ્યું?" (how is this calculated?), which opens a popover with the formula, the date of the data and the label "ડેમો ડેટા".
- If evidence is missing or below the minimum cell size, the card shows the answer text and "આંકડા ટૂંક સમયમાં" (figures coming soon) instead of a number. It never shows 0% or a made-up value.
- No comparison names any other school. The English card may say "અંગ્રેજી માધ્યમ નહીં, પણ અંગ્રેજી રોજ" (not English medium, but English every day).

**Data**
- Derived only: `timetable`, `fln`, `readingLevels`, `englishLadder`, `pickupLog` and `feeHeads`.
- New: `settings.worryCards[] {key, worryText, answerText, enabled}`, editable by the principal so the wording can change without code.

**Acceptance criteria**
- AC1: Changing the number of English periods for Std 3 in the timetable builder changes the card's figure on the next render.
- AC2: With fewer than 5 assessed children in a group, the card shows "—" or "આંકડા ટૂંક સમયમાં".
- AC3: Each popover shows the formula and the data date.
- AC4: The cards are readable at 360px and A+, and the snap-scroll works by touch and keyboard.
- AC5: A DOM grep of the home page finds no "RTE" inside the cards, and no names of children or other schools.

---

### 3.5 ★5 · મિત્રને આમંત્રણ: parent referral (R2-08)

**Placement**
- Parent portal: a card on the home timeline, visible from 1 December to 30 April and always available under "વધુ" (more).
- Public enquiry form (PUB-05): a "કોના દ્વારા જાણ્યું?" select plus an optional "આમંત્રણ કોડ" field.
- Clerk: the source is shown on the enquiry card.
- Trustee: a source split in R2-01 and the cost per admission in R2-26.

**Flow**
1. The parent taps "મિત્રને આમંત્રણ મોકલો". A stable code is generated per family (`ANV-REF-` + 4 characters, unambiguous: no 0/O or 1/I).
2. A WhatsApp-ready text opens through `wa.me/?text=` with no number:
   > "નમસ્તે! અમારું બાળક આનંદવન પ્રાથમિક શાળા, વિસનગરમાં ભણે છે. ફી, મુલાકાત અને પ્રવેશ માહિતી: <site>#/visit?ref=ANV-REF-7K3P – ડેમો"

   ("Hello! Our child studies at Anandvan Primary School, Visnagar. Fees, visits and admission information: … – demo".) A "કોપી કરો" fallback sits next to it.
3. A `?ref=` in the link pre-fills the code on the visit and enquiry forms.
4. When an enquiry with that code reaches "admitted", the referring parent's card shows "આપના આમંત્રણથી ૧ પરિવાર જોડાયો – આભાર!" (1 family joined through your invitation – thank you!), and they get a **thank-you certificate** (printable, watermarked) plus **"એક પુસ્તક આપના પરિવારના નામે"** (a library book recorded in the library catalogue as "ભેટ: <family surname> પરિવાર તરફથી" – a gift from the family).
5. There is no cash, no fee discount and no leaderboard. This avoids any fee-regulation question and any social pressure.

**Data**
- `referrals[] {code, familyId, createdAt}`
- enquiry fields `source`, `refCode?`
- `referralThanks[] {code, enquiryId, admittedAt, certificateNo, libraryBookId?}`

**Privacy rules**
- The referrer sees only the count of families who joined, never the names of the referred family.
- The referred family never sees who referred them, unless they typed the code themselves.
- RTE families can refer like anyone else; nothing in the referral record stores or shows RTE status.

**Acceptance criteria**
- AC1: Opening `#/visit?ref=ANV-REF-7K3P` pre-fills the code; an invalid code is silently ignored (the source stays "મિત્ર/વાલી").
- AC2: Admitting the referred enquiry updates the referrer's card the next time they open the parent portal, with no names shown.
- AC3: The certificate prints on A5 with "નમૂનો / ડેમો".
- AC4: No monetary reward or discount text appears anywhere.
- AC5: The WhatsApp URL contains no phone number.

---

### 3.6 ★6 · પાયાનું વાંચન-ગણન: FLN tracker for Std 1–3 (R2-16, NIPUN-aligned, ડેમો)

**Placement**
- Teacher portal (class teachers of Std 1, 2 and 3): an "FLN" tab with the class grid and the checkpoint selector.
- Principal: an "FLN ઝલક" card (heatmap by standard × competency).
- Parent (Std 1–3 children only): a "વાંચન-ગણન પ્રગતિ" card.
- Feeds ★4, ★7, R2-13 and R2-18.

**Competency framework**
- Stored in `settings.flnFramework` and editable by the principal.
- Labelled "NIPUN Bharat ના લક્ષ્યોને અનુરૂપ શાળાનું માળખું – ડેમો; સત્તાવાર દસ્તાવેજ સાથે ચકાસો" (school framework aligned to NIPUN Bharat goals – demo; check against the official document).

Default seed:

| Std | Literacy (Gujarati) | Numeracy |
|---|---|---|
| ૧ | L1 recognises all vowels and consonants (સ્વર-વ્યંજન) · L2 reads 2–3 letter words · L3 reads a simple sentence of 4–5 words · L4 writes own name | N1 reads and writes numbers to 99 · N2 adds within 9 · N3 subtracts within 9 · N4 compares bigger and smaller |
| ૨ | L1 reads words with matras (બારાખડી) · L2 reads a short paragraph with meaning · L3 reads aloud at a target set in settings (seed 45 correct words per minute, editable) · L4 answers 2 questions about the text | N1 numbers to 999 · N2 adds and subtracts within 99 · N3 knows the ઘડિયા for 2, 5 and 10 · N4 measures with a non-standard unit |
| ૩ | L1 reads an unseen story with meaning · L2 reads aloud at a target set in settings (seed 60 correct words per minute, editable) · L3 writes 3 sentences about a picture · L4 answers why and how questions | N1 numbers to 9999 · N2 simple multiplication · N3 money sums with ₹ notes · N4 tells the time to the half hour |

**Flow**
1. The teacher picks a checkpoint (પ્રારંભ July / મધ્ય November / અંત March) and a competency column.
2. A one-tap cycle per child: — (not assessed) → અભ્યાસ ચાલુ (practising) → કરી શકે છે (can do).
   - There is an "all can do" bulk action with a confirm-and-undo toast, as in attendance.
   - Rows are roll numbers and names in the teacher's own class only.
3. The class summary bar shows, per competency, the number who can do it, out of the number assessed.
4. The principal's heatmap shows the percentage who can do it, per standard and competency. Cells with fewer than 5 assessed children show "—". There is no per-child view and no ranking.
5. The parent sees their child's competencies as short "હું … કરી શકું છું" (I can …) statements with a green tick or a "અભ્યાસ ચાલુ" leaf icon. There are no class comparisons and no percentages. A link goes to this week's home card (★7).

**Data**
- `fln[] {studentId, std, checkpoint: 'base'|'mid'|'end', year, comp: 'L1'…'N4', status: 'na'|'prac'|'can', at, by}`
- Seed: Std 1–3 have no detailed per-child records in the current seed. Add a detailed seed for **one class (Std 2, 46 children)** or a mini-cohort of 12 children per standard, plus aggregates for the rest. Baseline and midline are filled; endline is empty.

**Acceptance criteria**
- AC1: A tap cycles the status and saves; reload preserves it.
- AC2: The principal's heatmap recalculates at once, and cells under 5 assessed children show "—".
- AC3: The parent view of a Std 5 child (હેતવી) does not show the FLN card. A Std 2 child's parent sees it.
- AC4: The framework label with ડેમો and "ચકાસો" (check) is visible on every FLN screen.
- AC5: A teacher cannot see other classes' FLN rows.
- AC6: No RTE marker, filter or column exists on any FLN screen (DOM grep).

---

### 3.7 ★7 · ઘરે ૧૦ મિનિટ: home-learning activity cards (R2-20)

**Placement**
- Parent home timeline: one card per week per Std 1–3 child, pinned until marked done.
- Student portal: the same card with a "મમ્મી/પપ્પા સાથે કરો" (do it with mum or dad) badge.
- Teacher FLN tab: a completion column.
- Print: 4 cards per A4 for families without phones (reusing the R1-04 idea).

**Card bank**
- `homeCards[]`, about 24 seeded, 1 or 2 per competency. Each card has:
  - a title, for example "રોટલીના બે સરખા ભાગ" (two equal halves of a roti);
  - an SVG icon;
  - 3 numbered steps of 12 words or fewer each;
  - materials from the home only (roti, coins, a calendar, a wedding card, vegetables);
  - a "બાળક શું કહેશે" (what your child will say) success sign;
  - a read-aloud script.

  Examples:
  - **N2 Std 1**: "બજાર રમત: ૫ કંકર + ૩ કંકર = ?" (market game: 5 pebbles + 3 pebbles = ?)
  - **L2 Std 2**: "કંકોત્રીમાંથી ૫ શબ્દો શોધો" (find 5 words on a wedding card)
  - **N3 Std 3**: "₹૧૦ ની નોટમાંથી શું શું આવે?" (what can you buy with a ₹10 note?)

**Assignment rule**
1. Every Monday at 07:00 (demo clock) the system picks, per child, the lowest competency at the latest checkpoint: first a "prac" one, then an "na" one, with literacy and numeracy alternating week by week.
2. It avoids repeating a card within 4 weeks.
3. If every competency is "can", it gives a stretch card from the next standard's first competency.
4. The teacher can override per child or for the whole class.

**Flow for the parent**
1. Open the card. The "🔊 સાંભળો" (listen) button reads it aloud, hidden when there is no Gujarati voice, as in v1.1.
2. Do the activity.
3. Tap "કર્યું ✓", then optionally "બાળકને કેવું લાગ્યું? 😊 😐" (how did your child find it?).
4. A gentle toast: "સરસ! આવતા સોમવારે નવું કાર્ડ."

There are no streaks and no penalties, and missed cards never turn red.

**Data**
- `homeCards[] {id, comp, std, title, steps[3], materials, successSign, icon}`
- `homeCardAssignments[] {studentId, cardId, week, assignedBy: 'auto'|teacherId, doneAt?, mood?}`

**Acceptance criteria**
- AC1: Changing a child's N2 from "prac" to "can" in FLN changes the next Monday's assignment (check with the demo clock).
- AC2: A done card leaves the parent's pinned area; the teacher's class completion updates ("૪૬ માંથી ૩૧ પરિવાર", 31 of 46 families).
- AC3: The printed A4 shows 4 cards with names and roll numbers, no grades and the ડેમો footer.
- AC4: The parent card works at 360px and A+; each step fits without horizontal scroll.
- AC5: The teacher sees completion counts, never a "parent compliance" ranking, and the moods only as an aggregate.

---

### 3.8 ★8 · બેઠક આયોજન: class capacity planner and honest seats available (R2-25, with R2-14)

**Placement**
- Principal: a "બેઠક આયોજન" sub-tab under "પ્રવેશ" (admissions).
- Trustee: a "આવતાં ૫ વર્ષ" (next 5 years) card with flags.
- Clerk: read-only.
- Public: only "ઉપલબ્ધ બેઠકો" (seats available) per standard, shown inside the admission-season banner (R2-14) and on `#/visit`.

**Model (per year Y+1, rolled forward 5 years)**
1. **Capacity per division** is a setting, `settings.divisionCap`, with a default of 50 and an editable note "સ્થાનિક નિયમ/મંજૂરી મુજબ – ડેમો" (as per local rules and approval – demo). Divisions per standard come from the seed: Std 1–4 have 1, Std 5–8 have 2.
2. **Promotion.** Strength(N+1, Y+1) = Strength(N, Y) × (1 − leaverRate(N)). The leaver rate is a setting per band (default 3% for Std 1–4 and 4% for Std 5–7) or comes from R1-28 when it exists. Std 8 leaves.
3. **Std 1 intake** = min(capacity of the Std 1 divisions, demand). Demand is a slider (default: last year's Std 1 enquiries × conversion from R2-01) plus sibling pre-registrations (R2-29).
4. **The RTE 25% share of Std 1 seats is shown as a single number**, "રાજ્ય ઓનલાઈન પ્રવેશ માટે અનામત: ૧૩ (અંદાજ, ડેમો)" (reserved for state online admission: 13, estimate, demo).
   - It is visible only to the principal, trustee and clerk.
   - Rounding is set by `settings.rteRounding`, default "ઉપર" (up), with a note to follow the state rule.
   - Paid seats = Std 1 capacity − RTE seats.
5. **Lateral seats** in Std 2–8 = divisions × capacity − projected strength, floored at 0.
6. **Flags:**
   - "બીજો વર્ગ જોઈશે" (a second division is needed) when the projection exceeds the capacity of the current divisions. The estimated cost is 1 teacher at `settings.avgTeacherCost` (fictional, ડેમો) plus 1 room.
   - "વર્ગ ખાલી" (class under-full) when below 60% of capacity, which is a revenue risk.
7. **Public output:** per standard, "બેઠકો ઉપલબ્ધ: N" for N > 0, "રાહ યાદી" (waiting list) for 0, and never a number above the real one.

**Worked example (seed, 2027-28)**

| Std | Strength now | Projected | Divisions × cap |
|---|---|---|---|
| ૧ | 44 | intake 50 = 13 RTE (internal) + 37 paid | 1 × 50 |
| ૨ | 46 | 43 | 1 × 50 |
| ૩ | 48 | 45 | 1 × 50 |
| ૪ | 50 | 47 | 1 × 50 |
| ૫ | 48 | 49 | 2 × 50 |
| ૬ | 48 | 46 | 2 × 50 |
| ૭ | 46 | 46 | 2 × 50 |
| ૮ | 44 | 44 | 2 × 50 |

These numbers are illustrative and computed by the formula above. The public page would show Std 2: 7 seats, Std 3: 5, Std 4: 3, and so on. Over 5 years, two Std 1 intakes of 50 roll into Std 2–4 at 47–49; the flag fires if the demand slider pushes the Std 1 intake above 50.

> Note for the PM: the section strengths in 01 §0 add up to 412 *with* Balvatika (38). Without Balvatika (D3) they add up to 374. The seed must be reconciled, and the PUB-01 quick facts updated. The planner reads strength from the seed at runtime, never from hard-coded numbers.

**Data**
- `settings.divisionCap`, `settings.leaverRate {band: pct}`, `settings.rteRounding`, `settings.avgTeacherCost`
- `capacityPlans[] {year, createdAt, inputs, outputs}`: a snapshot when "મંડળ સમક્ષ મૂકો" (place before the trust) is pressed, for R2-28.

**Acceptance criteria**
- AC1: With the seed, the table matches the formula to ±1 because of rounding, and the rounding is shown.
- AC2: Moving the Std 1 demand slider to 60 raises the "બીજો વર્ગ જોઈશે" flag for Std 1 with its cost.
- AC3: The public seats-available view shows no RTE number, no "RTE" text and no internal capacity setting. For Std 1 it shows paid seats only, worded "સામાન્ય પ્રવેશ બેઠકો" (general admission seats).
- AC4: A public seats figure never exceeds the planner's computed figure; at 0 it shows "રાહ યાદી".
- AC5: The trustee card prints on one A4 page with the ડેમો watermark.
- AC6: Admitting a child in WF-1 reduces the available seats for that standard immediately.

---

## 4. Next four (brief specs for round 3 or v1.4)

| Idea | Minimum viable slice | Main risk |
|---|---|---|
| R2-18 HPC-style card | One class (Std 2), the teacher-observation and parent sections only, with FLN and attendance pulled in, printed as 2 A4 pages | Over-length. Cap each section at 3 items and reuse the R1-11 remark bank |
| R2-03 Virtual tour | The SVG map with 9 hotspots and captions plus the "Std 1 day" walk; the list view is required | SVG size. Budget 15 KB and reuse the 02 §4.5 line style |
| R2-24 Fee-pricing scenarios | Band prices, an increase %, revenue, an affordability bar for 3 fictional income bands, and a user-entered FRC ceiling | Misread as real FRC guidance. Keep the ડેમો label and no default ceiling |
| R2-23 Retention radar | Tenure histogram, exits with reasons and months to fill (from WF-8) for the trustee; principal-only individual signals | Privacy. Signals never visible to peers, and the trustee sees aggregates only |

---

## 5. UX critique: top 15 concrete improvements

**Scope note.** No `index.html` existed when this round ran (checked at the start and again before writing, 9 Dec 2026), so the build could not be opened in Playwright. The critique below reviews the **specified** screens in 01, 02 and 03 and names the exact screen and element. Each item has a Playwright check QA can run once the build exists. Items 1–4 are spec defects worth fixing *before* the build.

| # | Screen / element | Problem | Concrete improvement | Playwright check |
|---|---|---|---|---|
| 1 | **Home (PUB-01) › hero quick facts**; **PUB-10 age calculator**; **seed enquiries (01 §6)**; **section table (01 §0)** | The spec still says "Balvatika to Std 8" and seeds enquiries "mostly for Balvatika". The calculator returns "Balvatika" for a DOB of 2 Jun 2021. All of this contradicts D3 | Quick facts read "ધોરણ ૧ થી ૮ · ગુજરાતી માધ્યમ" with the reconciled student total. The calculator returns "આવતા વર્ષે ધોરણ ૧ (૨૦૨૮-૨૯)" for too-young children. Seed enquiries are Std 1–8 only | `expect(page.locator('body')).not.toContainText('બાલવાટિકા')` on every public route; DOB 2021-06-02 → contains "૨૦૨૮-૨૯" |
| 2 | **Global `<head>` › font links** | NFR-02 lists Hind Vadodara and Baloo Bhai 2; 02 §4.4 (which wins on visuals) lists Anek Gujarati, Noto Serif Gujarati and Baloo Bhai 2. A developer may load all five and break the 4-file limit | Load Anek Gujarati (variable) + Noto Serif Gujarati 600 + Baloo Bhai 2 600 only, with `display=swap`; Baloo only on student routes if possible | Count `link[href*="fonts.googleapis"]` families ≤ 3; network requests to fonts.gstatic ≤ 4 |
| 3 | **Home › hero CTAs and Contact (PUB-08)** | P1 (રમેશભાઈ) "would rather phone than fill a form", but the hero has 3 equal CTAs and calling sits on the Contact page | On mobile, a sticky bottom bar on public routes: "📞 ફોન કરો" (`tel:+919000000178`, labelled ડેમો) and "પ્રવેશ પૂછપરછ" as the primary. On desktop, "પ્રવેશ પૂછપરછ" is the filled primary and the other two are outline buttons | At 360px a `a[href^="tel:"]` is visible in the viewport on `#/`; the primary CTA has a distinct class |
| 4 | **Admission enquiry form (PUB-05)** | 9 fields on one long screen; a native date picker shows English months on many Android phones; the age result appears only as a warning | Split into 2 steps (બાળક / વાલી) with a "૧/૨" progress label. DOB as 3 selects (day, Gujarati month names, year). Show the eligible standard as a positive chip right under the DOB ("ધોરણ ૧ માટે યોગ્ય ✓") | Form has ≤ 5 visible inputs per step; no `input[type=date]` on public routes |
| 5 | **Enquiry success screen › ID block**, and **Track (PUB-06)** | Visitors lose the `ANV-2027-xxxx` ID and must retype it with the last 4 digits | Add "WhatsApp પર સાચવો" to send yourself the ID plus a `#/track?id=ANV-2027-0013` link. Track pre-fills the ID from the query, so the parent types only 4 digits | Open `#/track?id=ANV-2027-0013` → the ID field has that value |
| 6 | **Demo role picker** | Seven role cards with no guidance; a first-time viewer doesn't know what to try | Each card shows the persona (name, one line) and "અહીં અજમાવો:" with 2 bullet tasks. A "૩ મિનિટની ટૂર" (3-minute tour) chip suggests the order visitor → parent → teacher → principal → trustee | Every role card contains a list with ≥ 2 items |
| 7 | **Portal bottom navigation (mobile, all roles)** | With the v1.2 additions (library, van, payroll, gate, timetable…), clerk and principal tabs will overflow or turn into icon-only buttons | At most 4 tabs plus "વધુ" (more), which opens a bottom sheet of labelled tiles. Labels are always visible under the icons, and the active tab is shown with both weight and an underline (not colour alone) | At 360px the bottom nav has ≤ 5 items and every item has visible text |
| 8 | **About (PUB-02) › fee table** | A 5-column table that still includes Balvatika is wide at 360px, and its totals must be added up by hand | Replace it with 2 cards (Std 1–5: ₹૭,૫૦૦, Std 6–8: ₹૮,૮૦૦ per year) plus van zones, and "પૂરો હિસાબ જુઓ →" (see the full account) linking to `#/fees` (★1) | `scrollWidth ≤ 360` on `#/about` at A+ |
| 9 | **Teacher › attendance › "બધા હાજર" (all present) / save** | One-tap "all present" plus instant SMS risks wrong absence SMS to parents with no chance to review | Before sending, show a summary bar "૨૪ માંથી ૨૨ હાજર · ૨ ગેરહાજર → ૨ SMS (ડેમો)" with "મોકલો" (send). After sending, offer a 10-second "પાછું લો" (undo) toast that cancels the queued demo SMS | After save, a summary element with an SMS count exists before any SMS log entry; undo removes the log entry |
| 10 | **Clerk › admission kanban (WF-1)** | A 5-column kanban needs horizontal scrolling at 360px and drag-and-drop does not work well by touch | On mobile, stage filter chips with counts ("દસ્તાવેજ ચકાસણી ૩") above a stacked card list. Each card has a "આગળનું પગલું →" (next step) button instead of drag; the kanban stays on desktop only | At 360px no element inside the clerk view has its own horizontal scroll except data tables |
| 11 | **Notices › WhatsApp share button** (and every `wa.me` link) | On desktop without WhatsApp, `wa.me` opens a dead end; the user loses the text | Always pair it with a "કોપી કરો" button and a toast "લખાણ કોપી થયું". The WhatsApp button has the label "WhatsApp માં ખોલો" | Every `a[href^="https://wa.me"]` has a sibling copy button |
| 12 | **Header › text-size (A−/A/A+) and ગુજ/EN switch** | Placement differs between public and portal headers in the spec, and the language switch's label is ambiguous (does "EN" mean "currently English" or "switch to English"?) | Both controls go in the same top-right header slot on every route. The language button shows the *target* language ("English" when in Gujarati, "ગુજરાતી" when in English). The size control is a 3-state segmented control with `aria-pressed`. Neither looks like a theme toggle | On every route, header contains exactly one size group and one language button; no element matches `/theme|dark|light/i` |
| 13 | **Parent › fee card › "ચૂકવો" (UPI demo)** | Paying before seeing what the payment covers causes doubt; the amount in words is a round-1 quick win but not placed | Card order: due amount (large) → amount in Gujarati words → instalment and fee heads (collapsed) → due date → "ચૂકવો (ડેમો UPI)". After payment, the receipt opens with its check code (R1-21) | The parent fee card contains the amount in words before the pay button in DOM order |
| 14 | **Student › today's timetable › current period** | The current period is highlighted by colour only (NFR-06 forbids colour-only status), and the child doesn't know how long remains | Add a "હવે" (now) label and a "૧૨ મિનિટ બાકી" (12 minutes left) chip to the current row, plus "પછી:" (next) on the next row; update every minute | The current row contains the text "હવે" |
| 15 | **All lists (notices, homework, enquiries, defaulters, visits)** › empty states | Empty lists render blank areas that look broken in a freshly reset demo | A Gujarati empty state per list, with an icon, one line and the next action. Examples: "આજે કોઈ ગૃહકાર્ય નથી 🎉" (no homework today); "કોઈ બાકી ફી નથી"; clerk "નવી પૂછપરછ ઉમેરો". One reusable `emptyState()` helper | After clearing seed lists, each list view shows text, not an empty container |

**Additional notes (outside the top 15)**
- The footer disclaimer (NFR-10) is long on mobile. Keep the Gujarati line visible and put the English line behind "English".
- The command palette (Ctrl+K) needs a visible search icon on touch devices, plus Gujlish matching (02 X1).
- Receipt print: keep the diagonal "નમૂનો / ડેમો" watermark at low opacity and positioned so it never overlaps the amount in words.

---

## 6. Hand-off notes for the PM

**Backlog proposal for v1.3, in order:**
1. ★1 fee calculator (S)
2. ★8 capacity planner, together with the R2-14 season mode (M). This provides the honest seat numbers ★2 and the banner need.
3. ★2 open-day booking (M)
4. ★3 funnel and follow-ups (M)
5. ★5 referral (S)
6. ★6 FLN tracker (M with a one-class seed)
7. ★7 home cards (M)
8. ★4 worry cards (M, last, because they read from ★1, ★6 and R1-15)

**Quick wins:** R2-07 testimonials, R2-09 SEO plumbing, R2-29 sibling pre-registration. Also fix UX items 1–4 in the spec before or during the v1 build.

**Dependencies:**
- ★4 needs the timetable builder (v1.2), R1-15 pickup (v1.1), and ★6.
- ★7 needs ★6.
- ★3 needs the enquiry source field that ★5 adds.
- R2-14 needs the R1-12 demo clock.

**QA additions:**
- The 5-child minimum-cell rule on every public aggregate.
- A DOM grep for "RTE" and "બાલવાટિકા" on public, student, teacher and parent routes.
- A demo-clock jump to 15 January for the season mode.
- The two-tab capacity race for open-day slots.
- Fee calculator figures against 01 §0.2.

**For the privacy and safety reviewer (07):**
- Testimonial consent and withdrawal.
- The referral anonymity rules.
- The FLN parent view showing no comparisons.
- The R2-19 "felt safe" signal going only to the class teacher.
- Retention signals visible only to the principal.
- No full mobile numbers on public screens.

**Open questions for the user:**
1. Is a non-monetary referral thank-you acceptable to the trust? We recommend it over discounts because of the FRC and family-pressure concerns.
2. Should FLN cover Std 1–3 only (NIPUN scope) or extend reading levels to Std 5? We recommend 1–3 for v1.3, with reading levels for 2–5 in round 3.
3. What capacity per division should the demo default to? We assumed 50, editable.

---

## Sources consulted (December 2026)

Learning outcomes:
- NIPUN Bharat launch release (Ministry of Education, PIB): https://pib.gov.in/PressReleasePage.aspx?PRID=1732830
- NIPUN Bharat guidelines (PDF via PIB): https://static.pib.gov.in/WriteReadData/specificdocs/documents/2021/jul/doc20217531.pdf
- NIPUN Bharat programme summary: https://en.vikaspedia.in/education/policies-and-schemes/nipun-bharat-programme
- KVS note on FLN targets: https://iitkharagpur.kvs.ac.in/?p=7692
- PARAKH Holistic Progress Card (from round 1): https://parakh.ncert.gov.in/blog/hpc-foundational-stage

Parents, English medium and private-school choice:
- Why 4 in 10 Indian children go to private schools (Aug 2026): https://www.newslaundry.com/2026/08/17/why-4-in-10-indian-children-go-to-private-schools
- Private school cost pressure ("eduflation"): https://theprint.in/india/education/indian-parents-trapped-in-a-spiral-of-soaring-private-school-costs-aspiration-fuels-eduflation/2352343
- English-medium preference despite regional-language push: https://news.careers360.com/cbse-board-english-medium-schools-private-regional-languages-order-nep-2020-language-policy
- Admission fees justified by "English medium" (Himachal): https://www.tribuneindia.com/news/himachal/parents-worried-as-pvt-schools-demand-hefty-admission-fee/amp
- Gujarat parents seeking recognition clarity: https://english.gujaratsamachar.com/news/gujarat/parents-seek-clarity-over-seventh-day-schools-registration-status-amid-fresh-admission-concerns-51407652633.html
- Gujarat RTE admissions split by medium: https://english.gujaratsamachar.com/news/gujarat/over-86000-students-admitted-under-rte-in-gujarat-42-per-cent-chose-english-medium

Not verified and therefore not used in product copy:
- exact NIPUN per-grade benchmarks for Gujarati-script reading speed (the wpm targets are editable demo settings);
- any FRC ceiling;
- the RTE per-child reimbursement rate;
- the RTE rounding rule;
- any local division-size norm (50 is a demo default).

No tier-3-town-specific survey of Gujarati-medium admissions marketing was found, so the funnel stages in §1.1 are a team synthesis, not measured data.
