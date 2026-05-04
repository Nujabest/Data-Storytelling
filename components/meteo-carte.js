// Carte Seine + sparklines météo par ville
// Usage : buildMeteoCarte(svgId, meteo)

function buildMeteoCarte(svgId, meteo) {
  const el = document.getElementById(svgId);
  if (!el) return;

  const W  = el.parentElement.clientWidth || 960;
  const H  = 820;
  const SY = H * 0.58;
  const CW = 320, CH = 200, GAP = 28;

  const svg = d3.select(el).attr('width', W).attr('height', H);
  svg.selectAll('*').remove();

  // Grand titre centré
  svg.append('text').attr('x', W / 2).attr('y', 38)
    .attr('text-anchor', 'middle').attr('fill', 'rgba(255,200,100,.82)')
    .style('font-size', 'clamp(18px, 2.2vw, 26px)').style('font-weight', '700')
    .style('letter-spacing', '.06em').style('font-family', 'system-ui, sans-serif')
    .text('TEMPÉRATURE MOYENNE DE L\'AIR - 1971 / 2024');

  // Villes — Le Havre recentré pour ne pas sortir du cadre
  const cities = [
    { id: 'Estuaire_LeHavre', label: 'Le Havre', rx: 0.10, dy:  6,  side: 'below' },
    { id: 'Rouen',            label: 'Rouen',    rx: 0.38, dy: -20, side: 'below' },
    { id: 'Paris',            label: 'Paris',    rx: 0.65, dy: -6,  side: 'above' },
    { id: 'Source_Seine',     label: 'Source',   rx: 0.92, dy:  8,  side: 'below' },
  ].map(c => ({ ...c, x: c.rx * W, y: SY + c.dy }));

  // Tracé Seine
  const s = W, y = SY;
  const seinePts = [
    [0,       y + 5],
    [s*.04,   y + 8],
    [s*.09,   y - 30],
    [s*.14,   y + 35],
    [s*.22,   y + 22],
    [s*.27,   y - 25],
    [s*.33,   y + 10],
    [s*.40,   y - 6],
    [s*.46,   y + 42],
    [s*.52,   y - 36],
    [s*.57,   y + 30],
    [s*.62,   y - 14],
    [s*.67,   y - 20],
    [s*.74,   y + 28],
    [s*.81,   y - 12],
    [s*.87,   y + 16],
    [s*.92,   y + 6],
    [s,       y + 2],
  ];

  const line = d3.line().x(d => d[0]).y(d => d[1]).curve(d3.curveCatmullRom.alpha(.5));
  svg.append('path').attr('d', line(seinePts))
    .attr('fill', 'none').attr('stroke', '#1a6b9a').attr('stroke-width', 20).attr('opacity', .10);
  svg.append('path').attr('d', line(seinePts))
    .attr('fill', 'none').attr('stroke', '#3cb4ff').attr('stroke-width', 6).attr('opacity', .60);
  svg.append('text').attr('x', W * .5).attr('y', SY + 54)
    .attr('text-anchor', 'middle').attr('fill', '#3cb4ff').attr('opacity', .25)
    .style('font-size', '11px').style('font-style', 'italic').text('La Seine');

  cities.forEach(c => {
    const above = c.side === 'above';
    const cy = above ? c.y - GAP - CH : c.y + GAP;
    const cx = Math.max(2, Math.min(W - CW - 2, c.x - CW / 2));

    const raw = (meteo[c.id] || []).filter(d => d.annee >= 1971 && d.annee <= 2024);

    // Connecteur
    svg.append('line')
      .attr('x1', c.x).attr('x2', c.x)
      .attr('y1', above ? cy + CH : c.y + 5)
      .attr('y2', above ? c.y - 5 : cy)
      .attr('stroke', '#e07b39').attr('stroke-width', 1.4).attr('opacity', .45)
      .attr('stroke-dasharray', '3,2');

    // Point ville
    svg.append('circle').attr('cx', c.x).attr('cy', c.y)
      .attr('r', 7).attr('fill', '#e07b39').attr('stroke', 'white').attr('stroke-width', 2);


    if (!raw.length) return;

    const M = { t: 24, b: 26, l: 36, r: 8 };
    const xS = d3.scaleLinear().domain([1971, 2024]).range([cx + M.l, cx + CW - M.r]);
    const ext = d3.extent(raw, d => d.moy);
    const pad = (ext[1] - ext[0]) * 0.2;
    const yS = d3.scaleLinear().domain([ext[0] - pad, ext[1] + pad]).range([cy + CH - M.b, cy + M.t]);

    // Fond
    svg.append('rect').attr('x', cx).attr('y', cy).attr('width', CW).attr('height', CH)
      .attr('fill', 'rgba(4,2,0,.92)').attr('rx', 5)
      .attr('stroke', 'rgba(200,80,20,.28)').attr('stroke-width', 1);

    // Grille horizontale
    const yTicks = yS.ticks(4);
    yTicks.forEach(t => {
      svg.append('line')
        .attr('x1', cx + M.l).attr('x2', cx + CW - M.r)
        .attr('y1', yS(t)).attr('y2', yS(t))
        .attr('stroke', 'rgba(255,255,255,.06)').attr('stroke-width', 1);
    });

    // Aire + courbe principale
    svg.append('path').datum(raw).attr('fill', '#e07b39').attr('opacity', .14)
      .attr('d', d3.area().x(d => xS(d.annee)).y0(cy + CH - M.b).y1(d => yS(d.moy)).curve(d3.curveCatmullRom));
    svg.append('path').datum(raw).attr('fill', 'none').attr('stroke', '#e07b39').attr('stroke-width', 2.2)
      .attr('d', d3.line().x(d => xS(d.annee)).y(d => yS(d.moy)).curve(d3.curveCatmullRom));

    // Tendance linéaire
    const mx = d3.mean(raw, d => d.annee), my = d3.mean(raw, d => d.moy);
    const slope = d3.sum(raw, d => (d.annee - mx) * (d.moy - my)) / d3.sum(raw, d => (d.annee - mx) ** 2);
    const intercept = my - slope * mx;
    svg.append('line')
      .attr('x1', xS(1971)).attr('y1', yS(slope * 1971 + intercept))
      .attr('x2', xS(2024)).attr('y2', yS(slope * 2024 + intercept))
      .attr('stroke', 'rgba(255,220,80,.55)').attr('stroke-width', 1.4).attr('stroke-dasharray', '4,3');

    // Point terminal
    const last = raw[raw.length - 1];
    svg.append('circle').attr('cx', xS(last.annee)).attr('cy', yS(last.moy))
      .attr('r', 3).attr('fill', '#e07b39');

    // Axe X
    svg.append('g').attr('transform', `translate(0,${cy + CH - M.b})`)
      .call(d3.axisBottom(xS).tickValues([1980, 1990, 2000, 2010, 2020]).tickFormat(d3.format('d')))
      .call(g => { g.select('.domain').remove(); g.selectAll('line').remove();
        g.selectAll('text').attr('fill', 'rgba(255,255,255,.28)').style('font-size', '9px'); });

    // Axe Y
    svg.append('g').attr('transform', `translate(${cx + M.l},0)`)
      .call(d3.axisLeft(yS).ticks(4).tickFormat(d => d.toFixed(0) + '°'))
      .call(g => { g.select('.domain').remove(); g.selectAll('line').remove();
        g.selectAll('text').attr('fill', 'rgba(255,200,100,.5)').style('font-size', '9px'); });

    // Nom de la ville en haut du graphique
    svg.append('text').attr('x', cx + CW / 2).attr('y', cy + M.t - 6)
      .attr('text-anchor', 'middle').attr('fill', 'rgba(255,200,100,.75)')
      .style('font-size', '12px').style('font-weight', '600')
      .text(c.label);

    // Delta
    const delta = (slope * (2024 - 1971)).toFixed(1);
    svg.append('text').attr('x', cx + CW - M.r).attr('y', cy + M.t - 6)
      .attr('text-anchor', 'end').attr('fill', 'rgba(255,220,80,.75)').style('font-size', '10px').style('font-weight', '600')
      .text(`+${delta}° depuis 1971`);
  });
}
