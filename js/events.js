/* =====================================================================
   RAMA — registro de eventos
   ===================================================================== */
(function (Rama) {
  'use strict';
  const {
    S, N, norm, $, clamp,
    find, parentOf, checkpoint, undo, redo,
    applyCam, tweenCam, zoomAt, fitView, ensureVisible,
    render, updateSel, startEdit,
    select, addChild, addSibling, moveSibling, askDelete, toggleDone,
    openPanel, closePanel, updatePanel, copyText,
    openPop, closePop, toast, saveOpts, saveNow
  } = Rama;
  const { viewport, nodesL, panelEl, scrim, oPrefix, pfxClear, pop, undoBtn, redoBtn, importFile } = Rama.dom;

  const activePointers = new Map();

  function getPinchMetrics() {
    const pts = [...activePointers.values()];
    const dx = pts[1].x - pts[0].x, dy = pts[1].y - pts[0].y;
    return {
      dist: Math.hypot(dx, dy) || 1,
      cx: (pts[0].x + pts[1].x) / 2,
      cy: (pts[0].y + pts[1].y) / 2
    };
  }

  /* ---------- navegación visual con flechas ---------- */
  function navVis(dy) {
    const list = [...S.pos.entries()]
      .map(([id, p]) => ({ id, y: p.y, x: p.x }))
      .sort((a, b) => a.y - b.y || b.x - a.x);
    if (!list.length) return;
    const i = list.findIndex(v => v.id === S.sel);
    const j = clamp(i + dy, 0, list.length - 1);
    S.sel = list[j].id;
    updateSel();
    const n = find(S.sel);
    if (n) ensureVisible(n);
  }

  /* ---------- inicialización de todos los eventos ---------- */
  function initEvents() {

    /* ---- clic en nodos ---- */
    nodesL.addEventListener('click', e => {
      const nel = e.target.closest('.node'); if (!nel) return;
      const n = find(nel.dataset.id); if (!n) return;
      const act = e.target.closest('[data-act]');
      if (act) {
        e.stopPropagation(); e.preventDefault();
        const a = act.dataset.act;
        if (a === 'add')       addChild(n);
        else if (a === 'up')   moveSibling(n, -1);
        else if (a === 'dn')   moveSibling(n, 1);
        else if (a === 'del')  askDelete(n);
        else if (a === 'chev') { n.collapsed = !n.collapsed; render(); }
        else if (a === 'done') toggleDone(n);
        return;
      }
      select(n);
    });

    nodesL.addEventListener('dblclick', e => {
      if (e.target.closest('[data-act]')) return;
      const nel = e.target.closest('.node'); if (!nel) return;
      const n = find(nel.dataset.id); if (!n) return;
      startEdit(n);
    });

    /* ---- pan y zoom (ratón + táctil multi-touch) ---- */
    viewport.addEventListener('pointerdown', e => {
      if (e.target.closest('.node') || e.target.closest('button')) return;
      if (e.pointerType !== 'touch' && e.button !== 0 && e.button !== 1) return;
      try { viewport.setPointerCapture(e.pointerId); } catch (err) {}
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size === 2) {
        S.drag = null;
        const m = getPinchMetrics();
        S.pinch = { dist: m.dist, cx: m.cx, cy: m.cy, z: S.cam.z, camX: S.cam.x, camY: S.cam.y };
        viewport.classList.remove('grab');
      } else if (activePointers.size === 1) {
        S.drag = { x: e.clientX, y: e.clientY, cx: S.cam.x, cy: S.cam.y, moved: false };
        viewport.classList.add('grab');
      }
    });

    viewport.addEventListener('pointermove', e => {
      if (!activePointers.has(e.pointerId)) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size === 2 && S.pinch) {
        const m = getPinchMetrics();
        const nz = clamp(S.pinch.z * (m.dist / S.pinch.dist), .22, 2.2);
        const wx = (S.pinch.cx - S.pinch.camX) / S.pinch.z;
        const wy = (S.pinch.cy - S.pinch.camY) / S.pinch.z;
        S.cam.z = nz;
        S.cam.x = m.cx - wx * nz;
        S.cam.y = m.cy - wy * nz;
        applyCam();
        return;
      }

      if (!S.drag) return;
      const dx = e.clientX - S.drag.x, dy = e.clientY - S.drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) S.drag.moved = true;
      S.cam.x = S.drag.cx + dx;
      S.cam.y = S.drag.cy + dy;
      applyCam();
    });

    function onPointerEnd(e) {
      if (!activePointers.has(e.pointerId)) return;
      activePointers.delete(e.pointerId);
      try { if (viewport.hasPointerCapture(e.pointerId)) viewport.releasePointerCapture(e.pointerId); } catch (err) {}

      if (activePointers.size < 2) S.pinch = null;
      if (activePointers.size === 0 && S.drag) {
        const wasClick = !S.drag.moved;
        S.drag = null;
        viewport.classList.remove('grab');
        if (wasClick && !e.target.closest('.node') && !e.target.closest('button')) {
          S.sel = null; updateSel();
        }
      }
    }
    viewport.addEventListener('pointerup', onPointerEnd);
    viewport.addEventListener('pointercancel', onPointerEnd);

    viewport.addEventListener('wheel', e => {
      e.preventDefault();
      let d = e.deltaY;
      if (e.deltaMode === 1) d *= 20;
      zoomAt(e.clientX, e.clientY, S.cam.z * Math.exp(-d * 0.0016));
    }, { passive: false });

    /* ---- controles de zoom ---- */
    $('#zoomin').onclick  = () => zoomAt(innerWidth / 2, innerHeight / 2, S.cam.z * 1.25);
    $('#zoomout').onclick = () => zoomAt(innerWidth / 2, innerHeight / 2, S.cam.z / 1.25);
    $('#fitBtn').onclick  = () => fitView();
    const resetZoom100 = () => {
      const cx = innerWidth / 2, cy = innerHeight / 2;
      const wx = (cx - S.cam.x) / S.cam.z, wy = (cy - S.cam.y) / S.cam.z;
      tweenCam({ x: cx - wx, y: cy - wy, z: 1 });
    };
    $('#zval').onclick = resetZoom100;
    $('#zval').addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); resetZoom100(); }
    });

    /* ---- teclado ---- */
    window.addEventListener('keydown', e => {
      if (e.target.matches('textarea,input')) return;
      const panelOpen = panelEl.classList.contains('open');

      if ((e.ctrlKey || e.metaKey) && !e.altKey) {
        const k = e.key.toLowerCase();
        if (k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); return; }
        if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); redo(); return; }
      }

      if (e.key === 'Escape') {
        if (panelOpen) closePanel();
        else if (pop.classList.contains('on')) closePop();
        else { S.sel = null; updateSel(); }
        return;
      }
      if (panelOpen) return;
      if (!S.sel) return;
      const n = find(S.sel); if (!n) return;

      if (e.altKey) {
        if (e.key === 'ArrowUp')   { e.preventDefault(); moveSibling(n, -1); return; }
        if (e.key === 'ArrowDown') { e.preventDefault(); moveSibling(n, 1);  return; }
      }

      switch (e.key) {
        case ' ':         e.preventDefault(); toggleDone(n); break;
        case 'Tab':       e.preventDefault(); addChild(n); break;
        case 'Enter':     e.preventDefault(); addSibling(n); break;
        case 'F2':        e.preventDefault(); startEdit(n); break;
        case 'Delete':
        case 'Backspace': e.preventDefault(); askDelete(n); break;
        case 'ArrowDown': e.preventDefault(); navVis(1);  break;
        case 'ArrowUp':   e.preventDefault(); navVis(-1); break;
        case 'ArrowRight':
          e.preventDefault();
          if (n.children.length) {
            if (n.collapsed) { n.collapsed = false; render(); }
            else { S.sel = n.children[0].id; updateSel(); ensureVisible(n.children[0]); }
          }
          break;
        case 'ArrowLeft':
          e.preventDefault();
          if (n.children.length && !n.collapsed) { n.collapsed = true; render(); }
          else { const p = parentOf(n); if (p) { S.sel = p.id; updateSel(); ensureVisible(p); } }
          break;
      }
    });

    /* ---- panel y opciones ---- */
    $('#fab').onclick    = openPanel;
    $('#closeP').onclick = closePanel;
    scrim.onclick       = closePanel;

    document.querySelectorAll('.tab').forEach(b => {
      b.onclick = () => {
        S.fmt = b.dataset.fmt;
        document.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x === b));
        updatePanel();
      };
    });

    document.querySelectorAll('.opt input').forEach(inp => {
      inp.addEventListener('change', () => {
        S.opt[inp.dataset.opt] = inp.checked;
        saveOpts();
        updatePanel();
      });
    });

    oPrefix.addEventListener('input', () => {
      S.opt.prefix = oPrefix.value;
      pfxClear.hidden = !oPrefix.value.trim();
      saveOpts();
      updatePanel();
    });

    pfxClear.addEventListener('click', () => {
      oPrefix.value   = '';
      S.opt.prefix    = '';
      pfxClear.hidden = true;
      saveOpts();
      updatePanel();
      oPrefix.focus();
    });

    /* ---- botones del panel ---- */
    $('#copyBtn').onclick = () => copyText(S.currentText);
    $('#dlBtn').onclick   = () => {
      if (!S.currentText) { toast('No hay tareas para descargar'); return; }
      const blob = new Blob([S.currentText], { type: 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.href     = URL.createObjectURL(blob);
      a.download = S.dlName;
      a.click();
      URL.revokeObjectURL(a.href);
      toast('Archivo descargado');
    };

    /* ---- cabecera: deshacer, rehacer, JSON, reset ---- */
    undoBtn.onclick = undo;
    redoBtn.onclick = redo;

    $('#exportJsonBtn').onclick = () => {
      const data = JSON.stringify({ v: 1, exportedAt: new Date().toISOString(), root: S.root }, null, 2);
      const blob = new Blob([data], { type: 'application/json;charset=utf-8' });
      const a = document.createElement('a');
      a.href     = URL.createObjectURL(blob);
      a.download = 'rama-desglose.json';
      a.click();
      URL.revokeObjectURL(a.href);
      toast('Árbol exportado en JSON');
    };

    $('#importJsonBtn').onclick = () => importFile.click();
    importFile.addEventListener('change', async e => {
      const file = e.target.files?.[0];
      importFile.value = '';
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        const candidate = parsed?.root || (parsed?.id != null && Array.isArray(parsed?.children) ? parsed : null);
        if (!candidate || candidate.id == null) { toast('Archivo JSON no válido'); return; }
        checkpoint();
        norm(candidate);
        S.root = candidate;
        S.sel  = null;
        S.pos.clear(); S.target.clear(); S.edges = [];
        render();
        fitView(false);
        toast('Árbol importado');
      } catch (err) {
        toast('No se pudo leer el archivo JSON');
      }
    });

    /* ---- reset ---- */
    $('#resetBtn').onclick = e => {
      e.stopPropagation();
      const box = document.createElement('div');
      box.innerHTML =
        `<p>¿Empezar un desglose nuevo?<br><span style="color:var(--tx3);font-size:11.5px">Se eliminará todo el árbol actual.</span></p>
         <div class="row"><button class="mini n">Cancelar</button><button class="mini d">Empezar de cero</button></div>`;
      box.querySelector('.mini.n').onclick = closePop;
      box.querySelector('.mini.d').onclick = () => {
        closePop();
        checkpoint();
        S.root = N('');
        S.sel  = null;
        S.pos.clear(); S.target.clear(); S.edges = [];
        render();
        fitView(false);
        startEdit(S.root);
        toast('Nuevo desglose creado');
      };
      const r = e.currentTarget.getBoundingClientRect();
      openPop(box, r.right - 250, r.bottom + 10);
    };

    /* ---- guardado pendiente al cerrar ---- */
    window.addEventListener('pagehide', saveNow);
    window.addEventListener('beforeunload', saveNow);
  }

  Rama.initEvents = initEvents;
})(window.Rama = window.Rama || {});
