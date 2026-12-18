(() => {
  'use strict';
  const canvas = document.querySelector('#river-current');
  const toggle = document.querySelector('#river-toggle');
  const ctx = canvas?.getContext('2d', { alpha: true });
  if (!ctx || !toggle || !window.Path2D) return;

  // All drawing is in the engraving's coordinates; only blue water is
  // present in the alpha matte. The bridge and shoreline are never drawn over.
  const mask = new Image();
  mask.src = new URL('assets/tura-water-mask.png', document.baseURI).href;
  const scale = canvas.width / 1536;
  const tracks = [
    'M520 14 C677 26 714 61 509 106 S184 182 302 277 C337 306 419 311 424 370 C437 439 500 437 563 470 C624 503 655 533 662 589 C669 627 724 651 796 662',
    'M713 671 C811 702 936 695 1021 751 C1072 789 1056 804 1133 825 C1226 851 1218 791 1326 838 S1411 888 1586 929'
  ].map(p => new Path2D(p));
  const strands = [];
  for (let bank = 0; bank < tracks.length; bank += 1) {
    for (let i = 0; i < 10; i += 1) strands.push({
      bank, i,
      x: (i - 4.5) * (bank ? 22 : -13),
      y: (i - 4.5) * (bank ? 25 : 17),
      phase: 39 * i + 71 * bank
    });
  }

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let enabled = !motion.matches, manual = false, inView = true, loaded = false;
  let frame = 0, last = 0;
  const sync = () => {
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.title = enabled ? 'Приостановить течение' : 'Включить течение';
    canvas.dataset.flowing = String(enabled && inView && !document.hidden && loaded);
  };

  function draw(now) {
    frame = 0;
    if (!enabled || !inView || document.hidden || !loaded) return;
    if (now - last >= 1000 / 30) {
      last = now;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, 1536, 1024);
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineCap = 'round';
      for (const strand of strands) {
        const { bank, i, x, y, phase } = strand;
        ctx.save();
        ctx.translate(x, y);
        const speed = bank ? 41 : 33;
        const glow = i % 3 === 1;
        ctx.setLineDash(glow ? [26, 129, 10, 87] : [11, 64, 21, 107]);
        ctx.lineDashOffset = -((now / 1000 * (speed + i * 0.8) + phase) % (glow ? 252 : 203));
        ctx.lineWidth = glow ? 6.0 : 3.7;
        ctx.strokeStyle = glow ? 'rgba(170,229,255,.82)' : 'rgba(105,195,255,.61)';
        ctx.stroke(tracks[bank]);
        ctx.restore();
      }
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(mask, 0, 0, 1536, 1024);
      ctx.globalCompositeOperation = 'source-over';
    }
    frame = window.requestAnimationFrame(draw);
  }

  function run() {
    sync();
    const active = enabled && inView && !document.hidden && loaded;
    if (active && !frame) frame = requestAnimationFrame(draw);
    if (!active && frame) { cancelAnimationFrame(frame); frame = 0; }
    if (!enabled) ctx.clearRect(0, 0, 1536, 1024);
  }

  toggle.addEventListener('click', () => { manual = true; enabled = !enabled; run(); });
  const changed = () => { if (!manual) enabled = !motion.matches; run(); };
  if (motion.addEventListener) motion.addEventListener('change', changed);
  else if (motion.addListener) motion.addListener(changed);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; run(); }).observe(canvas);
  }
  document.addEventListener('visibilitychange', run);
  function ready() { loaded = true; toggle.hidden = false; run(); }
  if (mask.complete && mask.naturalWidth) ready();
  else mask.addEventListener('load', ready, { once: true });
})();
