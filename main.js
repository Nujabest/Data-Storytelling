// main.js — point d'entrée unique, orchestration seule

async function init() {
  try {
    const data = await loadAllData();

    initScrollama();

    initScene1(data);
    initScenePlongeon();
    initScene2(data);
    initScene3(data);
    initScene4(data);
    initSceneNageur();
    initScene5(data);
    initScenePhoqueTrans();
    initScene6(data);
    initScenePlongeon2();
    initScene7(data);
    initScene8(data);

    console.log('[main] Toutes les scènes initialisées.');
  } catch (err) {
    console.error('[main] Erreur lors de l\'initialisation :', err);
  }
}

init();
