function showById(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('visible');
}


function onStep(prefix, handlers) {

  document.addEventListener('scene-step', (e) => {

    const { step, direction } = e.detail;

    if (!step.startsWith(prefix)) return;

    const fn = handlers[step];

    if (fn) fn({ step, direction, event: e });

  });

}