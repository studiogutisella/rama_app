/* =====================================================================
   RAMA — punto de entrada
   Desglose visual de tareas (WBS)
   100% frontend · sin dependencias · funciona en file:// y GitHub Pages
   ===================================================================== */
(function (Rama) {
  'use strict';
  const {
    S, demo, load, loadOpts, syncOptControls,
    initEvents, render, fitView, applyCam
  } = Rama;

  /* ---------- arranque ---------- */
  S.root = load() || demo();

  loadOpts();
  syncOptControls();
  initEvents();
  render();
  fitView(false);
  applyCam();

  /* re-medir cuando carguen las fuentes web para evitar solapes */
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (!S.editing) {
        Rama.relayout(0);
        fitView(false);
      }
    });
  }
})(window.Rama = window.Rama || {});
