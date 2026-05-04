// Usine à graphiques D3 — ligne avec clip reveal
// Usage : buildLineChart(svgId, { data, yKey, yDom, xDom, color, yLabel, H, seuil })
// Retourne : { clipTo(year) }

function buildLineChart(svgId, {
  data, yKey, yDom, xDom = [1971, 2025],
  color = '#e8a838', yLabel = '', H = 175,
  seuil, // { y, label, color }
} = {}) {
  const svgEl = document.getElementById(svgId);
  if (!svgEl || !data?.length) return { clipTo: () => {} };

  const M = { t: 14, b: 34, l: 44, r: 14 };
  const W = svgEl.parentElement.clientWidth || 400;

  const svg = d3.select(svgEl).attr('width', W).attr('height', H);
  svg.selectAll('*').remove();
  svg.append('rect').attr('width', W).attr('height', H).attr('fill', 'rgba(8,14,24,.82)').attr('rx', 4);

  const xS = d3.scaleLinear().domain(xDom).range([M.l, W - M.r]);
  const yS = d3.scaleLinear().domain(yDom).range([H - M.b, M.t]);

  // Grid horizontale subtile
  svg.append('g').attr('transform', `translate(${M.l},0)`)
    .call(d3.axisLeft(yS).ticks(4).tickSize(-(W - M.l - M.r)).tickFormat(''))
    .call(g => { g.select('.domain').remove(); g.selectAll('line').attr('stroke', 'rgba(255,255,255,.06)'); });

  // Axe X
  svg.append('g').attr('transform', `translate(0,${H - M.b})`)
    .call(d3.axisBottom(xS).ticks(5).tickFormat(d3.format('d')))
    .call(g => {
      g.select('.domain').attr('stroke', 'rgba(255,255,255,.2)');
      g.selectAll('line').remove();
      g.selectAll('text').attr('fill', 'rgba(255,255,255,.45)').style('font-size', '11px');
   
    });

  // Axe Y + label
  svg.append('g').attr('transform', `translate(${M.l},0)`)
    .call(d3.axisLeft(yS).ticks(4))
    .call(g => {
      g.select('.domain').remove();
      g.selectAll('.tick line').remove();
      g.selectAll('.tick text').attr('fill', 'rgba(255,255,255,.45)').style('font-size', '11px');
      if (yLabel) g.append('text').attr('fill', color).style('font-size', '11px').style('font-weight', '600')
        .attr('transform', `translate(-36,${(H - M.b + M.t) / 2}) rotate(-90)`)
        .attr('text-anchor', 'middle').text(yLabel);
    });

  // Seuil optionnel
  if (seuil) {
    const sy = yS(seuil.y);
    svg.append('line').attr('x1', M.l).attr('x2', W - M.r).attr('y1', sy).attr('y2', sy)
      .attr('stroke', seuil.color || '#e74c3c').attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '5,4').attr('opacity', .7);
    svg.append('text').attr('x', W - M.r - 4).attr('y', sy - 5)
      .attr('text-anchor', 'end').attr('fill', seuil.color || '#e74c3c')
      .style('font-size', '11px').style('font-weight', '600').text(seuil.label);
  }

  // Clip path pour révélation progressive
  const clipId = svgId + '-clip';
  const clipRect = svg.append('defs').append('clipPath').attr('id', clipId)
    .append('rect').attr('x', M.l).attr('y', 0).attr('width', 0).attr('height', H);

  const dataG = svg.append('g').attr('clip-path', `url(#${clipId})`);

  // Aire
  dataG.append('path').datum(data).attr('fill', color).attr('opacity', .13)
    .attr('d', d3.area().x(d => xS(d.annee)).y0(H - M.b).y1(d => yS(d[yKey])).curve(d3.curveCatmullRom.alpha(.5)));

  // Ligne
  dataG.append('path').datum(data).attr('fill', 'none').attr('stroke', color)
    .attr('stroke-width', 2.5).attr('stroke-linejoin', 'round')
    .attr('d', d3.line().x(d => xS(d.annee)).y(d => yS(d[yKey])).curve(d3.curveCatmullRom.alpha(.5)));

  // Dots
  dataG.selectAll(null).data(data).join('circle')
    .attr('cx', d => xS(d.annee)).attr('cy', d => yS(d[yKey]))
    .attr('r', 3.5).attr('fill', color).attr('stroke', 'rgba(8,14,24,.7)').attr('stroke-width', 1.5);

  return {
    clipTo: year => clipRect.transition().duration(1000).ease(d3.easeCubicInOut)
      .attr('width', year === null ? 0 : Math.max(0, xS(year) - M.l)),
  };
}
