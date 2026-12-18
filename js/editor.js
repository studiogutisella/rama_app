/* =====================================================================
   RAMA — edición inline de nodos
   ===================================================================== */
(function (Rama) {
  'use strict';
  const { S, clamp, find, checkpoint, render, relayout, addChild, removeNodeRaw, toast } = Rama;

  function startEdit(n) {
    if (S.editing) {
      if (S.editing.id === n.id) return;
      commitEdit();
    }
    const el = S.elMap.get(n.id); if (!el) return;
    const lb = el.querySelector('.label');

    const ta = document.createElement('textarea');
    ta.className = 'edit';
    ta.rows      = 1;
    ta.spellcheck = false;
    ta.placeholder = n === S.root ? 'Escribe tu objetivo…' : 'Escribe un paso…';
    ta.value     = n.text;
    let curW = clamp(lb.getBoundingClientRect().width / S.cam.z + 34, 170, 212);
    ta.style.width = curW + 'px';
    lb.replaceChildren(ta);
    el.classList.add('editing');
    ta.focus();
    ta.setSelectionRange(ta.value.length, ta.value.length);

    const fit = () => {
      ta.style.height = 'auto';
      if (curW < 212 && ta.scrollHeight > 24) {
        curW = 212;
        ta.style.width = '212px';
      }
      ta.style.height = ta.scrollHeight + 'px';
    };
    fit();
    S.editing = { id: n.id, ta, prevText: n.text };

    ta.addEventListener('input', () => { fit(); relayout(); });
    ta.addEventListener('keydown', ev => {
      ev.stopPropagation();
      if (ev.key === 'Enter' && !ev.shiftKey)   { ev.preventDefault(); commitEdit(); }
      else if (ev.key === 'Escape')             { ev.preventDefault(); cancelEdit(); }
      else if (ev.key === 'Tab')                { ev.preventDefault(); commitEdit(); setTimeout(() => addChild(n), 0); }
    });
    ta.addEventListener('blur', () => { if (S.editing) commitEdit(); });
  }

  function commitEdit() {
    if (!S.editing) return;
    const { id, ta, prevText } = S.editing;
    S.editing = null;
    S.elMap.get(id)?.classList.remove('editing');
    const n = find(id); if (!n) return;
    const nextText = ta.value.trim();
    if (!nextText && !n.children.length && n !== S.root) {
      removeNodeRaw(n);
      toast('Paso descartado');
    } else if (nextText !== prevText) {
      checkpoint();
      n.text = nextText;
    }
    render();
  }

  function cancelEdit() {
    if (!S.editing) return;
    const { id } = S.editing;
    S.editing = null;
    S.elMap.get(id)?.classList.remove('editing');
    render();
  }

  Object.assign(Rama, { startEdit, commitEdit, cancelEdit });
})(window.Rama = window.Rama || {});
