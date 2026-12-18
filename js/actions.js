/* =====================================================================
   RAMA — acciones sobre el árbol
   ===================================================================== */
(function (Rama) {
  'use strict';
  const {
    S, N, esc, short,
    parentOf, countDesc, setSub, checkpoint,
    render, updateSel, openPop, closePop, toast, ensureVisible
  } = Rama;

  function select(n) {
    S.sel = n.id;
    updateSel();
  }

  function addChild(parent) {
    if (S.editing) Rama.commitEdit();
    checkpoint();
    const n = N('');
    parent.children.push(n);
    parent.collapsed = false;
    S.sel = n.id;
    render();
    ensureVisible(n);
    Rama.startEdit(n);
  }

  function addSibling(n) {
    if (n === S.root) return addChild(S.root);
    if (S.editing) Rama.commitEdit();
    checkpoint();
    const p = parentOf(n);
    const m = N('');
    p.children.splice(p.children.indexOf(n) + 1, 0, m);
    S.sel = m.id;
    render();
    ensureVisible(m);
    Rama.startEdit(m);
  }

  function moveSibling(n, dir) {
    if (n === S.root) return;
    const p = parentOf(n); if (!p) return;
    const idx = p.children.indexOf(n);
    const ni  = idx + dir;
    if (ni < 0 || ni >= p.children.length) return;
    checkpoint();
    [p.children[idx], p.children[ni]] = [p.children[ni], p.children[idx]];
    render();
    ensureVisible(n);
  }

  function removeNodeRaw(n) {
    const p = parentOf(n); if (!p) return;
    p.children.splice(p.children.indexOf(n), 1);
    if (S.sel === n.id) S.sel = null;
  }

  /* Reglas de marcado (dirección única):
     · marcar una madre  → marca toda su rama hacia abajo
     · marcar una hija   → no toca a su madre, nunca
     · desmarcar una hija cuyas madres estaban marcadas
       las desmarca en cadena */
  function toggleDone(n) {
    checkpoint();
    const v = !n.done;
    setSub(n, v);
    if (!v) {
      let p = parentOf(n);
      while (p && p.done) { p.done = false; p = parentOf(p); }
    }
    render();
  }

  function askDelete(n) {
    if (n === S.root) {
      toast('La raíz no se puede eliminar — usa «Empezar de cero»');
      return;
    }
    const cnt = countDesc(n);
    if (!cnt) { checkpoint(); removeNodeRaw(n); render(); toast('Paso eliminado'); return; }

    const box = document.createElement('div');
    box.innerHTML =
      `<p>¿Eliminar <b>«${esc(short(n.text))}»</b> y sus <b>${cnt}</b> pasos anidados?</p>
       <div class="row"><button class="mini n">Cancelar</button><button class="mini d">Eliminar</button></div>`;
    box.querySelector('.mini.n').onclick = closePop;
    box.querySelector('.mini.d').onclick = () => {
      checkpoint(); removeNodeRaw(n); render(); toast('Rama eliminada');
    };
    const el = S.elMap.get(n.id);
    const r  = el ? el.getBoundingClientRect() : { left: innerWidth / 2, bottom: innerHeight / 2 };
    openPop(box, r.left - 20, r.bottom + 10);
  }

  Object.assign(Rama, {
    select, addChild, addSibling, moveSibling, removeNodeRaw, toggleDone, askDelete
  });
})(window.Rama = window.Rama || {});
