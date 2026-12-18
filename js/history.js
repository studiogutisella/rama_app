/* =====================================================================
   RAMA — historial para deshacer y rehacer (Undo / Redo)
   ===================================================================== */
(function (Rama) {
  'use strict';
  const { S, norm } = Rama;
  const { undoBtn, redoBtn } = Rama.dom;
  const MAX_HIST = 40;

  function syncHistoryBtns() {
    if (undoBtn) undoBtn.disabled = !S.undoStack.length;
    if (redoBtn) redoBtn.disabled = !S.redoStack.length;
  }

  /* guarda una instantánea del árbol antes de mutarlo */
  function checkpoint(snap = JSON.stringify(S.root)) {
    if (!S.root) return;
    if (S.undoStack.length && S.undoStack[S.undoStack.length - 1] === snap) return;
    S.undoStack.push(snap);
    if (S.undoStack.length > MAX_HIST) S.undoStack.shift();
    S.redoStack.length = 0;
    syncHistoryBtns();
  }

  function restoreSnap(json) {
    if (S.editing) {
      S.editing = null;
    }
    const parsed = JSON.parse(json);
    norm(parsed);
    S.root = parsed;
    Rama.rebuildIndex();
    if (S.sel && !Rama.find(S.sel)) S.sel = null;
    Rama.render();
  }

  function undo() {
    if (!S.undoStack.length) return;
    const prev = S.undoStack.pop();
    S.redoStack.push(JSON.stringify(S.root));
    restoreSnap(prev);
    syncHistoryBtns();
    Rama.toast('Deshecho');
  }

  function redo() {
    if (!S.redoStack.length) return;
    const next = S.redoStack.pop();
    S.undoStack.push(JSON.stringify(S.root));
    restoreSnap(next);
    syncHistoryBtns();
    Rama.toast('Rehecho');
  }

  Object.assign(Rama, { checkpoint, undo, redo, syncHistoryBtns });
})(window.Rama = window.Rama || {});
