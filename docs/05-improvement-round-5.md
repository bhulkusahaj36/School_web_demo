# 05 · Improvement round 5: from demo to market, go-to-market for small private regional-medium schools

**Team:** a SaaS go-to-market strategist, an Indian K-12 sales expert and a pricing analyst (continuous-improvement team, D5).
**Question:** If the Anandvan portal became a real product sold to small private Gujarati- and regional-medium schools in tier-2/3 Gujarat (and later other states), how do we win the market?
**Inputs:** 00-plan (D1–D11), 03-backlog, 05 round 1 §5 (positioning), round 2 (growth, virtual tour R2-03), round 4 §4 (the `#/tour` 5-minute demo), 04-qa-report §1 and §5 (v1 is GO-with-fixes, 366/383 checks pass, 0 console errors, 109 KB gzip). Web research done on 9 Dec 2026; sources at the end.
**Scope rule:** This is a strategy document. Nothing in `index.html` or `build/` was edited. Every price, cost, team size and timeline below is an **assumption for planning**, not a quote or a commitment, unless a source is cited next to it.

---

## 0. Summary for the PM (one screen)

- **The market is real and reachable.** Gujarat has about **13,190 private unaided schools** (24.7 % of 53,355; UDISE+ 2024-25 as analysed by A. C. Mehta). About **11,000 self-financed ("સ્વનિર્ભર") schools** charge below the state fee slab and file an online affidavit instead of a full FRC proposal. Those low-fee schools are our core. They are small, Gujarati-medium heavy, run by local trusts, and badly served by English-first national ERPs.
- **The window is 2027.** Three forces line up: (1) **DPDP penalties start on 13 May 2027** (up to ₹200 crore for breaches of the children's-data duties and ₹250 crore for missing security safeguards), so trustees need a "safe" answer; (2) FRC moved fee affidavits online in Sept 2025, so schools must keep clean digital fee records; (3) the new academic year starts in early June (8 June in 2026), so schools buy in **Jan–Mar** and implement in the **May vacation**.
- **Positioning stays as round 1 §5:** "the calm, Gujarati-first school system that works on any phone." For the trust, we add three sales promises: **"તમારો ડેટા, તમારો જ"** (your data, your exit, any time), **"પૈસા સીધા શાળાના ખાતામાં"** (fees settle straight to the school's bank account; we never hold money), and **"DPDP-તૈયાર"** (consent, notice, grievance officer and breach playbook in Gujarati, built in).
- **Pricing (§2):** free **ડેમો** (this file) → **આરંભ ₹45** → **પ્રગતિ ₹90** → **પરિવાર ₹140** per student per year, plus GST, with annual minimums and a one-time setup of ₹0–25,000. For the 412-student Anandvan (about 80 RTE children at half price), પ્રગતિ costs **≈ ₹33,500 a year**. That is about **0.85 % of fee revenue**, or roughly **3 children's annual fees**, and it sits in the middle of the ₹49–₹500 per-student market band.
- **Go-to-market (§3):** start in **Mehsana–Patan–Sabarkantha** (a 60 km radius of Visnagar), sell **trustee-to-trustee**, and use the round-4 `#/tour` as a fixed 5-minute trustee script. Offer a **one-term "સાથી" pilot** with founding-school pricing, then turn each pilot into a reference visit. Add a reseller layer only after 25 paying schools.
- **Build (§4):** the demo is a strong front end with no back end. A real product needs a multi-tenant backend hosted in India, OTP login, DLT SMS and WhatsApp Business templates, payment-gateway and UPI reconciliation, backups, and DPDP processor work. A **5–6 person team for 6 months reaches a pilot-ready MVP** (assumption), and 8–9 people can serve 30 schools by month 12.
- **Retention (§5):** schools churn at **year-end rollover, after a bad first month and when support goes silent**. The top retention features are the Excel import, the year-rollover wizard, the cash day-close, the no-lock-in export and a monthly usage report to the trustee.

---

## 1. Ideal customer profile and segments

### 1.1 Market facts we rely on

| Fact | Figure | Source (date) |
|---|---|---|
| Schools in Gujarat, all managements | 53,355 schools, 1.15 crore students, 3.89 lakh teachers | Mehta analysis of UDISE+ 2024-25 (Oct 2025) |
| Private unaided schools in Gujarat | **13,190 (24.7 %)** | same |
| Self-financed schools that file the "below slab" fee affidavit | **≈ 11,000**, about 91 % of self-financed schools | DeshGujarat (24 Dec 2024; 23 Aug 2025) |
| Schools whose FRC-approved fees are published online | 5,780 | DeshGujarat (29 Dec 2025) |
| Primary fee slab under the 2017 Act | ₹15,000 a year for primary. Schools above it apply to the FRC | Gujarat Samachar, Amar Ujala (Gujarat HC/FRC coverage) |
| Self-financed school association claim | "nearly 15,000" members (undated report) | Careers360 |
| RTE seats in Gujarat 2025-26 | 95,494 seats. 86,274 admitted: **48,490 Gujarati medium** vs 36,861 English medium | Gujarat Samachar (Apr 2025) |
| RTE 2026-27 cycle | Online applications 4–17 April 2026, 84,000+ seats | DeshGujarat (4 Apr 2026) |
| Gujarati-medium pressure | Granted schools in Ahmedabad closed Gujarati-medium Std 9–12 sections in Oct 2025 as families shifted to English medium | Gujarat Samachar (Oct 2025) |

**What this means.** Gujarati medium is still the larger RTE choice (56 %), but it is shrinking in cities. Gujarati-medium private schools in small towns are **competing for every Std 1 admission**. A product that helps them look modern and trustworthy *in Gujarati* sells a growth story, not only an office tool.

### 1.2 Segments

| Seg | Who | Size (students) | Annual fee band | Medium | Trust type | Fit | Tier |
|---|---|---|---|---|---|---|---|
| **A. Core** | Single-campus private unaided primary (Std 1–8), tier-2/3 town (Visnagar, Mehsana, Patan, Palanpur, Himmatnagar, Modasa, Amreli, Gondal…) | 200–700 | ₹6,000–15,000 (below the ₹15k slab, affidavit filers) | Gujarati | Local કેળવણી મંડળ, samaj trust, or family trust with 3–7 trustees | **Best.** This is Anandvan itself | પ્રગતિ |
| **B. Dual-medium** | Gujarati school that has added an English-medium division, or a GSEB English-medium school, Std 1–10 | 400–1,200 | ₹10,000–25,000 (some above slab, so FRC filers) | Gujarati + English | Same, plus 2nd-generation trustees | Strong. Needs a bilingual UI (we have ગુજ/EN) | પ્રગતિ |
| **C. Multi-school trust** | A trust running 2–8 units: primary, secondary, maybe a B.Ed or ITI | 800–4,000 in total | Mixed | Mixed | Larger samaj or religious trusts, cooperative-style mandals | Strong. Biggest deals, slower decisions | પરિવાર |
| **D. Micro** | Rural or edge-of-town school with < 200 students and fees < ₹6,000 | 60–200 | ₹3,000–6,000 | Gujarati | Single founder-trustee | Price-sensitive and high support cost. Serve low-touch | આરંભ |
| **E. Expansion (year 2–3)** | The same profile in Maharashtra (Marathi), Rajasthan/MP (Hindi), Karnataka (Kannada) | 200–800 | State fee norms | Regional | Similar trust model | Needs language packs and state RTE/fee rules | પ્રગતિ |
| **Not for us** | CBSE/ICSE premium city schools; government and grant-in-aid schools (no fee module, state systems) | – | > ₹40,000 | English | Corporate chains | Served by Entab, Edunext, Teachmint and others. Avoid | – |

### 1.3 Buyer map (who says yes)

| Person | Role in the deal | What they fear | What wins them |
|---|---|---|---|
| **Managing trustee (પ્રમુખ / મંત્રી)** | Economic buyer, signs | Cash leakage, FRC/RTE trouble, a vendor vanishing with the data, looking old-fashioned next to English-medium schools | Live collections, the cash day-close, the no-lock-in export, a reference trustee he knows |
| **Principal (આચાર્ય)** | Champion or blocker | More screen work for teachers, parent complaints | Attendance in 20 seconds, one approvals inbox, Gujarati UI |
| **Clerk (કારકુન)** | Daily user and the real gatekeeper of adoption | Re-typing 400 records, losing the Excel she trusts | Excel import in 10 minutes, receipts and LCs in 3 taps |
| **Teachers** | Users | WhatsApp overload, being monitored | Quiet hours, fewer registers |
| **Parents** | End users, indirect influence | Data cost, English apps, receipt disputes | No install, Gujarati, verifiable receipts |
| **The school's CA** | Influencer on finance | Messy cash records | Tally export, receipt series by year |

**ICP in one line:** *a Gujarati-medium private school with 200–700 children and a fee under ₹15,000, in a tier-2/3 town, whose trustee already uses UPI and WhatsApp and whose clerk keeps the register in Excel.*

---

## 2. Pricing and packaging

### 2.1 What the market charges (2025–26)

| Reference point | Price | Source (date) | Note |
|---|---|---|---|
| TACHY entry plan | ₹49 / student / year + 18 % GST; vendor claims no setup fee | tachy.in pricing (accessed Dec 2026) | Low anchor for a basic ERP |
| Independent cost guides | ₹100–500 / student / year typical; ₹50–600 by tier | nletschool.com, codingclave.com (2026) | Vendor-adjacent blogs, indicative only |
| Small schools (≤ 500 students), annual total | ₹20,000–50,000 / year | vapstech cost guide (2026) | |
| Medium schools (300–1,000 students) | ₹1,00,000–3,00,000 / year | codingclave.com (2026) | Full ERP with transport and HR |
| Teachmint | Free basic plan; premium about ₹2,000–8,000 / month | fitgap (free plan from 1 Apr 2025); codingclave (2026) | Our most likely price competitor |
| VidyalayaERP basic | ₹7,500 flat per year | Capterra (2026) | |
| School SMS bundle | ₹10 / student / month (≈ ₹120 / student / year) for SMS alone | schoolites.com (2026) | Shows what schools already pay for messaging |
| Local one-time licences | about ₹30,000 per unit | IndiaMART listings (2026) | Desktop software, no cloud, no support |
| DLT transactional SMS | ₹0.12–0.25 / SMS + ≈ 2.5 paise scrubbing | messagecentral, decipherconsultancy (2026) | Pass-through cost |
| WhatsApp utility template (India) | about ₹0.115–0.145 / delivered message; marketing ≈ ₹0.86–1.09 | Meta pricing docs (per-message since 1 Jul 2025); myoperator, aisensy (2026) | Pass-through cost. Verify Meta's INR rate card |

### 2.2 Our tiers

All prices are **per enrolled student per year, before 18 % GST**, billed annually in advance. Counts are taken from the register on 31 July (after admissions settle). RTE free-seat children **count at half price**. That keeps the school from feeling it pays twice for children the government reimburses late, and we never show RTE status anywhere else.

| | **ડેમો** (Demo) | **આરંભ** (Start) | **પ્રગતિ** (Growth): recommended | **પરિવાર** (Trust) |
|---|---|---|---|---|
| **Price** | **₹0** | **₹45** | **₹90** | **₹140** (across all schools of the trust) |
| Annual minimum | – | ₹9,000 | ₹18,000 | ₹60,000 |
| One-time setup | – | ₹0 self-import, or ₹5,000 assisted | ₹12,000 (Excel import, 2 training visits, fee structure set-up, DLT/WhatsApp registration) | ₹25,000 for the first school + ₹7,500 per extra school |
| What it is | **This file.** The single-file demo with fictional data, localStorage only, works offline, no login, the guided `#/tour`. For trustee meetings, parent evenings and staff training | The paperless office: register, attendance, notices, fees and receipts with UPI QR, certificates, parent web app with OTP login | Everything in આરંભ plus exams and report cards, the RTE claim pack, UDISE+ export, trustee dashboard and what-if, admission funnel and open-day booking, payment gateway, digest and WhatsApp | Everything in પ્રગતિ plus the multi-school trust dashboard, white-label per school, payroll and staff module, recruitment (WF-8), Tally export, priority support with a named manager |
| Messaging included | – | SMS/WhatsApp at cost from a prepaid wallet | **24 utility messages per student per year** (WhatsApp first, SMS fallback), then wallet | 36 per student per year, then wallet |
| Support | Self-serve | WhatsApp support, 48 h response | WhatsApp + phone, 1 working day; June priority line | 4-hour response, quarterly review with trustees |
| Data | Fictional only, never real children | Hosted in India, nightly backups, full export | same | same + annual restore drill report |
| Who it is for | Everyone, as a lead magnet | Segment D (< 200 students) | Segments A and B | Segment C |

**Discounts (planned):** 10 % off a 2-year prepay. **Founding schools** (the first 25) get 25 % off, locked for 3 years, in exchange for being a reference visit and a short Gujarati video testimonial. No other discounts, so resellers cannot start a price war.

### 2.3 Worked example: Anandvan (412 students; RTE children fill 25 % of each Std 1 intake and stay through Std 8)

| Item | Value | Basis |
|---|---|---|
| Fee-paying students (assumption) | about 332; about 80 RTE children (≈ 20 % across Std 1–8, counted at half price) | 01/03 seed: 412 students, 2 divisions per standard |
| Average annual fee (assumption) | ₹12,000 | below the ₹15,000 primary slab |
| Fee revenue from parents | ≈ ₹39.8 lakh (plus RTE reimbursement when it arrives) | 332 × ₹12,000 |
| પ્રગતિ annual price | 332 × ₹90 + 80 × ₹45 = **₹33,480** + GST | §2.2 |
| As a share of parent fee revenue | **0.84 %** | |
| In the trustee's language | "less than **3 children's** annual fees runs the whole school" | ₹33,480 ÷ ₹12,000 = 2.8 |
| Equivalent per month per child | **≈ ₹6.8** | Cheaper than the ₹10/month that SMS-only bundles cost |
| One clerk-day saved per week (assumption) | ≈ 45 days a year ≈ ₹45,000 at ₹1,000/day | The round-4 time-saved counter makes this visible |

### 2.4 Why these numbers

| Decision | Reason |
|---|---|
| **₹90 for the main tier** | It sits between TACHY's ₹49 floor and the ₹100–500 band of full ERPs. Teachmint's free tier is the real threat, so we charge only for what free does not give: Gujarati documents, RTE/FRC/UDISE work, a local support person and DPDP readiness. A ₹30k–40k annual bill fits the "₹20–50k for small schools" band. |
| **Per-student pricing with minimums** | Trustees already think in "per child" terms because of fees. Minimums protect us from 80-student schools that cost as much to support as 400-student ones. |
| **A setup fee, waived in pilots** | Setup pays for the 2 visits and the import that decide whether the school succeeds (§5, churn). A paid setup also screens out schools that are not serious. Waiving it for pilots and founding schools removes first-year friction. |
| **Messaging bundled at cost-plus** | Schools hate surprise SMS bills. 24 messages × 412 students × about ₹0.15 ≈ ₹1,500 a year for us, which is easy to absorb. Beyond the bundle, the wallet shows every rupee. |
| **RTE children at half price** | It removes a real objection ("the government hasn't even paid me for them") at a cost of about ₹3,600 a year for an Anandvan-sized school. |
| **The free ડેમો tier is this file** | It costs us nothing to serve, it is honest (fictional data, ડેમો labels), and it is the sales tool. It also gives the trustee a "try before you talk" link to share inside the trust. |
| **No payment-processing margin** | We never take a cut of fees. The school contracts the gateway directly (§4.3). This is a trust signal and keeps us out of RBI payment-aggregator rules. |

### 2.5 Rough unit economics per પ્રગતિ school (assumptions, steady state)

| Line | ₹ / school / year | Note |
|---|---|---|
| Revenue (400 students, ≈ 20 % RTE) | 32,500 | §2.3 |
| Hosting, storage, backups (India region, shared multi-tenant) | 2,500 | assumption at 200+ schools |
| Messaging bundle | 1,500–2,000 | §2.4 |
| Support (≈ 6 hours a month from a Gujarati support person) | 7,000 | assumption: ₹25k/month salary, 40 schools per person |
| Reseller commission (if any) | 0–7,200 | 20 % year 1, 10 % on renewal |
| **Gross margin** | **≈ 60–70 %** | before sales and development costs |

---

## 3. Go-to-market plan for Gujarat

### 3.1 Beachhead and sequence

| Phase | Geography | Target | Why |
|---|---|---|---|
| **Beachhead (year 1)** | Mehsana, Patan, Sabarkantha, Banaskantha, within 60–80 km of Visnagar | 3 pilots → 25 founding schools | Dense Gujarati-medium private schools, trustee networks overlap, a support person can drive to any school in 90 minutes |
| **North and central Gujarat (year 2)** | Gandhinagar, Aravalli, Kheda, Anand, Ahmedabad rural | 100 schools | Same language, same FRC zone logic, reference visits still drivable |
| **Saurashtra and South Gujarat (year 2–3)** | Rajkot, Amreli, Junagadh, Bhavnagar; Surat, Navsari rural | 300 schools | Through one reseller per zone, after the playbook is proven |
| **Other states (year 3+)** | Maharashtra (Marathi) first | Pilot 5 schools | The trust structures and fee politics are similar. Needs a language pack and state RTE rules |

### 3.2 Channels

| Channel | How it works here | Cost / effort | Expected role | When |
|---|---|---|---|---|
| **Trustee-to-trustee referral** | A pilot trustee introduces us to trustees he knows from samaj, business or kelavani-mandal circles. We bring the tour to their board meeting | Low cash, high founder time | **#1 source in year 1** (planning target: 50 % of deals) | Always |
| **Principal and clerk WhatsApp groups** | Taluka-level principal groups and clerk groups already exist. Share 60-second Gujarati screen videos and free templates, never spam | Low | Awareness and inbound demos | Always, peaks Dec–Mar |
| **Direct field visits** | A Gujarati-speaking founder or sales lead with a tablet running `#/tour` in presentation mode. Visit after 1 pm (after school) or on Saturdays | ₹ fuel + time | Closes deals | Jan–Mar, Oct–Nov |
| **School associations** | District self-financed school management associations: offer a free 30-minute session on "DPDP and FRC records for small schools", not a pitch | Low, credibility gain | Lead lists, trust | Before Jan and Aug |
| **Local resellers (year 2+)** | Computer dealers who already supply school labs, printers and CCTV, and Tally partners. 20 % first-year commission, 10 % on renewal. They sell and do first-line training. We control price, onboarding quality and data | Commission only | Scale beyond driving distance | After 25 schools and a written playbook |
| **CA firms** | Small-town CAs who audit 10–30 school trusts. Tally export + FRC worksheet = a reason to recommend us | Low | Referrals into finance-minded trusts | Sept–Oct (audit and FRC season) |
| **Education fairs and expos** | Large national expos target CBSE chains. For our ICP, **district-level** principal meets and samaj education events work better. A stand only where we can demo the tour on a projector | Medium | Secondary | Opportunistic |
| **IndiaMART / JustDial listing** | A listing so that trustees who search find us, with the free demo link | Low | Inbound, low intent | Always |
| **Parents (pull)** | The public website, digest and receipts carry a quiet "આ પોર્ટલ વિશે" footer link. Parents who also sit on other trusts ask about it | Zero | Slow word of mouth | Always |

**Do not:** sell at government training events, claim government integration (round 1 §5), cold-call parents, or buy WhatsApp contact lists. All of these break trust in a small-town network.

### 3.3 The 5-minute trustee demo script (matched to the round-4 `#/tour`)

**Setup:** a laptop or tablet on the trustee's projector or TV, **presentation mode (નામ છુપાવો) on**, the seeded "today" loaded, `#/tour` started. A phone is held up for the parent steps. The presenter speaks Gujarati and keeps English for brand names only.

| Time | Tour step (round 4 §4.2) | What the trustee sees | What we say (Gujarati first) | The trustee worry it answers |
|---|---|---|---|---|
| 0:00–0:30 | 1. First impression, visitor `#/` | The school drawing, the hero line, the season strip, on a phone frame | "આ આપની શાળાનું નામ અને લોગો સાથે, કોઈ પણ ફોનમાં, ઍપ ડાઉનલોડ વગર." (Your school's name and logo, on any phone, with no app download.) | "Parents won't install another app." |
| 0:30–1:15 | 2. A sick child, parent | The "આજે રજા" card, then the toast "વર્ગ શિક્ષકને મોકલાઈ" | "ગીતાબેન બે ટૅપમાં રજા મોકલે છે. ફોન કૉલ નહીં, ચિઠ્ઠી નહીં." (Two taps, no phone call, no chit.) | "Office phone rings all morning." |
| 1:15–2:00 | 3. Attendance in 20 seconds, teacher | The roll with "ર" locked for Hetvi, the review screen "૨ SMS જશે" | "શિક્ષક ફક્ત ગેરહાજર બાળકો પર ટૅપ કરે છે. રજા મંજૂર હોય તો મમ્મીને ખોટો SMS જતો નથી." (Teachers tap only the absent. No wrong SMS to a mother who already told us.) | "Teachers will say it's extra work." |
| 2:00–2:40 | 4. The principal sees it | 5-A flips from "હજી નથી" to 96 % live; the approvals inbox | "૧૧ વાગ્યે આખી શાળાનું ચિત્ર, એક પણ કૉલ વગર." (The 11 o'clock picture of the whole school, without one call.) | "I only learn about problems a week later." |
| 2:40–3:20 | 5. A fee paid at night, parent | The UPI demo, a receipt with the amount in Gujarati words, seal, verify code | "પૈસા સીધા શાળાના બૅન્ક ખાતામાં. અમે એક રૂપિયો પણ પકડતા નથી. રસીદ ખોટી હોઈ શકે જ નહીં: કોડ ચકાસો." (Money goes straight to the school's bank. We never hold a rupee. Every receipt can be verified.) | "Cash leakage", "receipt disputes", "who holds our money?" |
| 3:20–4:10 | 6. The board's view, trustee | The collected KPI ripples by +₹૩,૧૩૦; the what-if slider "૧૦% મોડા ભરે તો માર્ચમાં…" | "આ આંકડો હમણાં જ બદલાયો. કોઈ બાળકનું નામ નહીં, ફક્ત સરવાળો. માર્ચનો રોકડ પ્રવાહ અત્યારે જુઓ." (This number just moved. No child's name, only totals. See March's cash flow now.) | "I want facts before the મંડળ meeting." |
| 4:10–4:40 | 7. The office, clerk | Bonafide in 3 taps with the seal stamp; the UDISE+ copy | "ઍક્સેલમાંથી આખું રજિસ્ટર ૧૦ મિનિટમાં આવે છે. LC, બોનાફાઇડ, UDISE: એક જ નોંધમાંથી." (The register comes in from Excel in 10 minutes. LC, bonafide, UDISE: all from one entry.) | "My clerk will not re-type 400 records." |
| 4:40–5:00 | 8. Close, tour summary | The time-saved counter "આજે બચેલો સમય", the privacy badges | "આજે આ શાળાએ લગભગ બે કલાક બચાવ્યા. ડેટા ભારતમાં, આપનો જ: ગમે ત્યારે ઍક્સેલમાં લઈ જાઓ. એક સત્ર મફત અજમાવો." (About two hours saved today. Data stays in India and stays yours: take it to Excel any time. Try one term free.) | "What if we want to leave?" Then the ask: the pilot |

**Rules for the presenter:** never show a real child's data; keep the ડેમો chip visible; stop at 5 minutes even if things are going well and let the trustee ask; leave the demo link on the trustee's WhatsApp so he can show the other trustees.

**Objection table (1-line answers):**

| Objection | Answer |
|---|---|
| "Teachmint is free." | "Free for the classroom. Do they print the LC in Gujarati words, keep RTE invisible and give you a Gujarati person at the end of the phone? Run both for a month and compare." |
| "We have WhatsApp groups already." | "Keep them for chat. We give you the one message a parent must not miss, plus a receipt and a record." |
| "Our parents are not tech people." | "That's why it's a web page in Gujarati with no login password: just an OTP." |
| "What if your company closes?" | "Full export to Excel any time, an escrow copy of the code (પરિવાર tier), and 90 days' read access after any exit. It's in the contract." |
| "Data safety? DPDP?" | "Hosted in India, encrypted, consent and grievance pages in Gujarati, and a breach playbook. The school stays the data fiduciary and we are your processor, with a signed agreement." |
| "Too expensive." | "Less than 3 children's fees for the whole year, and one clerk-day a week saved." |

### 3.4 Pilot offer: "શાળા સાથી" one-term pilot

| Element | Detail |
|---|---|
| Duration | **One term**: June to Diwali (about 20 weeks), or Diwali to March |
| Price | ₹0 for the pilot term; setup waived. Messaging at cost from a ₹2,000 wallet the school tops up |
| Scope | પ્રગતિ features: register, attendance, notices, fees and receipts, parent app, trustee dashboard |
| Our commitments | Excel import done by us in the May vacation; 2 on-site training visits (staff, then clerk); a weekly 15-minute WhatsApp check-in for the first 6 weeks |
| School commitments | One named champion (usually the clerk); all class teachers take attendance digitally from week 2; the trustee reviews the dashboard monthly |
| Success criteria (agreed in writing) | By week 6: ≥ 90 % of school days have digital attendance; ≥ 80 % of counter receipts are digital; ≥ 60 % of parents opened at least one notice; zero data-loss incidents |
| Conversion | If the criteria are met, convert at founding-school pricing (25 % off for 3 years). If not, we export everything and leave. No pressure |
| Exit | One-click export (Excel + PDF archive) and deletion certificate within 30 days |
| Pilot count | 3 schools in year 1 (Visnagar plus two nearby towns), then 10 at a time |

### 3.5 Referral among trusts

| Mechanism | Detail |
|---|---|
| Trust-to-trust credit | The referring trust gets **2 months' service credit** per school that converts. Non-cash, in line with the D8 spirit for referrals |
| Reference visit | A converted trustee hosts a 45-minute visit for 2–3 prospect trustees each term; we cover tea and travel. The clerk shows the real fee counter (with names hidden) |
| "Trustee circle" evening | Twice a year per district: a Gujarati session for 15–20 trustees on FRC records, DPDP and RTE claims, with one customer trustee speaking |
| Samaj and mandal networks | Many trusts belong to the same community or business networks. Ask every happy trustee one question: "તમે બીજી કઈ સંસ્થાના ટ્રસ્ટી છો?" (Which other institutions are you a trustee of?) Many sit on 2–4 boards |
| Principal network | Principals move between schools. A principal who used us becomes the next champion. Track alumni principals (with consent) |

### 3.6 Gujarati content marketing

| Asset | Format | Purpose | Cadence |
|---|---|---|---|
| "આચાર્યની ડાયરી" | A 1-page Gujarati WhatsApp newsletter (PDF + text) for principals: deadlines, circular summaries, one tip | Habit and trust | Monthly |
| 60-second screen videos | YouTube Shorts / Reels / WhatsApp: "LC ૩ ટૅપમાં", "ફી રસીદ ગુજરાતી શબ્દોમાં", "હાજરી ૨૦ સેકન્ડમાં" | Show, don't tell | 2 per week in Dec–Mar |
| Free templates | FRC affidavit data checklist, RTE reimbursement document checklist, DPDP privacy notice and consent form in Gujarati, LC and bonafide formats, parent fee-policy letter | Lead magnet. A download asks only for school name and taluka | Seasonal (see §3.7) |
| "DPDP શાળા માટે" guide | A 12-page plain-Gujarati guide to what the 13 May 2027 deadline means for a small school | Urgency and authority | Launch Jan 2027, update quarterly |
| Local newspaper education pages | Short paid inserts or advertorials in the district editions of Gujarati dailies during admission season, promoting the *school's* open day with our portal link | Helps our schools get admissions, and our brand rides along | Jan–Apr |
| Case studies | "Visnagar school saved 2 hours a day": numbers from the time-saved counter, trustee quote, photos (no children's faces) | Proof | After each pilot term |
| Webinar with a CA | "FRC records and Tally for school trusts" | CA channel | Sept |

### 3.7 Seasonal timing (Gujarat school year)

| Month | School's world | Our sales motion | Our delivery motion |
|---|---|---|---|
| **Jan–Mar** | Budget and fee planning for the next year; Std 1 admission enquiries start; trust meetings | **Peak selling.** Demos, reference visits, pilot sign-ups, the DPDP guide | Sign contracts; collect Excel registers |
| **Apr** | RTE online applications (4–17 Apr in 2026); annual exams; results | Close remaining deals; RTE checklist content | Set up fee structures; DLT and WhatsApp template registration (takes 1–3 weeks) |
| **May** | Summer vacation (35 days in 2026-27) | Quiet | **Onboarding window:** import, training visit 1, parent OTP test |
| **June** | New year starts (8 June 2026); admissions confirm; first fee instalment; RTE lottery admissions arrive | **No selling. Support only** | June priority line; training visit 2; daily check-ins |
| **Jul–Aug** | Fee collection, UDISE+ data season, APAAR/PEN work | Light selling to schools that failed with others | Usage reviews; UDISE+ export help |
| **Sep–Oct** | FRC filings (affidavits online from 1 Sept in 2025; fee proposals by 31 Oct); 2nd instalment; audit | CA webinars; FRC worksheet content; second sales window for a Diwali pilot | Term-1 pilot reviews; conversions |
| **Oct–Nov** | Diwali vacation (21 days in 2026-27) | Short sales push before Diwali | **Second onboarding window** for Diwali-start pilots |
| **Dec** | Term 2; admission planning begins | Trustee circles; newsletter; demo season opens | Renewal invoices go out with a usage report |

**Renewals** fall in June (the start of the school year) for most schools. Send the renewal invoice in **March** with the year's usage report, while the trustee is planning the budget and before the June rush.

---

## 4. From demo to real product

### 4.1 What the demo already proves, and what it does not

| Proven by the demo (v1, QA GO-with-fixes) | Missing for a real school |
|---|---|
| The 7 role journeys and 8 workflows work end to end | Any server: data lives only in one browser's localStorage |
| Gujarati-first UI, documents in Gujarati words | Real identity: OTP login, sessions, device handling |
| Privacy design: `can()` checks, masking, RTE invisibility, aggregates for trustees | Real messaging (DLT SMS, WhatsApp templates), real payments |
| Performance on low-end phones (109 KB gzip) | Multi-school tenancy, backups, monitoring, audit storage |
| The data model (students, fees, receipts, RTE claims, staff) | DPDP processes: consent records, rights requests, breach handling, contracts |

### 4.2 What must be built

| Area | What | Key decisions | Size |
|---|---|---|---|
| **Backend and tenancy** | API + PostgreSQL, multi-tenant with a `school_id` on every row and row-level security; role permissions carried over from `can()`; an audit-log table | Keep the front end close to the current single-file app, turned into a PWA with an offline cache, so the low-data promise holds | L |
| **OTP login** | Parent and staff login with a mobile OTP (WhatsApp authentication template first, SMS fallback); staff PIN lock (PS-12); device list; session expiry | One OTP covers all siblings (family account); no passwords for parents | M |
| **SMS (DLT)** | Register the entity and templates with the DLT operators (≈ ₹5,900 entity fee); Gujarati Unicode templates (70 characters per segment); delivery reports | Decide whether the school or the vendor is the "principal entity". Recommended: the vendor, with a school-name variable, for speed | M |
| **WhatsApp Business API** | Through a BSP; utility templates in Gujarati (absence, receipt, digest, notice); opt-in records | Per-message pricing since 1 Jul 2025; marketing templates never used for school notices | M |
| **Payments** | The school signs with a gateway (Razorpay / Cashfree / PhonePe PG) as its own merchant. We integrate via the API and webhooks, with UPI intent and QR, receipts generated on webhook confirmation, and daily reconciliation. A **zero-gateway option**: the school's own static UPI QR plus bank-statement import for matching | We never touch funds, so we avoid payment-aggregator licensing. Confirm the current UPI MDR treatment for education payments in writing with the gateway | M |
| **Hosting in India** | An India cloud region (Mumbai or Hyderabad); managed Postgres; object storage for documents; CDN for static files | Data stays in India by default, a selling point even where the law doesn't require it | M |
| **Backups and recovery** | Nightly encrypted full backups + point-in-time recovery; 30-day retention; a restore drill each quarter; per-school export on demand | Publish "last restore test" date on a status page | S–M |
| **DPDP compliance work** | Data-processing agreement (school = data fiduciary, we = processor); Gujarati notice and consent flows (from PS-07/08); verifiable parental consent; rights-request queue (PS-10); retention and deletion schedules; breach playbook (72-hour reporting under the Rules); log retention; security safeguards (encryption, least-privilege, MFA for staff admins); a yearly VAPT | Core obligations apply from **13 May 2027**. Launch compliant on day one, and check the scope of the education exemptions in the Rules' Fourth Schedule with a lawyer | M + legal |
| **Migration and import** | The Excel/CSV import wizard (§5 #1); certificate and receipt numbering continuity | This decides onboarding success | M |
| **Operations** | Monitoring, error alerts, a status page, a support desk on WhatsApp with tickets, a billing system with GST invoices | | M |
| **Government data formats** | UDISE+ export, RTE claim evidence, FRC worksheet | Export only. No claim of integration with government systems | S–M |

### 4.3 Phased roadmap (all durations and team sizes are assumptions)

| Phase | Months (from start) | Goal | Build | Team (FTE) | Exit criteria |
|---|---|---|---|---|---|
| **P0 Validate** | 0–2 (Jan–Feb 2027) | Prove trustees will pay | Polish the demo with the round-4 v1.1 items (tour, presentation mode, seeded today); legal entity; DPA and privacy templates | 2 (founder-sales, product/dev lead) | 15 trustee demos; 3 signed pilot letters; 1 association session |
| **P1 MVP** | 2–6 (Mar–Jun 2027) | Pilots live by the June school start | Backend + tenancy, OTP, register import, attendance, notices + SMS/WhatsApp, fees + receipts + UPI/gateway, parent PWA, trustee dashboard, backups, DPDP basics | **5–6**: tech lead, backend dev, front-end/PWA dev, 0.5 QA, Gujarati implementation and support lead, founder-sales | 3 pilots live on 8 June; 0 data-loss; DPDP checklist done before 13 May 2027 |
| **P2 Product-market fit** | 6–12 (Jul–Dec 2027) | Convert pilots, reach 25–30 schools | Exams and report cards, certificates, RTE claim pack, UDISE+ export, admission funnel, year-rollover wizard, usage reports, billing | **8–9**: + 1 developer, + 1 support/onboarding, + 1 field sales | ≥ 2 of 3 pilots convert; 25 paying schools; logo churn < 10 %; NPS from trustees ≥ 40 |
| **P3 Scale in Gujarat** | 12–24 (2028) | 100–150 schools | પરિવાર tier: trust dashboard, white-label, payroll, Tally export; reseller portal; offline-first teacher sync | **12–15**: support grows at about 1 per 40 schools | Two resellers productive; support response met in June; gross margin ≥ 60 % |
| **P4 Second state** | 24–36 | 5 pilots in Maharashtra | Language pack system (Marathi), state rules engine for RTE and fees | 15–18 | Same pilot criteria as P1 |

**Indicative burn (assumption):** P1 about ₹6–8 lakh a month (salaries at tier-2 Gujarat rates plus cloud, DLT, legal and travel). At 30 schools × ≈ ₹33,000 the ARR is about ₹10 lakh, so the business needs funding or a services sideline until roughly 150–200 schools. **This is the biggest business risk and should be decided before P1.**

---

## 5. Product features that drive sales and retention (not already in the backlog)

Checked against 03-backlog (v1–v1.4 lists, privacy PS-01–37) and rounds 1–4. **Impact** 1–5 (sales + retention). **Effort** S = 1, M = 2, L = 3. **Score = Impact × (4 − Effort)**, so higher is better.

| # | Feature (Gujarati label) | What it does | Drives | Impact | Effort | Score |
|---|---|---|---|---|---|---|
| 1 | **Excel register import (ઍક્સેલથી આયાત)** | Upload the clerk's existing .xlsx/.csv; auto-match Gujarati and English column headers; normalise Gujarati/ASCII digits and dates; flag duplicates and missing mobiles; preview before saving | Onboarding in 10 minutes, the #1 sales objection | 5 | M | **10** |
| 2 | **No-lock-in export (તમારો ડેટા, તમારો જ)** | One click: full Excel workbook + PDF archive of receipts and certificates + JSON. A contract clause: 90 days' read access after exit, deletion certificate | Trust at the sale; paradoxically lowers churn | 5 | S | **15** |
| 3 | **Year-end rollover wizard (નવું વર્ષ)** | Promote classes, issue LCs for leavers, carry dues forward, load the new fee structure, new receipt series, archive the old year | Rollover is the #1 churn moment | 5 | M | **10** |
| 4 | **Cash day-close and bank deposit match (રોકડ મેળ)** | The clerk closes the day: cash counted vs receipts; deposit slip entry; the trustee sees mismatches | The trustee's strongest buying reason: leakage control | 5 | M | **10** |
| 5 | **DPDP kit for schools (DPDP તૈયારી)** | Gujarati privacy notice, purpose-wise consent forms, a record of processing, a breach playbook, a rights-request log, a printable "compliance status" page for the trust | Urgency before 13 May 2027 | 5 | M | **10** |
| 6 | **Onboarding checklist "૩૦ દિવસમાં ચાલુ"** | A visible 12-step checklist (import, fee set-up, teachers invited, first notice, first receipt…) with progress shown to the trustee | Prevents a bad first month | 4 | S | **12** |
| 7 | **Monthly trustee usage report (માસિક અહેવાલ)** | Automatic 1-page PDF/WhatsApp: attendance days captured, receipts, notices read %, time saved, open issues | Shows value before renewal | 4 | S | **12** |
| 8 | **White-label per school** | School name, logo, colours, a subdomain (school.example.in), receipt header, the SMS/WhatsApp sender name | The trustee sees *his* school, not our brand | 4 | S | **12** |
| 9 | **Multi-school trust dashboard (ટ્રસ્ટ ડૅશબોર્ડ)** | Totals and comparisons across the trust's schools: collections, dues, enrolment, staff, RTE claims; drill-down to school level (still aggregate-only) | Unlocks the પરિવાર tier and bigger deals | 4 | M | **8** |
| 10 | **Fee reminder ladder + per-child UPI QR (ફી યાદી)** | Polite Gujarati reminders on day 0, 7 and 21 with a QR or UPI link for the exact amount; optional UPI AutoPay mandate for instalments; never shames a child | Faster collections, a measurable ROI | 5 | M | **10** |
| 11 | **FRC fee worksheet (FRC માહિતી)** | Builds the fee-proposal or affidavit data set (enrolment, collections by head, concessions) from the year's real records, for the clerk or CA to file | Gujarat-specific; nobody national does this | 4 | M | **8** |
| 12 | **RTE claim pack and ageing (RTE દાવો)** | Per-claim evidence (enrolment, attendance), a status tracker, and ageing of unpaid reimbursements for the trustee only; extends CLK-11 and the R1-20 candidate | A real cash-flow pain for trustees | 4 | M | **8** |
| 13 | **UDISE+ / APAAR readiness check** | Flags missing PEN, name or birth-date mismatches against what the school holds, consent status for APAAR; exports a fix-list | Removes a dreaded season of data entry | 4 | M | **8** |
| 14 | **Tally export (Tally માટે)** | Fee receipts and concessions as Tally vouchers (XML/Excel) by ledger | Wins the CA as an ally | 4 | M | **8** |
| 15 | **Parent contact health (નંબર તપાસ)** | Shows which numbers bounce, have no WhatsApp, or opted out; nudges the clerk to fix them | Messaging works, so value is felt | 3 | S | **9** |
| 16 | **Transparent message wallet (સંદેશ ખાતું)** | A prepaid ledger: every SMS/WhatsApp with its cost; low-balance alert; monthly statement | Removes "surprise bill" churn | 3 | S | **9** |
| 17 | **In-app Gujarati help + WhatsApp support button (મદદ)** | 30-second help videos on each screen; a "મદદ જોઈએ" button that opens our support WhatsApp with the screen name pre-filled | Lower support load, faster answers | 4 | S | **12** |
| 18 | **School admission mini-site kit (પ્રવેશ પાનું)** | The public site (already in the demo) as a product: the school's own pages, open-day booking, Google Business Profile checklist, a shareable admission card for WhatsApp | Sells growth, not admin; ties to the Std 1 battle with English medium | 4 | M | **8** |
| 19 | **Trust/backup status page (વિશ્વાસ પાનું)** | Public page per school: data region, last backup, last restore test, uptime, privacy contact | Turns invisible safety into a sales asset | 3 | S | **9** |
| 20 | **Photo-of-register assisted import** | Photograph a handwritten Gujarati register; OCR suggests rows; the clerk confirms each | Schools with no Excel at all (segment D) | 3 | L | **3** |
| 21 | **Offline-first teacher attendance with sync** | Attendance saved offline on 2G and synced later, with conflict rules | Rural reliability | 4 | L | **4** |
| 22 | **Code escrow and continuity promise** | Source code escrow for પરિવાર; a published "if we shut down" plan | Removes the "small vendor" fear for big trusts | 3 | S | **9** |
| 23 | **Language packs (મરાઠી, हिंदी)** | Translation files, digit and number-to-words engines per language, state rule sets | Expansion beyond Gujarat | 4 | M | **8** |

**Top picks by score:** #2 export (15), #6 onboarding checklist, #7 usage report, #8 white-label and #17 in-app help (12 each), then #1 import, #3 rollover, #4 cash day-close, #5 DPDP kit and #10 fee reminders (10 each). #1, #3 and #4 should be built in P1–P2 despite M effort, because they decide the first sale and the first renewal.

**What makes schools churn, and the feature that answers it:**

| Churn cause (from implementation-failure literature and vendor blogs, 2025–26) | Answer |
|---|---|
| Bad data migration and testing | #1 import, #6 checklist |
| One short training session | Two on-site visits (setup fee), #17 help videos |
| Weak post-sale support, vendor doesn't understand Indian schools | Gujarati support person per 40 schools; June priority line |
| Leadership not involved, delegated to a mid-level person | #7 monthly trustee report, quarterly review in પરિવાર |
| Year-end rollover pain | #3 rollover wizard |
| Surprise costs (SMS) | #16 wallet, bundled messaging |
| Security and privacy worries | #5 DPDP kit, #19 status page |
| Fear of being trapped | #2 export, #22 escrow |

---

## 6. Risks

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R1 | **Free or cheap competitors** (Teachmint free tier, TACHY at ₹49, ₹30k one-time local licences) | High | High | Don't compete on price. Compete on Gujarati documents, RTE/FRC/UDISE work, local support, DPDP readiness and no lock-in. Offer the free ડેમો for comparison. Keep આરંભ at ₹45 as a floor product |
| R2 | **National ERPs add Gujarati** | Medium | Medium | Our edge is depth of Gujarati (words on receipts, gender-aware remarks, Gujarati digits) and local relationships. Lock in references and the trust network early |
| R3 | **Government platforms offer free tools** (VSK attendance monitoring, UDISE+, APAAR, DIKSHA; a possible state mandate for private schools to use a government app) | Medium | High | Never replicate the government's role; be the system that *feeds* government formats (exports). If a state attendance app becomes mandatory for private schools, add an export or one-tap sync on day one. Avoid any claim of government integration |
| R4 | **Data liability under DPDP** (penalties up to ₹200 crore for the children's-data duties and ₹250 crore for missing security safeguards, from 13 May 2027) | Medium | Very high | Clear processor role in a DPA; minimal data (no Aadhaar storage unless the school needs it, masked by default); encryption; staff MFA; audit logs; a yearly VAPT; cyber insurance; a breach playbook rehearsed. A lawyer reviews the education exemptions in the Rules |
| R5 | **Support load, especially in June** | High | High | Ratio of 1 support person per 40 schools; in-app help; the June priority line; onboarding in May, not June; refuse new go-lives after 15 June |
| R6 | **Trustees don't want a transparent digital fee record** (cash, FRC scrutiny) | Medium | Medium | Don't push. Position the cash day-close as leakage control *for the trustee*. Never report to any authority on the school's behalf. Respect the school as data fiduciary |
| R7 | **The Gujarati-medium market shrinks** (city schools moving to English medium) | Medium | Medium | Support dual-medium schools (segment B) from launch; plan the language packs (Marathi/Hindi) for year 3; sell the admission mini-site as a growth tool |
| R8 | **Cash runway**: low ARR per school and a seasonal renewal spike | High | High | Annual prepay; setup fees; March renewal invoicing; a services sideline (data clean-up, website) or funding decided before P1 |
| R9 | **RTE reimbursement politics and delays** | High (sector-wide) | Low for us | Our RTE pack is a tracker, not a promise of payment. Half-price RTE seats remove a pricing objection |
| R10 | **Messaging rule changes** (Meta rate cards change; DLT template rejections) | Medium | Medium | Abstract the messaging provider; keep SMS fallback; pass costs through a transparent wallet; register templates in April, before June |
| R11 | **Payment and refund disputes** | Low | Medium | The school is the merchant; receipts are created only on gateway confirmation; daily reconciliation; we never hold funds |
| R12 | **Resellers overpromise or discount** | Medium | Medium | Fixed price list, scripted demo (the tour), our team does onboarding, commission only on schools that pass the 30-day checklist |
| R13 | **Founder dependence in a relationship market** | High | Medium | Write the playbook (this document + the tour script), train a second Gujarati sales lead by month 9 |
| R14 | **Demo confused with a real product** | Low | High | Keep the ડેમો labels, fictional data and the footer disclaimer; never import real data into the demo file |

---

## 7. Top 8 recommendations (brief)

1. **Target the ≈ 11,000 below-slab self-financed schools, starting with Gujarati-medium primaries of 200–700 children within 80 km of Visnagar.** Do not chase CBSE city schools.
2. **Price at ₹45 / ₹90 / ₹140 per student per year (+GST)** with minimums and a ₹12,000 setup for પ્રગતિ. Sell it as "less than 3 children's fees for the whole year". Count RTE seats at half price and keep the free ડેમો tier as this file.
3. **Make the round-4 `#/tour` the fixed 5-minute trustee script** (§3.3), in presentation mode, ending with the pilot ask. Finish the v1.1 tour items first, because they are now the sales tool.
4. **Run a one-term "શાળા સાથી" pilot** with written success criteria and a guaranteed export. Convert at founding-school pricing in exchange for reference visits.
5. **Sell trustee-to-trustee before adding resellers.** Use service-credit referrals, reference visits and twice-yearly "trustee circle" evenings. Add resellers only after 25 paying schools and a written playbook.
6. **Time everything to the school year:** sell Jan–Mar, register DLT/WhatsApp in April, onboard in the May vacation, support only in June, use Diwali as the second onboarding window, and invoice renewals in March.
7. **Build the real product in 4 phases with a 5–6 person team to a June 2027 pilot**: India-hosted multi-tenant backend, OTP, DLT SMS + WhatsApp, the school as its own payment merchant, backups with restore drills, and DPDP processor work done **before 13 May 2027** (all estimates are assumptions). Decide funding before P1.
8. **Ship the retention set early:** Excel import, the no-lock-in export, the year-rollover wizard, the cash day-close, the DPDP kit and a monthly trustee usage report. They answer the main churn causes and are the strongest sales lines.

---

## 8. Hand-off notes for the PM

- **Backlog proposal:** no change to the v1.1 scope. Round 4's tour, presentation mode and seeded "today" become **sales-critical**, so keep them at the top. Add §5 #2 (export promise text on the privacy page) and §5 #19 (a demo "trust page" with fictional values) as S items to v1.2, since they strengthen the demo pitch without a backend.
- **Demo-only items that help sales:** a "white-label preview" in the demo (type a school name, see it on the header and receipt; fictional, ડેમો) would make the tour personal for each trustee (S).
- **Not for the demo:** OTP, real messaging, real payments, real data import. These belong to the real product (§4) and would break the demo's privacy promise.
- **Open questions for the user:** (1) Is this a commercial path to pursue, or a portfolio exercise? (2) Funding model: bootstrap with services, or raise? (3) Should the vendor or each school be the DLT principal entity?

---

## Sources consulted (searched 9 December 2026)

Search snippets were used where a page could not be opened (deshgujarat.com was not reachable from this session); figures from those are marked in the text with their publication date and should be verified before external use. Vendor pages are marketing, not independent evidence.

**Market size and Gujarat policy**
- A. C. Mehta, "School education in Gujarat: where do we stand" (UDISE+ 2021-22 to 2024-25), Oct 2025: https://educationforallinindia.com/school-education-in-gujarat-where-do-we-stand-a-comprehensive-analysis-based-on-udise-data-2021-22-to-2024-25/
- UDISE+ 2024-25 booklet (MoE): https://dashboard.udiseplus.gov.in/report-new-v.6-demo2025/static/media/UDISE%2B2024_25_Booklet_existing.118ba29d4773e6372f72.pdf ; PIB release, Aug 2025: https://pib.gov.in/PressReleasePage.aspx?PRID=2161543
- DeshGujarat, "Affidavit process for over 11k Swanirbhar schools to go online", 24 Dec 2024: https://deshgujarat.com/2024/12/24/affidavit-process-for-over-11k-swanirbhar-schools-to-go-online-in-gujarat
- DeshGujarat, "Gujarat schools asked to submit fee affidavits online from Sept 1", 23 Aug 2025: https://deshgujarat.com/2025/08/23/gujarat-schools-asked-to-submit-fee-affidavits-online-from-sept-1
- DeshGujarat, "Gujarat FRC publishes fees of 5,780 private schools", 29 Dec 2025: https://deshgujarat.com/2025/12/29/now-check-school-fees-online-gujarat-frc-publishes-fees-of-5780-private-schools-on-website/
- Gujarat Samachar, Supreme Court halts fee hike (Aug 2025): https://english.gujaratsamachar.com/news/gujarat/supreme-court-halts-the-fee-hike-by-private-schools-in-gujarat ; Amar Ujala on fee ceilings: https://results.amarujala.com/career-diary/gujarat-government-raises-upper-limit-for-fees-in-private-schools ; FRC Gujarat: https://frcgujarat.org/
- Careers360, Gujarat private schools association (≈ 15,000 self-financed schools, undated): https://news.careers360.com/gujarat-private-schools-act-against-parents-reluctant-pay-fees/amp
- Gujarat Samachar, Gujarati-medium class closures in Ahmedabad, Oct 2025: https://english.gujaratsamachar.com/news/gujarat/shift-towards-english-medium-leads-to-closure-of-gujarati-classes-from-9-to-12-in-ahmedabad-schools
- Gujarat Board academic calendar 2026-27 (classes from 8 June, 21-day Diwali, 35-day summer), 3 May 2026: https://deshgujarat.com/2026/05/03/gujarat-board-schools-academic-calendar-2026-27-classes-from-june-8-21-days-diwali-vacation-35-days-summer-vacation/

**RTE**
- Gujarat Samachar, 86,274 RTE admissions 2025-26, 42 % English medium (Apr 2025): https://english.gujaratsamachar.com/news/gujarat/over-86000-students-admitted-under-rte-in-gujarat-42-per-cent-chose-english-medium
- DeshGujarat, RTE income limit raised to ₹6 lakh, 15 Mar 2025: https://deshgujarat.com/2025/03/15/gujarat-govt-increases-income-limit-for-std-1-rte-school-admissions
- DeshGujarat, RTE 2026-27 admissions begin, 4 Apr 2026: https://deshgujarat.com/2026/04/04/rte-admissions-2026-27-begin-today-in-gujarat-over-84000-seats-available/
- Free Press Journal, Ahmedabad schools told to submit RTE details for reimbursement: https://www.freepressjournal.in/amp/education/private-schools-in-ahmedabad-warned-to-submit-rte-student-details-for-fee-reimbursement
- CCS, "Reimbursements under RTE Section 12(2): Too Little, Too Late" (2021): https://ccs.in/sites/default/files/2023-02/Reimbursements_under_RTE_RR2021.pdf ; Careers360, Tamil Nadu schools seek pending 2025-26 dues (Aug 2026): https://news.careers360.com/tamil-nadu-private-schools-seek-higher-rte-reimbursement-clearance-of-pending-dues ; Citizen Matters on pending reimbursements: https://citizenmatters.in/schools-await-pending-rte-reimbursements-as-high-as-a-crore/

**DPDP**
- DPDP Act 2023 text (Schedule of penalties): https://www.indiacode.nic.in/bitstream/123456789/22037/2/a2023-22.pdf
- PIB explainer on DPDP Rules, 17 Nov 2025: https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf
- LiveLaw, DPDP Rules 2025 notified (parental consent), Nov 2025: https://www.livelaw.in/amp/top-stories/digital-personal-data-protection-rules-2025-notified-309928
- Grant Thornton DPDP Rules flyer (penalties from 13 May 2027), Nov 2025: https://www.grantthornton.in/globalassets/1.-member-firms/india/assets/pdfs/flyers/dpdp-rules-nov-2025.pdf
- S.S. Rana / Chambers, schools and children's data compliance (2026): https://ssrana.in/articles/schools-coaching-centres-platforms-processing-childrens-data-are-you-compliant/ ; ORF on DPDP Rules and child data safety: https://www.orfonline.org/expert-speak/dpdp-rules-and-the-future-of-child-data-safety

**Pricing and sales channels**
- TACHY pricing: https://tachy.in/pricing.php
- NLET cost breakdown: https://nletschool.com/cost-breakdown-of-implementing-a-school-management-system-in-india ; Codingclave cost guide 2026: https://codingclave.com/guides/school-management-software-cost-india-2026 ; Vapstech cost 2026: https://vapstech.azurewebsites.net/?p=16530 ; Edutinker on ERP pricing: https://edutinker.com/?p=39687
- Teachmint: fitgap listing (free plan from 1 Apr 2025): https://us.fitgap.com/products/021746/teachmint ; Capterra: https://capterra.com/p/163105/Teachmint/ ; Codingclave picks 2026: https://codingclave.com/blog/best-school-management-software-india-2026
- VidyalayaERP on Capterra: https://www.capterra.com/p/10016852/VidyalayaERP/
- Cyber School Manager partner programme: https://www.cyberschoolmanager.com/partner-with-csm ; IndiaMART school software listings: https://m.indiamart.com/impcat/school-software.html ; SaaS ERP reseller licence listing: https://www.indiabizforsale.com/business/buy/saas-based-school-erp-offering-license-source-code-sl022921

**Messaging and payments**
- Meta, Pricing on the WhatsApp Business Platform (per-message since 1 Jul 2025): https://developers.facebook.com/docs/whatsapp/pricing ; MyOperator India 2026: https://myoperator.com/blog/whatsapp-business-api-pricing-india-2026 ; AiSensy update 1 Jan 2026: https://m.aisensy.com/blog/whatsapp-per-message-pricing-update-effective-january-1-2026/
- Message Central A2P SMS pricing India: https://www.messagecentral.com/blog/a2p-sms-pricing-india ; SMS Gateway Hub DLT charges (2025): https://crm.smsgatewayhub.com/knowledge-base/article/dlt-registration-charges-cost-breakdown-in-india ; Schoolites SMS: https://schoolites.com/school-sms-software ; Decipher on WhatsApp vs SMS (Jul 2026): https://decipherconsultancy.in/whatsapp-vs-sms-transactional.html
- Razorpay, gateway pricing for schools: https://razorpay.com/blog/payment-gateway-pricing-for-schools-edtech-ngos-and-government-bodies-in-india/ ; Razorpay x Edumerge case: https://razorpay.com/blog/streamlining-admissions-simplifying-payments-how-edumerge-razorpay-are-powering-bengalurus-top-school-clarence-high-school/ ; Cashfree education: https://www.cashfree.com/payment-gateway-for-education-businesses/ ; PhonePe PG education: https://business.phonepe.com/education-payment-gateway ; Business Today on UPI MDR for school fees, 15 Sep 2026: https://www.businesstoday.in/personal-finance/news/story/are-school-college-fee-payments-exempt-from-standard-upi-mdr-heres-the-answer-555734-2026-09-15

**Churn and implementation**
- OpenEduCat, why ERP implementations fail in education: https://www.openeducat.org/blog/blogs-1/post/why-erp-implementation-fail-in-educational-institutes-10 ; EasyEdulab, implementation mistakes (Feb 2026): https://easyedulab.com/blog/2026/02/school-software-implementation-mistakes-fixes ; iReava, 5 mistakes: https://www.ireava.com/blog/?p=431 ; Peacksoft, why ERPs fail in India: https://www.peacksoft.com/why-erps-fail-in-india

**Government platforms and data burden**
- NITI frontier tech, Gujarat Vidya Samiksha Kendra: https://frontiertech.niti.gov.in/story/data-driven-classrooms-gujarats-vidya-samiksha-kendra-ushers-in-smart-governance-in-education
- Careers360, APAAR ID mandate pressure (2026): https://news.careers360.com/cbse-board-exams-2026-apaar-id-must-loc-school-students-panic-link-aadhaar-academic-bank-of-credit-digilocker-data-privacy-nep ; Citizen Matters on APAAR data security: https://citizenmatters.in/is-your-childs-data-secure-under-the-apaar-id-programme/

**Not verified and therefore not used as fact:** Gujarat's current per-child RTE reimbursement amount and payment delays in 2025-26 (no Gujarat-specific source found); whether private schools in Gujarat must report attendance to VSK; the exact current INR WhatsApp rate card; the education-specific UPI MDR rule; reseller commission norms (vendor pages only). All tier prices, costs, team sizes, timelines and conversion targets in this document are planning assumptions.
