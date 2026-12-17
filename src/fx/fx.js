// VOID MART FX engine — light edition.
// Native scroll only (no wheel hijack), rAF-throttled pointer work,
// small particle field, one debounced MutationObserver.
export function initFx() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const cleanups = [];
  const on = (el, ev, fn, opts) => { el.addEventListener(ev, fn, opts); cleanups.push(() => el.removeEventListener(ev, fn, opts)); };

  /* ---------- cached node lists, refreshed by scan() ---------- */
  let depthEls = [], plxEls = [];
  const bar = document.querySelector('.scroll-progress');
  const glow = document.querySelector('.cursor-glow');

  /* ---------- scroll: progress + parallax, one rAF per frame ---------- */
  let scrollRaf = 0;
  const onScrollFrame = () => {
    scrollRaf = 0;
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    for (const el of plxEls) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -60 || r.top > innerHeight + 60) continue;
      const off = (r.top + r.height / 2 - innerHeight / 2) * parseFloat(el.dataset.plx || 0);
      el.style.translate = `0 ${off.toFixed(1)}px`;
    }
  };
  const kickScroll = () => { if (!scrollRaf) scrollRaf = requestAnimationFrame(onScrollFrame); };
  on(window, 'scroll', kickScroll, { passive: true });
  on(window, 'resize', kickScroll, { passive: true });

  /* ---------- pointer: parallax + tilt + spotlight + magnetic + glow ----------
     Single listener, coalesced to one rAF; rects cached per hovered element. */
  if (fine && !reduced) {
    let px = 0, py = 0, raf = 0;
    let mx = 0, my = 0; // lerped parallax
    let tiltEl = null, tiltRect = null, magEl = null, magRect = null, spotEl = null, spotRect = null;
    const resetTilt = () => { if (tiltEl) { tiltEl.classList.remove('tilting'); tiltEl.style.transform = ''; tiltEl = null; tiltRect = null; } };
    const resetMag = () => { if (magEl) { magEl.style.transform = ''; magEl = null; magRect = null; } };
    const frame = () => {
      raf = 0;
      // hero parallax (lerp; keep going only while settling)
      const tx = px / innerWidth - 0.5, ty = py / innerHeight - 0.5;
      mx += (tx - mx) * 0.08; my += (ty - my) * 0.08;
      for (const el of depthEls) {
        const d = parseFloat(el.dataset.depth) || 0;
        el.style.translate = `${(mx * d).toFixed(1)}px ${(my * d).toFixed(1)}px`;
      }
      if (glow) glow.style.transform = `translate(${px}px,${py}px) translate(-50%,-50%)`;
      if (tiltEl && tiltRect) {
        const rx = (px - tiltRect.left) / tiltRect.width, ry = (py - tiltRect.top) / tiltRect.height;
        const max = parseFloat(tiltEl.dataset.tilt) || 8;
        tiltEl.style.transform = `perspective(900px) rotateX(${((0.5 - ry) * max).toFixed(2)}deg) rotateY(${((rx - 0.5) * max).toFixed(2)}deg) translateY(-6px) scale(1.015)`;
        tiltEl.style.setProperty('--mx', (rx * 100).toFixed(1) + '%');
        tiltEl.style.setProperty('--my', (ry * 100).toFixed(1) + '%');
      }
      if (spotEl && spotRect) {
        spotEl.style.setProperty('--sx', ((px - spotRect.left) / spotRect.width * 100).toFixed(1) + '%');
        spotEl.style.setProperty('--sy', ((py - spotRect.top) / spotRect.height * 100).toFixed(1) + '%');
      }
      if (magEl && magRect) {
        const k = parseFloat(magEl.dataset.magnetic) || 0.25;
        magEl.style.transform = `translate(${((px - magRect.left - magRect.width / 2) * k).toFixed(1)}px,${((py - magRect.top - magRect.height / 2) * k).toFixed(1)}px)`;
      }
      if (Math.abs(tx - mx) > 0.002 || Math.abs(ty - my) > 0.002) raf = requestAnimationFrame(frame);
    };
    on(document, 'pointermove', e => {
      px = e.clientX; py = e.clientY;
      const t = e.target.closest?.('[data-tilt]') || null;
      if (t !== tiltEl) { resetTilt(); tiltEl = t; if (t) { t.classList.add('tilting'); tiltRect = t.getBoundingClientRect(); } }
      const sp = e.target.closest?.('[data-spot]') || null;
      if (sp !== spotEl) { spotEl = sp; spotRect = sp ? sp.getBoundingClientRect() : null; }
      const m = e.target.closest?.('[data-magnetic]') || null;
      if (m !== magEl) { resetMag(); magEl = m; magRect = m ? m.getBoundingClientRect() : null; }
      if (!raf) raf = requestAnimationFrame(frame);
    }, { passive: true });
    // Scrolling under a stationary cursor: drop stale tilt/magnetic transforms
    // so cards never fight the scroll.
    on(window, 'scroll', () => { resetTilt(); resetMag(); spotEl = null; spotRect = null; }, { passive: true });
    on(document, 'pointerleave', () => { resetTilt(); resetMag(); });
    cleanups.push(() => { if (raf) cancelAnimationFrame(raf); });
  }

  /* ---------- reveal on scroll ---------- */
  const pauseIo = new IntersectionObserver(entries => {
    for (const en of entries) en.target.classList.toggle('fx-paused', !en.isIntersecting);
  }, { rootMargin: '120px 0px' });
  const io = new IntersectionObserver(entries => {
    for (const en of entries) if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }, { threshold: 0.1, rootMargin: '0px 0px -4% 0px' });

  /* ---------- particle mesh (small, 30fps, pauses off-screen) ---------- */
  const initParticles = cv => {
    cv.dataset.live = '1';
    const ctx = cv.getContext('2d');
    const COLORS = ['205,234,78', '255,92,122', '150,120,255', '120,230,255'];
    let W = 0, H = 0, pts = [], run = false, raf2 = 0, last = 0;
    const resize = () => {
      const r = cv.parentElement.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = W; cv.height = H; // dpr 1 — soft dots don't need retina
      const n = Math.min(42, Math.max(22, Math.floor(W / 34)));
      pts = Array.from({ length: n }, (_, i) => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
        r: 1 + Math.random() * 2, c: COLORS[i % COLORS.length],
      }));
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(cv.parentElement);
    const io2 = new IntersectionObserver(en => {
      run = en[0].isIntersecting && !document.hidden;
      if (run && !raf2 && !reduced) raf2 = requestAnimationFrame(draw);
    });
    io2.observe(cv);
    function draw(now) {
      raf2 = 0;
      if (!document.contains(cv)) { ro.disconnect(); io2.disconnect(); return; }
      if (now - last >= 33) { // ~30fps is plenty for drifting dots
        last = now;
        ctx.clearRect(0, 0, W, H);
        for (const p of pts) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > W) p.vx *= -1;
          if (p.y < 0 || p.y > H) p.vy *= -1;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7);
          ctx.fillStyle = `rgba(${p.c},.85)`; ctx.fill();
        }
        const LINK = 8100; // 90px
        for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i], b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 < LINK) {
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${a.c},${(0.3 * (1 - d2 / LINK)).toFixed(3)})`;
            ctx.stroke();
          }
        }
      }
      if (run && !reduced) raf2 = requestAnimationFrame(draw);
    }
    if (reduced) draw(performance.now()); // one static frame
    cleanups.push(() => { ro.disconnect(); io2.disconnect(); if (raf2) cancelAnimationFrame(raf2); });
  };

  /* ---------- horizontal showcase: drag / swipe / shift+wheel ----------
     Plain vertical wheel is NEVER trapped — page scroll always wins. */
  const initH = el => {
    el.dataset.live = '1';
    let down = false, sx = 0, sl = 0, moved = false;
    el.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch') return; // native touch scroll
      down = true; moved = false; sx = e.clientX; sl = el.scrollLeft; el.classList.add('dragging');
    });
    el.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 6) moved = true;
      el.scrollLeft = sl - dx;
    }, { passive: true });
    const up = () => { down = false; el.classList.remove('dragging'); };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', up);
    el.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    el.addEventListener('wheel', e => {
      // Horizontal intent only: trackpad sideways or shift+wheel.
      const dx = e.shiftKey ? e.deltaY : e.deltaX;
      if (!dx || Math.abs(dx) <= Math.abs(e.deltaY) && !e.shiftKey) return;
      const atStart = el.scrollLeft <= 0 && dx < 0;
      const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 1 && dx > 0;
      if (atStart || atEnd) return; // chain to page scroll at the edges
      el.scrollLeft += dx;
      e.preventDefault();
    }, { passive: false });
  };

  /* ---------- one scan for everything, debounced via rAF ---------- */
  let scanRaf = 0;
  const scan = () => {
    scanRaf = 0;
    depthEls = [...document.querySelectorAll('[data-depth]')];
    plxEls = [...document.querySelectorAll('[data-plx]')];
    document.querySelectorAll('.reveal:not(.in)').forEach(el => io.observe(el));
    document.querySelectorAll('.hero,.big-marquee,.announce,.plx-band,.showcase').forEach(el => pauseIo.observe(el));
    document.querySelectorAll('canvas[data-particles]:not([data-live])').forEach(initParticles);
    document.querySelectorAll('[data-hscroll]:not([data-live])').forEach(initH);
    kickScroll();
  };
  const queueScan = () => { if (!scanRaf) scanRaf = requestAnimationFrame(scan); };
  scan();
  const mo = new MutationObserver(queueScan);
  mo.observe(document.body, { childList: true, subtree: true });
  cleanups.push(() => { io.disconnect(); pauseIo.disconnect(); mo.disconnect(); if (scanRaf) cancelAnimationFrame(scanRaf); if (scrollRaf) cancelAnimationFrame(scrollRaf); });

  return () => cleanups.forEach(fn => fn());
}
