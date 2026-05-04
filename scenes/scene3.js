function initScene3(data) {

  const bgCtrl = createSquaresBg(document.getElementById('scene3-bg'), {
    bg: '#0a1628', color: 'rgba(80,140,200,', count: 40, speed: 0.18,
  });

  const BG = {
    's3-intro': '#0a1628', 's3-1980': '#0a1628', 's3-1991': '#0a1628',
    's3-1998':  '#0e2540', 's3-1999': '#122e50', 's3-2015': '#163860', 's3-2025': '#1c4474',
  };
  const VIBES = {
    's3-intro': { count:40, size:[2,5], speed:0.18 },
    's3-1998':  { count:55, size:[2,6], speed:0.28 },
    's3-2005':  { count:70, size:[3,7], speed:0.38 },
    's3-2025':  { count:90, size:[3,9], speed:0.50 },
  };

  const charts = [
    buildLineChart('s3-svg-esp',   { data: data.especesBiodiv, yKey: 'nb_especes', yDom: [0,45],   color: '#6aad5b', yLabel: 'Espèces' }),
    buildLineChart('s3-svg-o2',    { data: data.nitrites,            yKey: 'no2',         yDom: [0, 0.7], color: '#e8a838', yLabel: 'NO₂ mg/L' }),
    buildLineChart('s3-svg-dbo5',  { data: data.dbo5,          yKey: 'dbo5',       yDom: [0,10],   color: '#e07b5a', yLabel: 'DBO5 mg/L' }),
  ];

  const YEARS = { 's3-intro':null, 's3-1980':1980, 's3-1991':1991, 's3-1998':1998, 's3-2005':2005, 's3-2015':2015, 's3-2025':2025 };

  function update(stepId) {
    if (BG[stepId])    bgCtrl.setBg(BG[stepId]);
    if (VIBES[stepId]) bgCtrl.setOpts(VIBES[stepId]);
    const yr = YEARS[stepId];
    if (yr !== undefined) charts.forEach(c => c.clipTo(yr));
  }

  update('s3-intro');
  onStep('s3-', Object.fromEntries(Object.keys(YEARS).map(id => [id, () => update(id)])));
}
