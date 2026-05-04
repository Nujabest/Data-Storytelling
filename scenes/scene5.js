function initScene5() {
  const canvas = document.getElementById('scene5-bg');
  if (!canvas) return;

  // Démarre exactement où le nageur finit
  const bgCtrl = createSquaresBg(canvas, {
    bg: '#081428', color: 'rgba(45,110,190,', count: 48, speed: 0.28, size: [4, 11], lerpSpeed: 0.02,
  });

  const steps = [
    { id: 's5-phoque',
      down: { bg: '#081428', color: 'rgba(45,110,190,' },
      up:   { bg: '#081428', color: 'rgba(45,110,190,' } },
    { id: 's5-cachalot',
      down: { bg: '#060e28', color: 'rgba(35,80,165,'  },
      up:   { bg: '#081428', color: 'rgba(45,110,190,' } },
    { id: 's5-orque',
      down: { bg: '#04060c', color: 'rgba(20,40,100,'  },
      up:   { bg: '#060e28', color: 'rgba(35,80,165,'  } },
  ];

  scrollama().setup({ step: '.s5-animal', offset: 0.05 })
    .onStepEnter(({ element, direction }) => {
      const s = steps.find(s => s.id === element.dataset.step);
      if (!s) return;
      const t = direction === 'down' ? s.down : s.up;
      bgCtrl.setBg(t.bg);
      bgCtrl.setOpts({ color: t.color });
    });

  // Reveals — déclenche dès que l'élément est visible à 20%
  document.querySelectorAll('#scene-5 .reveal').forEach(el => {
    new IntersectionObserver(([e]) => {
      e.isIntersecting ? el.classList.add('visible') : el.classList.remove('visible');
    }, { threshold: 0.2 }).observe(el);
  });
}
