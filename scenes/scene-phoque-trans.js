function initScenePhoqueTrans() {
  const section = document.getElementById('scene-phoque-trans');
  const wrap    = document.getElementById('phoque-trans-wrap');
  const canvas  = document.getElementById('phoque-trans-bg');
  if (!section || !wrap || !canvas) return;

  const bgCtrl = createSquaresBg(canvas, {
    bg: '#04060c', color: 'rgba(20,40,100,', count: 40, speed: 0.20, size: [4, 10], lerpSpeed: 0.02,
  });

  // Fin scène 5 (orque, très sombre bleu) → warm (orange sombre, début scène 6)
  const stops = [
    { at: 0.00, bg: '#04060c', color: 'rgba(20,40,100,'  },
    { at: 0.45, bg: '#0c0a06', color: 'rgba(120,60,15,'  },
    { at: 0.85, bg: '#120800', color: 'rgba(200,90,30,'  },
  ];
  let lastStop = -1;

  function update() {
    const rect = section.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, -rect.top / (section.offsetHeight - window.innerHeight)));

    let cur = 0;
    for (let i = stops.length - 1; i >= 0; i--) {
      if (p >= stops[i].at) { cur = i; break; }
    }
    if (cur !== lastStop) {
      lastStop = cur;
      bgCtrl.setBg(stops[cur].bg);
      bgCtrl.setOpts({ color: stops[cur].color });
    }

    // Phoque : gauche → droite
    const x = window.innerWidth  * (-0.08 + p * 1.18);
    const y = window.innerHeight * 0.52;
    wrap.style.left      = x + 'px';
    wrap.style.top       = y + 'px';
    wrap.style.transform = 'translate(-50%, -50%)';
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
}
