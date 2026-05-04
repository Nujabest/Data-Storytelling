function initScene7(data) {

  createSquaresBg(document.getElementById('scene7-bg'), {
    bg: '#0a1e35', color: 'rgba(60,160,220,', count: 35, speed: 0.15, size: [3, 8],
  });

  const wrap    = document.getElementById('s7-map-wrap');
  const svgEl   = document.getElementById('s7-svg-map');
  const tooltip = document.getElementById('s7-tooltip');
  const select  = document.getElementById('s7-year-select');

  if (!svgEl || !data.stations?.length) return;

  // ── Dropdown années ──────────────────────────────
  const yMin = d3.min(data.stations, d => d.anneeMin);
  const yMax = d3.max(data.stations, d => d.anneeMax);

  select.innerHTML = '<option value="">Toutes les années</option>';
  for (let y = yMax; y >= yMin; y--) {
    const opt = document.createElement('option');
    opt.value = y; opt.textContent = y;
    select.appendChild(opt);
  }

  // ── SVG + projection ─────────────────────────────
  const W = wrap.clientWidth  || 900;
  const H = wrap.clientHeight || 700;
  const PAD = 40;

  const projection = d3.geoMercator().fitExtent(
    [[PAD, PAD], [W - PAD, H - PAD]],
    {
      type: 'FeatureCollection',
      features: data.stations.map(s => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [s.lon, s.lat] },
      })),
    }
  );

  const svg = d3.select(svgEl).attr('width', W).attr('height', H);
  svg.selectAll('*').remove();

  svg.append('rect').attr('width', W).attr('height', H)
    .attr('fill', 'rgba(4,12,28,.88)').attr('rx', 6);

  const dotsG = svg.append('g'); // points stations

  // ── État ─────────────────────────────────────────
  let selectedYear   = null;
  let activeCode     = null;

  function getFiltered() {
    if (!selectedYear) return data.stations;
    return data.stations.filter(s => s.anneeMin <= selectedYear && s.anneeMax >= selectedYear);
  }

  // ── Rendu des points ─────────────────────────────
  function render() {
    const filtered = getFiltered();

    dotsG.selectAll('circle')
      .data(filtered, d => d.code)
      .join(
        enter => enter.append('circle')
          .attr('cx', d => projection([d.lon, d.lat])[0])
          .attr('cy', d => projection([d.lon, d.lat])[1])
          .attr('r', 0)
          .attr('stroke', 'rgba(8,20,40,.7)').attr('stroke-width', 1.5)
          .style('cursor', 'pointer')
          .call(e => e.transition().duration(400).attr('r', 5)),
        update => update
          .attr('cx', d => projection([d.lon, d.lat])[0])
          .attr('cy', d => projection([d.lon, d.lat])[1]),
        exit => exit.call(e => e.transition().duration(250).attr('r', 0).remove())
      )
      .attr('fill',    d => d.code === activeCode ? '#fff'     : '#3cb4ff')
      .attr('opacity', d => d.code === activeCode ?  1         :  0.55)
      .attr('r',       d => d.code === activeCode ?  8         :  5)
      .on('mouseenter', function(_event, d) {
        if (d.code !== activeCode)
          d3.select(this).attr('fill', '#88d8ff').attr('opacity', 1).attr('r', 7);
      })
      .on('mouseleave', function(_event, d) {
        if (d.code !== activeCode)
          d3.select(this).attr('fill', '#3cb4ff').attr('opacity', 0.55).attr('r', 5);
      })
      .on('click', (event, d) => {
        event.stopPropagation();
        activeCode = d.code;
        render();
        showTooltip(d);
      });
  }

  // ── Tooltip espèces ──────────────────────────────
  function showTooltip(d) {
    // Par année si sélectionnée, sinon cumul (top5 pré-calculé)
    let species, metaLabel;
    if (selectedYear) {
      const byYear = (data.obsParStation[d.code] || {})[selectedYear] || [];
      species   = byYear.slice(0, 4);
      metaLabel = `${selectedYear}`;
    } else {
      species   = (d.top5 || []).slice(0, 4);
      metaLabel = `${d.anneeMin}–${d.anneeMax} (cumul)`;
    }
    const maxN = d3.max(species, s => s.n) || 1;

    tooltip.innerHTML = `
      <div class="s7-tt-header">
        <span class="s7-tt-city">${d.commune}</span>
        <button class="s7-tt-close" onclick="
          document.getElementById('s7-tooltip').classList.remove('visible');
        ">✕</button>
      </div>
      <div class="s7-tt-meta">${metaLabel}</div>
      <div class="s7-tt-species">
        ${species.length ? species.map(s => `
          <div class="s7-tt-row">
            <span class="s7-tt-name">${s.nom}</span>
            <div class="s7-tt-bar-wrap">
              <div class="s7-tt-bar" style="width:${Math.round(s.n / maxN * 100)}%"></div>
            </div>
            <span class="s7-tt-n">${s.n}</span>
          </div>
        `).join('') : '<p style="color:rgba(255,255,255,.4);font-size:.85rem">Pas de données pour cette année</p>'}
      </div>
    `;
    tooltip.classList.add('visible');
  }

  // ── Événements ───────────────────────────────────
  select.addEventListener('change', () => {
    selectedYear = select.value ? +select.value : null;
    activeCode   = null;
    tooltip.classList.remove('visible');
    render();
  });

  svg.on('click', () => {
    activeCode = null;
    tooltip.classList.remove('visible');
    render();
  });

  render();
}
