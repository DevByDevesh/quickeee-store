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

  return () => cleanups.forEach(fn => fn());
}
