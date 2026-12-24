
/* =========================================================
   BOOT
   ========================================================= */
(function boot() {
  try { loadSession(); } catch (e) { /* session falls back to defaults */ }
  try { load(); } catch (e) { S = seed(); }
  loadBrand(); applyBrandToken();
  document.documentElement.lang = SES.lang === 'en' ? 'en' : 'gu';
  kpiPrime(false); document.documentElement.toggleAttribute('data-present', !!SES.present);
  wireEvents();
  lockBoot();
  saverBoot();
  renderStorageWarn();
  render();
  I18N.sync();
  if (damagedStore) toast(L('સાચવેલો ડેટા વાંચી શકાયો નહીં. મૂળ ડેમો ડેટા ખૂલ્યો છે; જૂના ડેટાની નકલ આ ઉપકરણ પર રાખી છે.', 'Saved data could not be read. The original demo data is open; a copy of the old data is kept on this device.'), 'bad');
})();
