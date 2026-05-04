function initScene6(data) {

  const bgCtrl = createSquaresBg(document.getElementById('scene6-bg'), {
    bg: '#120800', color: 'rgba(200,90,30,', count: 45, speed: 0.25, size: [3, 9],
  });

  buildMeteoCarte('s6-svg-carte', data.meteo);

  onStep('s6-', {
    's6-eau': ({ direction }) => {
      bgCtrl.setBg(direction === 'down' ? '#1a0c04' : '#120800');
    },
  });

  document.querySelectorAll('#scene-6 .reveal').forEach(el => {
    new IntersectionObserver(([e]) => {
      e.isIntersecting ? el.classList.add('visible') : el.classList.remove('visible');
    }, { threshold: 0.2 }).observe(el);
  });
}
