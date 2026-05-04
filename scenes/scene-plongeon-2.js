function initScenePlongeon2() {
  const section = document.getElementById('scene-plongeon-2');
  const diver   = document.getElementById('plongeur-img-2');
  const bgGrad  = document.getElementById('plongeon-2-gradient');

  function update() {
    const rect = section.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, -rect.top / (section.offsetHeight - window.innerHeight)));

    bgGrad.style.opacity = p;

    const top    = -120 + p * (window.innerHeight * 0.75 - 120);
    const rot    = -10 - p * 100;
    const diverOp = p < 0.7 ? 1 : Math.max(0, 1 - (p - 0.7) / 0.3);

    diver.style.top       = top + 'px';
    diver.style.opacity   = diverOp;
    diver.style.transform = `translateX(-50%) rotate(${rot}deg)`;
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
}
