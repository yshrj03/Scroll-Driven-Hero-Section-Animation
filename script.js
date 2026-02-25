 const TEXT = "WELCOME ITZFIZZ";
  const headlineEl = document.getElementById('headline');
  const chars = [];

  TEXT.split('').forEach(ch => {
    const s = document.createElement('span');
    s.className = 'char';
    s.textContent = ch === ' ' ? '\u00A0' : ch;
    headlineEl.appendChild(s);
    chars.push(s);
  });

  const totalChars  = chars.length;
  const bannerEl    = document.getElementById('banner');
  const bannerFill  = document.getElementById('banner-fill');
  const carEl       = document.getElementById('car');

  /* ── State ── */
  let progress    = 0;
  let target      = 0;
  let rafId       = null;
  let cardsShown  = false;
  const TOTAL     = 700; // scroll units for full journey

  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ── Apply everything based on progress 0→1 ── */
  function applyProgress(p) {
    const bw  = bannerEl.offsetWidth;
    const cw  = carEl.offsetWidth;

    // Car starts with center at x=0 (half off left)
    // Car ends with center at x=bw (half off right)
    // So translateX goes from -cw/2 to bw - cw/2 ... but we set left=0
    // and move via translateX from -50% (half off left) to (bw - cw/2)px from left=0
    // Simpler: just animate left from 0 to bw, and keep transform: translateY(-50%)
    // Start: ~35% of car visible on left (offset by -65% of carWidth)
    // End: ~35% of car visible on right (car left edge at bw - 35% of carWidth)
    const startX = -cw * 0.65;
    const endX   = bw - cw * 0.35;
    const carX   = startX + p * (endX - startX);
    carEl.style.transform = `translateY(-50%) translateX(${carX}px)`;
    carEl.style.left = '0px';

    // Banner green fill: follows car center position
    const carCenter = carX + cw * 0.5;
    const fillPct   = Math.min(100, Math.max(0, (carCenter / bw) * 100));
    bannerFill.style.width = fillPct + '%';

    // Chars reveal progressively: start at p=0.05, all visible at p=0.82
    const charP   = Math.max(0, Math.min(1, (p - 0.05) / 0.77));
    const visible = Math.round(charP * totalChars);
    chars.forEach((ch, i) => {
      ch.style.opacity = i < visible ? '1' : '0';
    });

    // Cards at 88%+
    if (p >= 0.88) showCards();
    else           hideCards();
  }

  /* ── Smooth loop ── */
  function animate() {
    progress = lerp(progress, target, 0.09);
    if (Math.abs(progress - target) < 0.0004) {
      progress = target;
      applyProgress(progress);
      rafId = null;
      return;
    }
    applyProgress(progress);
    rafId = requestAnimationFrame(animate);
  }

  function startAnim() {
    if (!rafId) rafId = requestAnimationFrame(animate);
  }

  /* ── Wheel input ── */
  let acc = 0;
  window.addEventListener('wheel', (e) => {
    e.preventDefault();
    acc    = Math.max(0, Math.min(TOTAL, acc + e.deltaY));
    target = acc / TOTAL;
    startAnim();
  }, { passive: false });

  /* ── Touch input ── */
  let ty = 0;
  window.addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchmove', e => {
    e.preventDefault();
    const dy = ty - e.touches[0].clientY;
    ty = e.touches[0].clientY;
    acc    = Math.max(0, Math.min(TOTAL, acc + dy * 2.5));
    target = acc / TOTAL;
    startAnim();
  }, { passive: false });

  /* ── Cards ── */
  function showCards() {
    if (cardsShown) return;
    cardsShown = true;
    document.querySelectorAll('.card').forEach((c, i) => {
      c.style.transition = `opacity 0.4s ease ${i * 0.1}s, transform 0.4s ease ${i * 0.1}s`;
      c.style.opacity   = '1';
      c.style.transform = 'translateY(0)';
    });
  }

  function hideCards() {
    if (!cardsShown) return;
    cardsShown = false;
    document.querySelectorAll('.card').forEach(c => {
      c.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      c.style.opacity   = '0';
      c.style.transform = 'translateY(16px)';
    });
  }

  /* ── Init ── */
  applyProgress(0);