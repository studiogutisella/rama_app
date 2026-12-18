/* =====================================================================
   RAMA — motor de layout (árbol de derecha a izquierda)
   ===================================================================== */
(function (Rama) {
  'use strict';
  const { GAPX, GAPY } = Rama;

  function computeLayout(vis, sizes) {
    /* 1) ancho de columna por profundidad (la raíz vive en la columna 0, a la derecha) */
    let maxD = 0;
    vis.forEach(v => { if (v.d > maxD) maxD = v.d; });
    const colW = new Array(maxD + 1).fill(0);
    vis.forEach(v => { colW[v.d] = Math.max(colW[v.d], sizes.get(v.n.id).w); });

    const right = new Array(maxD + 1);
    right[0] = colW[0];
    for (let d = 1; d <= maxD; d++) right[d] = right[d - 1] - colW[d - 1] - GAPX;

    // normalizar para que minX = 0
    let shift = 0;
    for (let d = 0; d <= maxD; d++) shift = Math.max(shift, -(right[d] - colW[d]));
    for (let d = 0; d <= maxD; d++) right[d] += shift;

    /* 2) posiciones verticales: hojas en cursor, padres centrados sobre sus hijos */
    let cursor = 0;
    const y = new Map();
    (function place(n) {
      const h = sizes.get(n.id).h;
      const kids = n.collapsed ? [] : n.children;
      if (!kids.length) { y.set(n.id, cursor); cursor += h + GAPY; return; }
      const start = cursor;
      kids.forEach(place);
      const last = kids[kids.length - 1];
      const c = (y.get(kids[0].id) + y.get(last.id) + sizes.get(last.id).h) / 2;
      y.set(n.id, Math.max(c - h / 2, start));
    })(vis[0].n);

    /* 3) salvaguarda anti-solape por columna (textos multilínea) */
    const byDepth = new Map();
    vis.forEach(({ n, d }) => {
      if (!byDepth.has(d)) byDepth.set(d, []);
      byDepth.get(d).push(n.id);
    });
    for (const ids of byDepth.values()) {
      const arr = ids.map(id => ({ id, y: y.get(id), h: sizes.get(id).h })).sort((a, b) => a.y - b.y);
      for (let i = 1; i < arr.length; i++) {
        const min = arr[i - 1].y + arr[i - 1].h + GAPY;
        if (arr[i].y < min) { arr[i].y = min; y.set(arr[i].id, min); }
      }
    }

    /* 4) destinos y aristas */
    const T = new Map(), E = [];
    vis.forEach(({ n, d }) => {
      const s = sizes.get(n.id);
      T.set(n.id, { x: right[d] - s.w, y: y.get(n.id), w: s.w, h: s.h, s: 1, o: 1 });
    });
    vis.forEach(({ n }) => {
      if (!n.collapsed) n.children.forEach(c => E.push({ pid: n.id, cid: c.id, done: c.done }));
    });
    return { T, E };
  }

  Rama.computeLayout = computeLayout;
})(window.Rama = window.Rama || {});
