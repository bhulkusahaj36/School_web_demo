/* =========================================================
   Batch B view hooks (after the staff views exist)
   ========================================================= */
/* V11-11: teacher home ends with the class-level "આજનો વર્ગ સંદેશ" */
(() => { const r = VIEWS.teacher.render; VIEWS.teacher.render = q => r.call(VIEWS.teacher, q) + classMsgCard(); })();
