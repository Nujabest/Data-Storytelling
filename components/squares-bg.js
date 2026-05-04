// Fond animé générique — petits carrés flottants
// Usage : createSquaresBg(canvas, { bg, color, count, size, speed })

function createSquaresBg(canvas, opts = {}) {
  let { bg='#0a1628', color='rgba(80,150,220,', count=60, size=[2,5], speed=0.3, lerpSpeed=0.05 } = opts;
  let W, H, pts = [], running = false, raf;
  let curBg = bg, tgtBg = bg;

  function lerpHex(a, b, t) {
    const x = s => parseInt(s, 16);
    const ch = (a2, b2) => Math.round(x(a2) + (x(b2) - x(a2)) * t).toString(16).padStart(2, '0');
    const next = '#' + ch(a.slice(1,3),b.slice(1,3)) + ch(a.slice(3,5),b.slice(3,5)) + ch(a.slice(5,7),b.slice(5,7));
    return next === a ? b : next; // snap si plus de progrès
  }

  function regen() {
    pts = Array.from({ length: count }, () => ({
      x:  Math.random() * W,
      y:  Math.random() * H,
      s:  size[0] + Math.random() * (size[1] - size[0]),
      vx: (Math.random() - .5) * speed,
      vy: (Math.random() - .5) * speed,
      a:  .1 + Math.random() * .4,
    }));
  }

  function init() {
    W = canvas.width  = canvas.offsetWidth  || innerWidth;
    H = canvas.height = canvas.offsetHeight || innerHeight;
    regen();
  }

  function draw() {
    if (!running) return;
    raf = requestAnimationFrame(draw);
    if (curBg !== tgtBg) curBg = lerpHex(curBg, tgtBg, lerpSpeed);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = curBg;
    ctx.fillRect(0, 0, W, H);
    for (const p of pts) {
      p.x = (p.x + p.vx + W) % W;
      p.y = (p.y + p.vy + H) % H;
      ctx.fillStyle = color + p.a + ')';
      ctx.fillRect(p.x, p.y, p.s, p.s);
    }
  }

  init();
  window.addEventListener('resize', init);
  new IntersectionObserver(([e]) => {
    running = e.isIntersecting;
    if (running) draw(); else cancelAnimationFrame(raf);
  }, { threshold: 0 }).observe(canvas);

  return {
    setBg:   c => { tgtBg = c; },
    setOpts: o => {
      if (o.color !== undefined) color = o.color;
      const needRegen = (o.count !== undefined && o.count !== count)
                     || (o.speed !== undefined && o.speed !== speed)
                     || (o.size !== undefined);
      if (o.count !== undefined) count = o.count;
      if (o.size)  size  = o.size;
      if (o.speed !== undefined) speed = o.speed;
      if (needRegen) regen();
    },
    getBg:   () => curBg,
  };
}
