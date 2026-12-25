/* =========================================================
   V11-13 · White-label preview "તમારી શાળાનું નામ" (R5 / D12)
   localStorage['anandvan.brand'] = {v:1, name, nameEn, place, accent, at}; not cleared by data reset.
   ========================================================= */
function brandDraft() { if (!UI.brand) { const b = BRAND || BRAND_DEFAULT; UI.brand = { name: BRAND ? b.name : '', nameEn: BRAND ? b.nameEn : '', place: BRAND ? b.place : '', accent: b.accent }; } return UI.brand; }
const brandLen = s => Array.from(String(s || '').trim()).length;
function brandValid(d) { const n = brandLen(d.name); return n >= 2 && n <= 40 && brandLen(d.nameEn) <= 40 && brandLen(d.place) <= 30; }
function brandPreview(d) {
  const name = String(d.name || '').trim() || BRAND_DEFAULT.name, place = String(d.place || '').trim() || BRAND_DEFAULT.place;
  return `<div class="bp" style="--brand:${esc(d.accent)}">
    <figure class="bp-hdr"><figcaption class="xs muted">હેડર</figcaption><div class="bp-bar">${emblem(34)}<span class="bname"><b>${esc(name)}</b><small>${esc(place)} · ${demo('પૂર્વદર્શન')}</small></span></div></figure>
    <div class="bp-docs"><figure><figcaption class="xs muted">ફી પાવતી</figcaption><div class="doc sealed bp-doc">${wm()}<div class="dh"><b>${esc(name)}</b><div class="small">${esc(place)}</div><h3>ફી પાવતી</h3></div><p class="small mb0">પાવતી નં. AVR/${gu(AYS())}/૦૪૫૭ · ₹૩,૧૩૦</p>${sealSvg({ name, place })}</div></figure>
    <figure><figcaption class="xs muted">પ્રમાણપત્ર</figcaption><div class="doc cert sealed bp-doc">${wm()}<div class="dh"><b>${esc(name)}</b><div class="small">${esc(place)}</div><h3>બોનાફાઇડ પ્રમાણપત્ર</h3></div><p class="small mb0">${L('આથી પ્રમાણિત કરવામાં આવે છે કે…', 'This is to certify that…')}</p>${sealSvg({ name, place })}</div></figure></div></div>`;
}
VIEWS.brand = {
  title: 'તમારી શાળાનું નામ', en: 'Your school name',
  render() {
    const d = brandDraft(); const n = brandLen(d.name); const ok = brandValid(d);
    return pageHead('ડેમો · પૂર્વદર્શન', 'તમારી શાળાનું નામ (પૂર્વદર્શન)', L('આ ડેમો આપની શાળાના નામે કેવો દેખાશે? નામ ફક્ત આ બ્રાઉઝરમાં રહે છે — ક્યાંય મોકલાતું નથી.', 'How would this demo look under your school\'s name? The name stays only in this browser — it is not sent anywhere.')) + `<div class="g2 brand-g" style="align-items:start">
      <form class="card fgrid" data-form="brand" novalidate>
        <div class="f"><label for="br-n">${L('શાળાનું નામ (ગુજરાતી) *', 'School name (Gujarati) *')}</label><input id="br-n" name="name" type="text" value="${esc(d.name)}" maxlength="60" placeholder="${esc(BRAND_DEFAULT.name)}" autocomplete="off" data-inp="brandIn" aria-describedby="br-nc" required><span class="xs muted" id="br-nc" aria-live="polite"><span class="${n > 40 ? 'bad-t' : ''}">${gu(n)}/${gu(40)}</span> · ઓછામાં ઓછા ${gu(2)} અક્ષર</span></div>
        <div class="f"><label for="br-e">${L('નામ (English, વૈકલ્પિક)', 'Name (English, optional)')}</label><input id="br-e" name="nameEn" type="text" value="${esc(d.nameEn)}" maxlength="60" lang="en" autocomplete="off" data-inp="brandIn"></div>
        <div class="f"><label for="br-p">${L('ગામ / શહેર (વૈકલ્પિક)', 'Village / city (optional)')}</label><input id="br-p" name="place" type="text" value="${esc(d.place)}" maxlength="40" placeholder="${esc(BRAND_DEFAULT.place)}" autocomplete="off" data-inp="brandIn"></div>
        <fieldset class="f swatches"><legend class="flabel">રંગ</legend><div class="sw-row">${BRAND_ACCENTS.map(([t, c]) => `<label class="swc" title="${t}"><input type="radio" name="accent" value="${c}" ${d.accent === c ? 'checked' : ''} data-chg="brandIn"><span class="dot" style="background:${c}"></span><span class="xs">${t}</span></label>`).join('')}</div></fieldset>
        <div class="row"><button class="btn pri" type="submit" id="br-go" ${ok ? '' : 'disabled'}>${icon('check')} ${L('લાગુ કરો', 'Apply')}</button>${BRAND ? `<button class="btn ghost" type="button" data-act="brandReset">${icon('undo')} મૂળ નામ પાછું</button>` : ''}</div>
        <p class="xs muted mb0">${L('"નમૂનો / ડેમો" વૉટરમાર્ક અને "કાલ્પનિક શાળા — ડેમો" નોંધ હંમેશાં રહેશે. ડેમો ડેટા રીસેટ કરવાથી નામ જતું નથી.', 'The "Sample / Demo" watermark and "Fictional school — demo" note will always stay. Resetting demo data does not remove the name.')}</p></form>
      <section class="card" aria-labelledby="bp-h"><h2 id="bp-h">${L('જીવંત પૂર્વદર્શન', 'Live preview')}</h2><div id="bp-out">${brandPreview(d)}</div></section></div>`;
  }
};
function brandRead() { const f = $('form[data-form=brand]'); if (!f) return brandDraft(); const fd = formData(f); return Object.assign(brandDraft(), { name: fd.name || '', nameEn: fd.nameEn || '', place: fd.place || '', accent: fd.accent || BRAND_DEFAULT.accent }); }
INP.brandIn = CHG.brandIn = () => {
  const d = brandRead(); const n = brandLen(d.name);
  $('#br-nc').innerHTML = `<span class="${n > 40 ? 'bad-t' : ''}">${gu(n)}/${gu(40)}</span> · ઓછામાં ઓછા ${gu(2)} અક્ષર`;
  $('#br-go').disabled = !brandValid(d); $('#bp-out').innerHTML = brandPreview(d);
};
function saveBrand(o) { try { if (o) localStorage.setItem(BRAND_KEY, JSON.stringify(o)); else localStorage.removeItem(BRAND_KEY); } catch (e) { /* storage blocked: preview lasts for this tab only */ } loadBrand(); if (o && !BRAND) BRAND = { name: o.name, nameEn: o.nameEn, place: o.place || BRAND_DEFAULT.place, accent: o.accent }; applyBrandToken(); }
FORMS.brand = (form, fd) => {
  const d = brandRead(); if (!brandValid(d)) return;
  saveBrand({ v: 1, name: d.name.trim(), nameEn: d.nameEn.trim(), place: d.place.trim(), accent: BRAND_ACCENTS.some(a => a[1] === d.accent) ? d.accent : BRAND_DEFAULT.accent, at: nowISO() });
  UI.brand = null; rerender(); toast('પૂર્વદર્શન લાગુ થયું — હેડર, પાવતી અને પ્રમાણપત્રમાં નવું નામ', 'ok');
};
ACT.brandReset = () => { saveBrand(null); UI.brand = null; rerender(); toast('મૂળ નામ પાછું આવ્યું', 'ok'); };
