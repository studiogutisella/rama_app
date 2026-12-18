/* =====================================================================
   RAMA — popover de confirmación y toast
   ===================================================================== */
(function (Rama) {
  'use strict';
  const { S, clamp } = Rama;
  const { pop, toastEl } = Rama.dom;

  /* ---------- popover ---------- */
  function handlePopOut(e) {
    if (!pop.contains(e.target)) closePop();
  }

  function openPop(content, x, y) {
    pop.replaceChildren(content);
    pop.classList.add('on');
    pop.style.left = '0px';
    pop.style.top  = '0px';
    const w = pop.offsetWidth, h = pop.offsetHeight;
    pop.style.left = clamp(x, 10, innerWidth - w - 10) + 'px';
    pop.style.top  = clamp(y, 62, innerHeight - h - 10) + 'px';
    clearTimeout(S.popT);
    S.popT = setTimeout(() => document.addEventListener('pointerdown', handlePopOut), 0);
  }

  function closePop() {
    pop.classList.remove('on');
    document.removeEventListener('pointerdown', handlePopOut);
  }

  /* ---------- toast ---------- */
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(S.toastT);
    S.toastT = setTimeout(() => toastEl.classList.remove('on'), 1900);
  }

  Object.assign(Rama, { openPop, closePop, toast });
})(window.Rama = window.Rama || {});
