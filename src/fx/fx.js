// VOID MART FX engine — zero-dependency 3D tilt, magnetic buttons,
// parallax layers, scroll reveals, cursor glow & scroll progress.
// Everything is rAF-throttled and disabled for reduced-motion / touch.
export function initFx() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const cleanups = [];
  const on = (el, ev, fn, opts) => { el.addEventListener(ev, fn, opts); cleanups.push(() => el.removeEventListener(ev, fn, opts)); };

  /* ---------- scroll progress + parallax (rAF lerp = buttery) ---------- */
  const bar = document.querySelector('.scroll-progress');
  let targetY = scrollY, smoothY = scrollY, raf = 0;
  const layers = () => document.querySelectorAll('[data-depth]');
  const tick = () => {
    smoothY += (targetY - smoothY) * 0.09;
    if (Math.abs(targetY - smoothY) < 0.05) smoothY = targetY;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? smoothY / max : 0})`;
    document.documentElement.style.setProperty('--sy', smoothY.toFixed(1));
    document.querySelectorAll('[data-plx]').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -80 || r.top > innerHeight + 80) return;
      const off = (r.top + r.height / 2 - innerHeight / 2) * parseFloat(el.dataset.plx || 0);
      el.style.translate = `0 ${off.toFixed(1)}px`;
    });
    if (smoothY !== targetY) raf = requestAnimationFrame(tick); else raf = 0;
  };
  const kick = () => { targetY = scrollY; if (!raf) raf = requestAnimationFrame(tick); };
  on(window, 'scroll', kick, { passive: true });
  on(window, 'resize', kick);
  kick();

  /* ---------- hero mouse parallax ---------- */
  if (fine && !reduced) {
    let mx = 0, my = 0, tx = 0, ty = 0, mraf = 0;
    const mtick = () => {
      mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;
      layers().forEach(el => {
        const d = parseFloat(el.dataset.depth) || 0;
        el.style.translate = `${(mx * d).toFixed(1)}px ${(my * d).toFixed(1)}px`;
      });
      if (Math.abs(tx - mx) > 0.001 || Math.abs(ty - my) > 0.001) mraf = requestAnimationFrame(mtick);
      else mraf = 0;
    };
    on(window, 'pointermove', e => {
      tx = e.clientX / innerWidth - 0.5;
      ty = e.clientY / innerHeight - 0.5;
      const glow = document.querySelector('.cursor-glow');
      if (glow) glow.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%)`;
      if (!mraf) mraf = requestAnimationFrame(mtick);
    }, { passive: true });
  }

  /* ---------- 3D tilt cards + magnetic buttons (delegated, survives re-renders) ---------- */
  if (fine && !reduced) {
    let tiltEl = null, magEl = null;
    const resetTilt = () => { if (tiltEl) { tiltEl.classList.remove('tilting'); tiltEl.style.transform = ''; tiltEl = null; } };
    const resetMag = () => { if (magEl) { magEl.style.transform = ''; magEl = null; } };
    on(document, 'pointermove', e => {
      const t = e.target.closest?.('[data-tilt]');
      if (t !== tiltEl) { resetTilt(); tiltEl = t; if (t) t.classList.add('tilting'); }
      if (t) {
        const r = t.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        const max = parseFloat(t.dataset.tilt) || 8;
        t.style.transform = `perspective(900px) rotateX(${((0.5 - py) * max).toFixed(2)}deg) rotateY(${((px - 0.5) * max).toFixed(2)}deg) translateY(-6px) scale(1.015)`;
        t.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        t.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      }
      const sp = e.target.closest?.('[data-spot]');
      if (sp) { const r=sp.getBoundingClientRect();
        sp.style.setProperty('--sx', ((e.clientX-r.left)/r.width*100).toFixed(1)+'%');
        sp.style.setProperty('--sy', ((e.clientY-r.top)/r.height*100).toFixed(1)+'%'); }
      const m = e.target.closest?.('[data-magnetic]');
      if (m !== magEl) { resetMag(); magEl = m; }
      if (m) {
        const r = m.getBoundingClientRect();
        const k = parseFloat(m.dataset.magnetic) || 0.25;
        m.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * k).toFixed(1)}px,${((e.clientY - r.top - r.height / 2) * k).toFixed(1)}px)`;
      }
    }, { passive: true });
    on(document, 'pointerleave', () => { resetTilt(); resetMag(); });
  }

  /* ---------- scroll reveals ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  const scan = () => document.querySelectorAll('.reveal:not(.in)').forEach(el => io.observe(el));
  scan();
  const mo = new MutationObserver(scan);
  mo.observe(document.body, { childList: true, subtree: true });
  cleanups.push(() => { io.disconnect(); mo.disconnect(); if (raf) cancelAnimationFrame(raf); });


  /* ---------- Lenis-like smooth wheel scroll ---------- */
  if (fine && !reduced) {
    let goal = scrollY, anim = 0, lastSet = -1;
    const step = () => {
      const cur = scrollY;
      const next = cur + (goal - cur) * 0.11;
      if (Math.abs(goal - next) < 0.6) { window.scrollTo(0, goal); lastSet = goal; anim = 0; return; }
      window.scrollTo(0, next); lastSet = next;
      anim = requestAnimationFrame(step);
    };
    on(window, 'wheel', e => {
      if (e.ctrlKey || e.defaultPrevented) return;
      if (e.target.closest?.('.hscroll,.overlay,select,textarea,input')) return;
      e.preventDefault();
      if (!anim || Math.abs(scrollY - lastSet) > 4) goal = scrollY;
      const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
      const max = document.documentElement.scrollHeight - innerHeight;
      goal = Math.max(0, Math.min(max, goal + dy));
      if (!anim) anim = requestAnimationFrame(step);
    }, { passive: false });
    cleanups.push(() => { if (anim) cancelAnimationFrame(anim); });
  }

  /* ---------- cursor trail ---------- */
  if (fine && !reduced) {
    let last = 0, hue = 0;
    on(window, 'pointermove', e => {
      const now = performance.now();
      if (now - last < 42) return; last = now;
      const d = document.createElement('i');
      d.className = 'cursor-trail';
      hue = (hue + 28) % 360;
      d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px';
      d.style.background = `hsl(${hue} 95% 68%)`;
      d.style.boxShadow = `0 0 14px hsl(${hue} 95% 65%)`;
      document.body.appendChild(d);
      setTimeout(() => d.remove(), 760);
    }, { passive: true });
  }

  /* ---------- particle mesh canvas (hero) ---------- */
  const initParticles = () => {
    document.querySelectorAll('canvas[data-particles]:not([data-live])').forEach(cv => {
      cv.dataset.live = '1';
      const ctx = cv.getContext('2d');
      const COLORS = ['205,234,78', '255,92,122', '150,120,255', '120,230,255'];
      let W = 0, H = 0, pts = [], mx = -999, my = -999, run = true, raf2 = 0;
      const resize = () => {
        const r = cv.parentElement.getBoundingClientRect();
        const dpr = Math.min(devicePixelRatio || 1, 1.6);
        W = r.width; H = r.height;
        cv.width = W * dpr; cv.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const n = Math.min(110, Math.max(45, Math.floor(W * H / 16000)));
        pts = Array.from({ length: n }, (_, i) => ({
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - .5) * .45, vy: (Math.random() - .5) * .45,
          r: 1 + Math.random() * 2.4, c: COLORS[i % COLORS.length],
        }));
      };
      resize();
      const ro = new ResizeObserver(resize); ro.observe(cv.parentElement);
      const pm = e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
      cv.parentElement.addEventListener('pointermove', pm, { passive: true });
      const io2 = new IntersectionObserver(en => { run = en[0].isIntersecting; if (run && !raf2) raf2 = requestAnimationFrame(draw); });
      io2.observe(cv);
      function draw() {
        raf2 = 0;
        if (!document.contains(cv)) { ro.disconnect(); io2.disconnect(); return; }
        ctx.clearRect(0, 0, W, H);
        for (const p of pts) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > W) p.vx *= -1;
          if (p.y < 0 || p.y > H) p.vy *= -1;
          const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
          if (d2 < 14400) { p.x += dx * .012; p.y += dy * .012; }
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7);
          ctx.fillStyle = `rgba(${p.c},.9)`; ctx.fill();
        }
        for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i], b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 < 12100) {
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${a.c},${(0.34 * (1 - d2 / 12100)).toFixed(3)})`;
            ctx.lineWidth = 1; ctx.stroke();
          }
        }
        if (run && !reduced) raf2 = requestAnimationFrame(draw);
      }
      draw();
      cleanups.push(() => { ro.disconnect(); io2.disconnect(); if (raf2) cancelAnimationFrame(raf2); });
    });
  };
  initParticles();
  const pmo = new MutationObserver(initParticles);
  pmo.observe(document.body, { childList: true, subtree: true });
  cleanups.push(() => pmo.disconnect());

  /* ---------- horizontal showcase: drag + wheel ---------- */
  const initH = () => {
    document.querySelectorAll('[data-hscroll]:not([data-live])').forEach(el => {
      el.dataset.live = '1';
      let down = false, sx = 0, sl = 0, moved = false;
      el.addEventListener('pointerdown', e => { down = true; moved = false; sx = e.clientX; sl = el.scrollLeft; el.classList.add('dragging'); });
      el.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 6) moved = true; el.scrollLeft = sl - dx; });
      const up = () => { down = false; el.classList.remove('dragging'); };
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', up);
      el.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
      el.addEventListener('wheel', e => {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { el.scrollLeft += e.deltaY; e.preventDefault(); }
      }, { passive: false });
    });
  };
  initH();
  const hmo = new MutationObserver(initH);
  hmo.observe(document.body, { childList: true, subtree: true });
  cleanups.push(() => hmo.disconnect());

  return () => cleanups.forEach(fn => fn());
}
