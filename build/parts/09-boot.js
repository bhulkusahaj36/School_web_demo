
/* =========================================================
   BOOT
   ========================================================= */
(function boot() {
  try { loadSession(); } catch (e) { /* session falls back to defaults */ }
  try { load(); } catch (e) { S = seed(); }
  loadBrand(); applyBrandToken();
  document.documentElement.lang = SES.lang === 'en' ? 'en' : 'gu';
  wireEvents();
  lockBoot();
  saverBoot();
  renderStorageWarn();
  render();
})();
