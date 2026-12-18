/* =====================================================================
   RAMA — panel de exportación (Lista y Checklist)
   ===================================================================== */
(function (Rama) {
  'use strict';
  const { S, one, esc, fullPost, fullPre, toast } = Rama;
  const { outEl, pfill, ptxt, pmeta, panelEl, scrim, pfxHint, fab, closeP } = Rama.dom;

  function updatePanel() {
    const all = S.opt.reverse ? fullPre() : fullPost();

    if (pmeta) {
      pmeta.textContent = S.opt.reverse
        ? 'Del objetivo final a lo más pequeño'
        : 'De lo más pequeño al objetivo final';
    }

    /* barra de progreso: estado real del árbol completo */
    const steps = all.filter(it => it.d > 0);
    const done  = steps.filter(it => it.n.done).length;
    const pct   = steps.length ? Math.round(done / steps.length * 100) : 0;
    pfill.style.width = pct + '%';
    ptxt.textContent  = steps.length ? `${done}/${steps.length} · ${pct}%` : 'aún no hay pasos';

    /* filtros de salida */
    const items = all.filter(it => (S.opt.root || it.d > 0) && (!S.opt.pending || !it.n.done));

    const pfx   = one(S.opt.prefix);
    const pfxMd = pfx.replace(/([*_`\[\]])/g, '\\$1');
    const minD  = items.length ? Math.min(...items.map(i => i.d)) : 0;

    let html = '', txt = '';

    /* resumen arriba */
    if (S.opt.summary && items.length) {
      const title = one(S.root.text) || '(sin título)';
      const stat  = steps.length ? ` (${done}/${steps.length} · ${pct}%)` : '';
      const head  = S.fmt === 'md' ? `# ${title}${stat}` : `${title}${stat}`;
      html += `<span class="num">${esc(head)}</span>\n\n`;
      txt  += `${head}\n\n`;
    }

    items.forEach((it, i) => {
      if (S.opt.blocks && i > 0 && it.b !== items[i - 1].b) {
        html += '\n';
        txt  += '\n';
      }

      const t   = one(it.n.text) || '(sin título)';
      const ind = S.opt.indent ? '  '.repeat(it.d - minD) : '';
      const nmS = S.opt.numbers ? String(i + 1).padStart(2, '0') + '. ' : '';
      const nmH = S.opt.numbers ? `<span class="num">${String(i + 1).padStart(2, '0')}.</span> ` : '';
      const tH  = esc(t);

      if (S.fmt === 'plain') {
        /* Lista: formato con guion limpio */
        const pxS = pfx ? pfx + ' - ' : '';
        const pxH = pfx ? `<span class="pf">${esc(pfx)} - </span>` : '';
        html += `${ind}<span class="cb">-</span> ${nmH}${pxH}${tH}\n`;
        txt  += `${ind}- ${nmS}${pxS}${t}\n`;
      } else {
        /* Checklist: formato Markdown */
        const cbS = S.opt.checklist ? (it.n.done ? '[x]' : '[ ]') + ' ' : '';
        const cbH = S.opt.checklist
          ? `<span class="${it.n.done ? 'cbx' : 'cb'}">- [${it.n.done ? 'x' : ' '}]</span> `
          : `<span class="cb">-</span> `;
        const pxS = pfx ? `**${pfxMd}** ` : '';
        const pxH = pfx ? `<span class="pf">**${esc(pfxMd)}**</span> ` : '';
        html += `${ind}${cbH}${nmH}${pxH}${tH}\n`;
        txt  += `${ind}- ${cbS}${nmS}${pxS}${t}\n`;
      }
    });

    if (!items.length) {
      outEl.innerHTML = `<span class="cb">— nada que listar con estos ajustes —</span>`;
      S.currentText = '';
    } else {
      outEl.innerHTML = html.replace(/\n$/, '');
      S.currentText   = txt.replace(/\n$/, '');
    }
    S.dlName = S.fmt === 'md' ? 'lista-tareas.md' : 'lista-tareas.txt';

    /* pista bajo el input de prefijo */
    pfxHint.innerHTML = pfx
      ? (S.fmt === 'md'
          ? `cada tarea inicia con <span class="pf">**${esc(pfx)}**</span>`
          : `cada tarea inicia con <span class="pf">${esc(pfx)} - </span>`)
      : `opcional · marca todas las tareas como parte del mismo lote`;
  }

  function openPanel() {
    S.lastFocus = document.activeElement;
    panelEl.classList.add('open');
    scrim.classList.add('on');
    fab?.setAttribute('aria-expanded', 'true');
    updatePanel();
    closeP?.focus({ preventScroll: true });
  }

  function closePanel() {
    panelEl.classList.remove('open');
    scrim.classList.remove('on');
    fab?.setAttribute('aria-expanded', 'false');
    if (S.lastFocus && typeof S.lastFocus.focus === 'function') {
      S.lastFocus.focus({ preventScroll: true });
    }
    S.lastFocus = null;
  }

  async function copyText(t) {
    if (!t) { toast('No hay tareas para copiar'); return; }
    try { await navigator.clipboard.writeText(t); }
    catch (e) {
      const ta = document.createElement('textarea');
      ta.value = t;
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    toast('Lista copiada al portapapeles');
  }

  Object.assign(Rama, { updatePanel, openPanel, closePanel, copyText });
})(window.Rama = window.Rama || {});
