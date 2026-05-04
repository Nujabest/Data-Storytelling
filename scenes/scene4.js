function initScene4(data) {

  const bgCtrl = createSquaresBg(document.getElementById('scene4-bg'), {
    bg: '#1c4474', color: 'rgba(80,140,200,', count: 45, speed: 0.20, size: [4, 10],
  });

  const enteroData = data.entero.filter(d => d.annee >= 2012);
  const enteroMax = d3.max(enteroData, d => d.entero) || 500;

  const charts = [
    buildLineChart('s4-svg-entero', {
      data: enteroData, yKey: 'entero', xDom: [2012, 2024], yDom: [0, Math.ceil(enteroMax * 1.1 / 50) * 50],
      color: '#e07b5a', yLabel: 'NMP/100mL',
      seuil: { y: 185, label: 'seuil UE baignade', color: '#e8a838' },
    }),
    buildLineChart('s4-svg-i2m2', {
      data: data.i2m2, yKey: 'val', xDom: [2013, 2024], yDom: [0, 1],
      color: '#6aad5b', yLabel: 'I2M2',

    }),
    buildLineChart('s4-svg-ipr', {
      data: data.iprBiodiv, yKey: 'ipr', xDom: [1987, 2024], yDom: [0, 50],
      color: '#3cb4ff', yLabel: 'IPR',

    }),
  ];

  onStep('s4-', {
    's4-entero': ({ direction }) => {
      bgCtrl.setBg(direction === 'down' ? '#091c14' : '#1c4474');
      charts[0].clipTo(direction === 'down' ? 2025 : null);
    },
    's4-i2m2': ({ direction }) => {
      bgCtrl.setBg(direction === 'down' ? '#091c14' : '#091c14');
      charts[1].clipTo(direction === 'down' ? 2025 : null);
    },
    's4-ipr': ({ direction }) => {
      charts[2].clipTo(direction === 'down' ? 2025 : null);
    },
  });

  document.querySelectorAll('#scene-4 .reveal').forEach(el => {
    new IntersectionObserver(([e]) => {
      e.isIntersecting ? el.classList.add('visible') : el.classList.remove('visible');
    }, { threshold: 0.2 }).observe(el);
  });
}
