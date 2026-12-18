/* =====================================================================
   RAMA — rendering, animación y ciclo principal
   ===================================================================== */
(function (Rama) {
  'use strict';
  const {
    S, DUR, DUR_LIVE,
    rebuildIndex, find, parentOf, countDesc, doneFrac, visibleNodes, visibleOrder,
    computeLayout, save, updatePanel, closePop
  } = Rama;
  const { edgesSvg, nodesL, panelEl, statsEl } = Rama.dom;

  /* ---------- construcción de nodos DOM ---------- */
  function buildNodeEl(n) {
    const el = document.createElement('div');
    el.className = 'node';
    el.dataset.id = n.id;
    el.innerHTML =
      `<div class="tools">
         <button class="tb add" data-act="add"  title="Añadir prerrequisito (Tab)" aria-label="Añadir prerrequisito"><svg class="ic"><use href="#i-plus"/></svg></button>
         <button class="tb mv up" data-act="up" title="Mover arriba (Alt+↑)" aria-label="Mover arriba"><svg class="ic"><use href="#i-up"/></svg></button>
         <button class="tb mv dn" data-act="dn" title="Mover abajo (Alt+↓)" aria-label="Mover abajo"><svg class="ic"><use href="#i-down"/></svg></button>
         <button class="tb del" data-act="del"  title="Eliminar este paso (Supr)" aria-label="Eliminar paso"><svg class="ic"><use href="#i-trash"/></svg></button>
       </div>
       <button class="chev" data-act="chev" title="Colapsar / expandir rama" aria-label="Colapsar o expandir rama"><svg class="ic"><use href="#i-chev"/></svg></button>
       <span class="hidn"></span>
       <span class="ord"></span>
       <button class="check" data-act="done" title="Marcar completado — marca también toda la rama" aria-label="Marcar como completado"><svg class="ic"><use href="#i-check"/></svg></button>
       <div class="label"></div>
       <i class="prog"></i>`;
    return el;
  }

  function updateNodeEl(el, n, idx) {
    el.classList.toggle('root',   n === S.root);
    el.classList.toggle('done',   n.done);
    el.classList.toggle('sel',    n.id === S.sel);
    el.classList.toggle('closed', n.collapsed && n.children.length > 0);

    const lb = el.querySelector('.label');
    if (!(S.editing && S.editing.id === n.id)) {
      lb.textContent = n.text || (n === S.root ? 'Escribe tu objetivo…' : '···');
      lb.classList.toggle('empty', !n.text);
    }
    el.querySelector('.ord').textContent  = String(idx + 1).padStart(2, '0');
    el.querySelector('.chev').style.display = n.children.length ? '' : 'none';
    el.querySelector('.hidn').textContent = n.children.length ? String(countDesc(n)) : '';
    const p = parentOf(n);
    const siblings = p ? p.children : [];
    const sibIdx = p ? siblings.indexOf(n) : -1;
    const up = el.querySelector('.up');
    const dn = el.querySelector('.dn');
    if (up && dn) {
      const showMv = p && siblings.length > 1;
      up.style.display = showMv ? '' : 'none';
      dn.style.display = showMv ? '' : 'none';
      up.disabled = sibIdx <= 0;
      dn.disabled = sibIdx >= siblings.length - 1;
    }
    const db = el.querySelector('.del');
    if (db) db.style.display = n === S.root ? 'none' : '';

    const pr = el.querySelector('.prog');
    if (n.children.length && !n.done) {
      const f = doneFrac(n);
      pr.style.display = '';
      el.style.setProperty('--p', f.toFixed(3));
      el.classList.toggle('ready', f >= .999);
    } else {
      pr.style.display = 'none';
      el.classList.remove('ready');
    }
  }

  /* ---------- dibujo (reutiliza <path> SVG) ---------- */
  function syncEdgeEls(E) {
    const seen = new Set();
    for (const ed of E) {
      seen.add(ed.cid);
      let path = S.edgeEls.get(ed.cid);
      if (!path) {
        path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        edgesSvg.appendChild(path);
        S.edgeEls.set(ed.cid, path);
      }
      path.classList.toggle('on', !!ed.done);
    }
    for (const [cid, path] of S.edgeEls) {
      if (!seen.has(cid)) {
        path.remove();
        S.edgeEls.delete(cid);
      }
    }
  }

  function draw() {
    for (const [id, p] of S.pos) {
      const el = S.elMap.get(id); if (!el) continue;
      el.style.transform = `translate(${p.x}px, ${p.y}px) scale(${p.s})`;
      el.style.opacity = p.o;
    }
    for (const ed of S.edges) {
      const path = S.edgeEls.get(ed.cid);
      const p = S.pos.get(ed.pid), c = S.pos.get(ed.cid);
      if (!path || !p || !c) continue;
      const y1 = p.y + p.h / 2, y2 = c.y + c.h / 2, x1 = p.x, x2 = c.x + c.w;
      const mx = Math.max(18, (x1 - x2) / 2);
      path.setAttribute('d', `M ${x1} ${y1} C ${x1 - mx} ${y1}, ${x2 + mx} ${y2}, ${x2} ${y2}`);
    }
  }

  /* ---------- animación ---------- */
  function animateTo(T, E, dur = DUR) {
    S.edges  = E;
    S.target = T;
    syncEdgeEls(E);
    cancelAnimationFrame(S.animId);
    if (dur <= 0) {
      S.pos = new Map(T);
      draw();
      return;
    }

    const from = new Map();
    for (const [id, t] of T) {
      const cur = S.pos.get(id);
      if (cur) {
        from.set(id, { x: cur.x, y: cur.y, s: cur.s ?? 1, o: cur.o ?? 1 });
      } else {
        const pid = parentOf(find(id))?.id || null;
        const pp  = T.get(pid) || t;
        from.set(id, { x: pp.x + pp.w - t.w, y: pp.y + pp.h / 2 - t.h / 2, s: .55, o: 0 });
      }
    }

    S.pos = new Map();
    for (const [id, f] of from) S.pos.set(id, { ...f });

    const t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      for (const [id, f] of from) {
        const t = T.get(id), c = S.pos.get(id); if (!c) continue;
        c.x = f.x + (t.x - f.x) * e;
        c.y = f.y + (t.y - f.y) * e;
        c.s = f.s + (1 - f.s) * e;
        c.o = f.o + (1 - f.o) * e;
        c.w = t.w; c.h = t.h;
      }
      draw();
      if (k < 1) S.animId = requestAnimationFrame(step);
      else { S.pos = new Map(T); draw(); }
    };
    S.animId = requestAnimationFrame(step);
  }

  /* ---------- re-layout en vivo ---------- */
  function relayout(dur = DUR_LIVE) {
    const vis   = visibleNodes();
    const sizes = new Map();
    for (const { n } of vis) {
      const el = S.elMap.get(n.id); if (!el) continue;
      sizes.set(n.id, { w: el.offsetWidth, h: el.offsetHeight });
    }
    const { T, E } = computeLayout(vis, sizes);
    animateTo(T, E, dur);
  }

  /* ---------- actualización de cabecera ---------- */
  function updateHeader() {
    const m = S.root ? S.metrics.get(S.root.id) : null;
    const total = m ? m.desc : 0;
    const done  = m ? m.doneDesc : 0;
    statsEl.textContent = total
      ? `${total} ${total === 1 ? 'paso' : 'pasos'} · ${done} ${done === 1 ? 'listo' : 'listos'}`
      : 'sin pasos todavía';
  }

  /* ---------- actualización de selección ---------- */
  function updateSel() {
    for (const [id, el] of S.elMap) el.classList.toggle('sel', id === S.sel);
  }

  /* ---------- render principal ---------- */
  function render() {
    closePop();
    rebuildIndex();
    const vis    = visibleNodes();
    const ordMap = new Map(visibleOrder().map((n, i) => [n.id, i]));

    /* sincronizar DOM (fase de escritura) */
    const seen = new Set();
    for (const { n } of vis) {
      let el = S.elMap.get(n.id);
      if (!el) { el = buildNodeEl(n); nodesL.appendChild(el); S.elMap.set(n.id, el); }
      updateNodeEl(el, n, ordMap.get(n.id));
      seen.add(n.id);
    }
    for (const [id, el] of [...S.elMap]) {
      if (!seen.has(id)) { el.remove(); S.elMap.delete(id); S.pos.delete(id); }
    }

    /* medir (fase de lectura: un único reflow) */
    const sizes = new Map();
    for (const { n } of vis) {
      const el = S.elMap.get(n.id);
      sizes.set(n.id, { w: el.offsetWidth, h: el.offsetHeight });
    }

    const { T, E } = computeLayout(vis, sizes);
    animateTo(T, E);

    updateHeader();
    if (panelEl.classList.contains('open')) updatePanel();
    save();
  }

  Object.assign(Rama, {
    buildNodeEl, updateNodeEl, draw, animateTo,
    relayout, updateHeader, updateSel, render
  });
})(window.Rama = window.Rama || {});
