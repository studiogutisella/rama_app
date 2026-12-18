/* =====================================================================
   RAMA — cámara (pan + zoom)
   ===================================================================== */
(function (Rama) {
  'use strict';
  const { S, clamp } = Rama;
  const { viewport, world, zvalEl } = Rama.dom;

  function applyCam() {
    world.style.transform = `translate(${S.cam.x}px, ${S.cam.y}px) scale(${S.cam.z})`;
    const step = 30 * S.cam.z;
    viewport.style.backgroundSize     = `${step}px ${step}px`;
    viewport.style.backgroundPosition = `${S.cam.x}px ${S.cam.y}px`;
    zvalEl.textContent = Math.round(S.cam.z * 100) + '%';
  }

  function tweenCam(to) {
    cancelAnimationFrame(S.camId);
    const f = { ...S.cam }, t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / 280), e = 1 - Math.pow(1 - k, 3);
      S.cam.x = f.x + (to.x - f.x) * e;
      S.cam.y = f.y + (to.y - f.y) * e;
      S.cam.z = f.z + (to.z - f.z) * e;
      applyCam();
      if (k < 1) S.camId = requestAnimationFrame(step);
    };
    S.camId = requestAnimationFrame(step);
  }

  function zoomAt(cx, cy, nz) {
    nz = clamp(nz, .22, 2.2);
    const wx = (cx - S.cam.x) / S.cam.z, wy = (cy - S.cam.y) / S.cam.z;
    S.cam.x = cx - wx * nz;
    S.cam.y = cy - wy * nz;
    S.cam.z = nz;
    applyCam();
  }

  function fitView(animate = true) {
    if (!S.target.size) return;
    let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
    for (const p of S.target.values()) {
      x1 = Math.min(x1, p.x); y1 = Math.min(y1, p.y);
      x2 = Math.max(x2, p.x + p.w); y2 = Math.max(y2, p.y + p.h);
    }
    const bw = x2 - x1 || 1, bh = y2 - y1 || 1;
    const vh = innerHeight - 52;
    const z = clamp(Math.min((innerWidth - 170) / bw, (vh - 220) / bh), .22, 1.15);
    const to = {
      x: (innerWidth - bw * z) / 2 - x1 * z,
      y: 52 + (vh - bh * z) / 2 - y1 * z + 10,
      z
    };
    if (animate) tweenCam(to);
    else { Object.assign(S.cam, to); applyCam(); }
  }

  function ensureVisible(n) {
    const t = S.target.get(n.id); if (!t) return;
    const sx = t.x * S.cam.z + S.cam.x, sy = t.y * S.cam.z + S.cam.y;
    const ex = (t.x + t.w) * S.cam.z + S.cam.x, ey = (t.y + t.h) * S.cam.z + S.cam.y;
    let dx = 0, dy = 0;
    if (sx < 90) dx = 90 - sx; else if (ex > innerWidth - 110) dx = innerWidth - 110 - ex;
    if (sy < 96) dy = 96 - sy; else if (ey > innerHeight - 130) dy = innerHeight - 130 - ey;
    if (dx || dy) tweenCam({ x: S.cam.x + dx, y: S.cam.y + dy, z: S.cam.z });
  }

  Object.assign(Rama, { applyCam, tweenCam, zoomAt, fitView, ensureVisible });
})(window.Rama = window.Rama || {});
