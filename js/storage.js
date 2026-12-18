/* =====================================================================
   RAMA — persistencia en localStorage
   ===================================================================== */
(function (Rama) {
  'use strict';
  const { S, norm, KEY, OKEY } = Rama;
  const { oPrefix, pfxClear } = Rama.dom;

  /* ---------- árbol ---------- */
  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      if (d && d.root && d.root.id != null) { norm(d.root); return d.root; }
    } catch (e) { /* datos corruptos — se ignoran */ }
    return null;
  }

  function saveNow() {
    if (!S.saveT) return;
    clearTimeout(S.saveT);
    S.saveT = null;
    try { localStorage.setItem(KEY, JSON.stringify({ v: 1, root: S.root })); } catch (e) {}
  }

  function save() {
    clearTimeout(S.saveT);
    S.saveT = setTimeout(() => {
      S.saveT = null;
      try { localStorage.setItem(KEY, JSON.stringify({ v: 1, root: S.root })); } catch (e) {}
    }, 150);
  }

  /* ---------- opciones de exportación ---------- */
  function loadOpts() {
    try {
      const o = JSON.parse(localStorage.getItem(OKEY));
      if (o) Object.assign(S.opt, o);
    } catch (e) {}
  }

  function saveOpts() {
    try { localStorage.setItem(OKEY, JSON.stringify(S.opt)); } catch (e) {}
  }

  function syncOptControls() {
    document.querySelectorAll('.opt input').forEach(inp => {
      inp.checked = !!S.opt[inp.dataset.opt];
    });
    oPrefix.value = S.opt.prefix || '';
    pfxClear.hidden = !oPrefix.value.trim();
  }

  Object.assign(Rama, { load, save, saveNow, loadOpts, saveOpts, syncOptControls });
})(window.Rama = window.Rama || {});
