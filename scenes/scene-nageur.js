function initSceneNageur() {
  const section = document.getElementById('scene-nageur');
  const wrap    = document.getElementById('nageur-wrap');
  const canvas  = document.getElementById('nageur-bg');
  if (!section || !wrap || !canvas) return;

  const bgCtrl = createSquaresBg(canvas, {
    bg: '#091c14', color: 'rgba(60,180,120,', count: 42, speed: 0.22, size: [4, 11], lerpSpeed: 0.02,
  });

  // Palette linéaire : vert → teal → bleu marine
  const stops = [
    { at: 0.00, bg: '#091c14', color: 'rgba(60,180,120,'  },
    { at: 0.45, bg: '#091820', color: 'rgba(52,155,158,'  },
    { at: 0.80, bg: '#081428', color: 'rgba(45,110,190,'  },
  ];
  // Note : seuls bg et color changent — pas de regen(), les carrés continuent
  let lastStop = -1;

  function update() {
    const rect = section.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, -rect.top / (section.offsetHeight - window.innerHeight)));

    // Transitions couleur — seulement au changement de stop
    let cur = 0;
    for (let i = stops.length - 1; i >= 0; i--) {
      if (p >= stops[i].at) { cur = i; break; }
    }
    if (cur !== lastStop) {
      lastStop = cur;
      bgCtrl.setBg(stops[cur].bg);
      bgCtrl.setOpts({ color: stops[cur].color });
    }

    // Nageur : droite → gauche
    const x   = window.innerWidth  * (1.08 - p * 1.18);
    const y   = window.innerHeight * 0.5;
    wrap.style.left      = x + 'px';
    wrap.style.top       = y + 'px';
    wrap.style.transform = `translate(-50%, -50%)`;
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
}
