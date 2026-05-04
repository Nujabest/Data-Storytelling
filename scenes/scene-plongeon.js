// =====================================================
// SCENE PLONGEON — transition scroll entre scène 1 et scène 2
//
// Animation continue pilotée par le scroll :
//   - le plongeur tombe au fur et à mesure que l'on descend
//   - le dégradé eau sombre monte en opacité
//   - le plongeur disparaît sous la surface à la fin
// =====================================================

function initScenePlongeon() {
  const section = document.getElementById('scene-plongeon');
  const diver   = document.getElementById('plongeur-img');
  const bgGrad  = document.getElementById('plongeon-bg-gradient');

  function update() {
    const rect = section.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, -rect.top / (section.offsetHeight - window.innerHeight)));
    
    // Dégradé eau sombre : 0 → 1
    bgGrad.style.opacity = p;

    // Plongeur : chute de −120 px jusqu'à 75 % de la hauteur du viewport
    const top = -120 + p * (window.innerHeight * 0.75 - 120);
    const rot = -10 - p * 100;

    // Opacité : disparaît sous l'eau dans le dernier 30 % de la descente
    const diverOp = p < 0.7 ? 1 : Math.max(0, 1 - (p - 0.7) / 0.3);

    diver.style.top       = top + 'px';
    diver.style.opacity   = diverOp;
    diver.style.transform = `translateX(-50%) rotate(${rot}deg)`;
  }

  window.addEventListener('scroll', update, { passive: true });
  update(); // état initial
}
