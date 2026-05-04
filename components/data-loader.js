// components/data-loader.js
// Charge les JSON + CSV, retourne un objet de données propres et typées


  function seriesCol(data, column, outKey = column) {
    return data
      .filter(d => d[column] !== '' && d[column] != null)
      .map(d => ({ annee: +d.annee, [outKey]: +d[column] }))
      .sort((a, b) => a.annee - b.annee);
  }

  function series(data, field, outKey, filterKey = 'parametre', valueKey = 'moyen') {
    return data
      .filter(d => d[filterKey] === field && d[valueKey] !== '' && d[valueKey] != null)
      .map(d => ({ annee: +d.annee, [outKey]: +d[valueKey] }))
      .sort((a, b) => a.annee - b.annee);
  }


async function loadAllData() {

  console.log('[data-loader] Chargement des données...');

  // ─── JSON existants ───────────────────────────────────────────
  const [observations, visiteurs] = await Promise.all([
    d3.json('data/observations.json').catch(() => []),
    d3.json('data/visiteurs.json').catch(()  => []),
  ]);

  // ─── CSV de qualité physico-chimique ─────────────────────────
  const [qualiteRaw, biodivRaw, i2m2Raw, meteoRaw, evolutionRaw, stationsRaw, obsRaw] = await Promise.all([
    d3.csv('data/qualite_par_annee.csv').catch(() => []),
    d3.csv('data/biodiversite_piscicole_annee.csv').catch(() => []),
    d3.csv('data/hydrobio_i2m2_par_annee.csv').catch(() => []),
    d3.csv('data/meteo_annuel_par_point.csv').catch(() => []),
    d3.csv('data/evolution_especes_annee.csv').catch(() => []),
    d3.csv('data/stations_agregees.csv').catch(() => []),
    d3.csv('data/observations_poissons_seine.csv').catch(() => []),
  ]);

  // ─── O₂ dissous ── [{annee, o2}] ─────────────────────────────
  const o2      = series(qualiteRaw, 'O2_dissous', 'o2');

  // ─── DBO5 ── [{annee, dbo5}] ─────────────────────────────────
  const dbo5    = series(qualiteRaw, 'DBO5', 'dbo5');

  // ─── Température eau ── [{annee, temp}] ─────────────────────
  const tempEau = series(qualiteRaw, 'Temperature_eau', 'temp');

  // ─── Nitrites ── [{annee, no2}] ──────────────────────────────
  const nitrites = series(qualiteRaw, 'Nitrites', 'no2');

  // ─── Entérocoques ── [{annee, entero}] ───────────────────────
  const entero  = series(qualiteRaw, 'Enterocoque', 'entero');

  // ─── IPR moyen (biodiversité) ── [{annee, ipr}] ──────────────
  const iprBiodiv      = seriesCol(biodivRaw, 'ipr_moyen', 'ipr');

  // ─── Nombre d'espèces ── [{annee, nb_especes}] ───────────────
  const especesBiodiv  = seriesCol(biodivRaw, 'nb_especes_uniques', 'nb_especes');

  // ─── I2M2 — indice invertébrés ── [{annee, val}] ─────────────
  const i2m2 = seriesCol(i2m2Raw, 'mean', 'val');

  // ─── Évolution espèces ── [{annee, nb_especes}] ──────────────
  const evolution = seriesCol(evolutionRaw, 'nb_especes', 'nb');

  // ─── Stations piscicoles ── [{code, commune, lat, lon, ...}] ─
  const stations = stationsRaw.map(d => ({
    code:      d.code_station,
    commune:   d.libelle_commune,
    lat:       +d.latitude,
    lon:       +d.longitude,
    nbEspeces: +d.nb_especes,
    nbIndiv:   +d.nb_individus,
    anneeMin:  +d.annee_min,
    anneeMax:  +d.annee_max,
    top5:      (d.top5 || '').split('|').filter(Boolean).map(s => {
      const [nom, n] = s.split(':');
      return { nom, n: +n };
    }),
  })).filter(d => d.lat && d.lon);

  // ─── Observations par station × année ── {code: {annee: [{nom,n}]}} ──
  // "Toutes les années" = top5 déjà dans stations ; ici on stocke le détail par année
  const obsParStation = {};
  obsRaw.forEach(d => {
    const code  = d.code_station;
    const annee = +d.annee;
    const nom   = d.nom_commun_taxon;
    const n     = +d.effectif_lot || 0;
    if (!code || !annee || !nom) return;
    if (!obsParStation[code])         obsParStation[code] = {};
    if (!obsParStation[code][annee])  obsParStation[code][annee] = {};
    obsParStation[code][annee][nom] = (obsParStation[code][annee][nom] || 0) + n;
  });
  // Convertir en [{nom, n}] trié par n desc
  Object.values(obsParStation).forEach(byAnnee =>
    Object.keys(byAnnee).forEach(a => {
      byAnnee[a] = Object.entries(byAnnee[a])
        .map(([nom, n]) => ({ nom, n }))
        .sort((x, y) => y.n - x.n);
    })
  );

  // ─── Météo aérienne par point ── {pointId: [{annee, moy, max, min}]} ──
  const meteo = {};
  meteoRaw.forEach(d => {
    if (!meteo[d.point]) meteo[d.point] = [];
    meteo[d.point].push({ annee: +d.annee, moy: +d.temp_moy, max: +d.temp_max, min: +d.temp_min });
  });

  // ─── Température air agrégée ── [{annee, temp}] ─────────────
  const yearMap = {};
  Object.values(meteo).forEach(pts => pts.forEach(d => {
    if (!yearMap[d.annee]) yearMap[d.annee] = { sum: 0, n: 0 };
    yearMap[d.annee].sum += d.moy; yearMap[d.annee].n++;
  }));
  const tempAir = Object.entries(yearMap)
    .map(([a, v]) => ({ annee: +a, temp: v.sum / v.n }))
    .sort((a, b) => a.annee - b.annee);

  console.log(`[data-loader] ✓ O₂ : ${o2.length} pts | Temp : ${tempEau.length} pts | IPR : ${iprBiodiv.length} pts | I2M2 : ${i2m2.length} pts | Météo points : ${Object.keys(meteo).length}`);

  return {
    // Séries thématiques (vraies données CSV)
    o2,
    dbo5,
    tempEau,
    tempAir,
    entero,
    iprBiodiv,
    especesBiodiv,
    i2m2,
    meteo,
    evolution,
    stations,
    obsParStation,
    // Données brutes existantes
    nitrites,
    observations,
    visiteurs,
  };
}
