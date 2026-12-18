/* =====================================================================
   RAMA — utilidades y constantes
   ===================================================================== */
(function (Rama) {
  'use strict';

  /* ---------- constantes ---------- */
  Rama.KEY      = 'rama.wbs.v1';
  Rama.OKEY     = 'rama.opts.v1';
  Rama.GAPX     = 76;      // separación horizontal entre niveles
  Rama.GAPY     = 16;      // separación vertical entre nodos
  Rama.DUR      = 300;     // duración de animación normal (ms)
  Rama.DUR_LIVE = 150;     // duración de animación durante edición (ms)

  /* ---------- helpers ---------- */
  Rama.$     = s => document.querySelector(s);
  Rama.uid   = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
  Rama.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  Rama.esc   = s => s.replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  Rama.one   = t => (t || '').replace(/\s+/g, ' ').trim();
  Rama.short = t => {
    const s = Rama.one(t);
    return s.length > 42 ? s.slice(0, 42) + '…' : (s || '(sin título)');
  };
})(window.Rama = window.Rama || {});
