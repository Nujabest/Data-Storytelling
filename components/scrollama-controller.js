function initScrollama() {
  const scroller = scrollama().setup({ step: '.scroll-step' })
    .onStepEnter(({ element, direction, index }) => {
      element.classList.add('is-active');
      document.dispatchEvent(new CustomEvent('scene-step', {
        detail: { step: element.dataset.step, direction, index, element },
      }));
    })
    .onStepExit(({ element }) => element.classList.remove('is-active'));
  window.addEventListener('resize', scroller.resize);
}
