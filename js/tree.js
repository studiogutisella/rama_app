/* =====================================================================
   RAMA — recorridos, indexación y consultas del árbol
   ===================================================================== */
(function (Rama) {
  'use strict';
  const { S } = Rama;

  /* recorrido DFS genérico */
  function eachNode(n, fn) {
    fn(n);
    n.children.forEach(c => eachNode(c, fn));
  }

  /* reconstruye índices O(1) y métricas en una sola pasada */
  function rebuildIndex() {
    S.nodeMap.clear();
    S.parentMap.clear();
    S.metrics.clear();
    if (!S.root) return;

    (function walk(n, parent) {
      S.nodeMap.set(n.id, n);
      S.parentMap.set(n.id, parent);
      let desc = 0, doneDesc = 0;
      for (const c of n.children) {
        const cm = walk(c, n);
        desc     += 1 + cm.desc;
        doneDesc += (c.done ? 1 : 0) + cm.doneDesc;
      }
      const m = { desc, doneDesc };
      S.metrics.set(n.id, m);
      return m;
    })(S.root, null);
  }

  /* busca un nodo por id — O(1) */
  function find(id) {
    return S.nodeMap.get(id) || null;
  }

  /* encuentra al padre de un nodo — O(1) */
  function parentOf(n) {
    return n ? (S.parentMap.get(n.id) || null) : null;
  }

  /* cuenta todos los descendientes — O(1) */
  function countDesc(n) {
    return n ? (S.metrics.get(n.id)?.desc ?? 0) : 0;
  }

  /* fracción de hijos completados (para barra de progreso) — O(1) */
  function doneFrac(n) {
    const m = n ? S.metrics.get(n.id) : null;
    return m && m.desc ? m.doneDesc / m.desc : 0;
  }

  /* nodos visibles considerando colapsos (pre-orden) */
  function visibleNodes() {
    const o = [];
    (function w(n, d) {
      o.push({ n, d });
      if (!n.collapsed) n.children.forEach(c => w(c, d + 1));
    })(S.root, 0);
    return o;
  }

  /* nodos visibles en post-orden (bottom-up para ejecución) */
  function visibleOrder() {
    const o = [];
    (function w(n) {
      (n.collapsed ? [] : n.children).forEach(w);
      o.push(n);
    })(S.root);
    return o;
  }

  /* post-orden completo — ignora colapsos, para exportación (bottom-up) */
  function fullPost() {
    const o = [];
    (function w(n, d, b) {
      const branch = d === 1 ? n.id : b;
      n.children.forEach(c => w(c, d + 1, branch));
      o.push({ n, d, b: d === 0 ? n.id : branch });
    })(S.root, 0, S.root.id);
    return o;
  }

  /* pre-orden completo — para exportación invertida (objetivo → detalles) */
  function fullPre() {
    const o = [];
    (function w(n, d, b) {
      const branch = d === 1 ? n.id : b;
      o.push({ n, d, b: d === 0 ? n.id : branch });
      n.children.forEach(c => w(c, d + 1, branch));
    })(S.root, 0, S.root.id);
    return o;
  }

  /* marca/desmarca toda la subrama */
  function setSub(n, v) {
    eachNode(n, x => x.done = v);
  }

  Object.assign(Rama, {
    eachNode, rebuildIndex, find, parentOf, countDesc, doneFrac,
    visibleNodes, visibleOrder, fullPost, fullPre, setSub
  });
})(window.Rama = window.Rama || {});
