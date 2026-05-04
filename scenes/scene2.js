function initScene2(data) {

  // Fond carré générique
  createSquaresBg(document.getElementById('scene2-bg'), {
    bg: '#0a1628', color: 'rgba(80,140,200,', count: 55, speed: 0.25,
  });

  // Données bulles
  const STATES = {
    1970: { color: '#c0392b', vals: ['6,6', '7,18', '3']  },
    1984: { color: 'rgb(255, 189, 84)', vals: ['7,2',  '6,14', '5']  },
  };
  const LABELS = [
    { label: 'O₂ dissous', unite: 'mg/L' },
    { label: 'DBO5',       unite: 'mg/L' },
    { label: 'Espèces',    unite: '' },
  ];

  // Construction DOM des bulles
  const container = document.getElementById('scene2-bulles');
  container.innerHTML = LABELS.map((b, i) => `
    <div class="bulle">
      <span class="bulle-val"></span>
      <span class="bulle-unite">${b.unite}</span>
      <span class="bulle-label">${b.label}</span>
    </div>
  `).join('') + '<p class="bulle-year"></p>';

  const items  = container.querySelectorAll('.bulle');
  const yearEl = container.querySelector('.bulle-year');

  function set(year) {
    const { color, vals } = STATES[year];
    items.forEach((el, i) => {
      el.style.color = el.style.borderColor = color;
      el.querySelector('.bulle-val').textContent = vals[i];
    });
    yearEl.textContent = year;
  }

  set(1970);

  // Mise à jour des bulles au step chantier
  onStep('s2-', {
    's2-chantier': ({ direction }) => set(direction === 'down' ? 1984 : 1970),
  });
}
