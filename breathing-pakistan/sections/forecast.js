/* ============================================================
   FORECAST SECTION — Future AQI Projection Chart (D3)
   ============================================================ */

(function initForecast() {
  const forecastData = [
    { year:2018, Lahore:254, Karachi:134, Islamabad:98,  Avg:178, projected:false },
    { year:2019, Lahore:267, Karachi:141, Islamabad:105, Avg:186, projected:false },
    { year:2020, Lahore:241, Karachi:128, Islamabad:97,  Avg:174, projected:false },
    { year:2021, Lahore:271, Karachi:147, Islamabad:112, Avg:191, projected:false },
    { year:2022, Lahore:279, Karachi:151, Islamabad:115, Avg:197, projected:false },
    { year:2023, Lahore:284, Karachi:156, Islamabad:118, Avg:203, projected:false },
    { year:2024, Lahore:291, Karachi:161, Islamabad:122, Avg:209, projected:true  },
    { year:2025, Lahore:298, Karachi:167, Islamabad:127, Avg:215, projected:true  },
    { year:2026, Lahore:304, Karachi:172, Islamabad:131, Avg:221, projected:true  },
    { year:2027, Lahore:311, Karachi:178, Islamabad:136, Avg:228, projected:true  },
    { year:2028, Lahore:318, Karachi:184, Islamabad:141, Avg:234, projected:true  },
    { year:2029, Lahore:325, Karachi:191, Islamabad:147, Avg:241, projected:true  },
    { year:2030, Lahore:334, Karachi:198, Islamabad:153, Avg:249, projected:true  }
  ];

  const series = [
    { key:'Lahore',   color:'#c0392b', label:'Lahore' },
    { key:'Avg',      color:'#e67e22', label:'Pak. Avg', dash:false },
    { key:'Karachi',  color:'#16a085', label:'Karachi' },
    { key:'Islamabad',color:'#2980b9', label:'Islamabad' }
  ];

  const container = document.getElementById('forecast-chart-container');
  if (!container) return;

  const margin = { top: 30, right: 80, bottom: 50, left: 55 };
  const chartH = 420;

  function draw() {
    d3.select('#forecast-svg').remove();
    const W     = container.clientWidth || 800;
    const width  = W - margin.left - margin.right;
    const height = chartH - margin.top - margin.bottom;

    const svg = d3.select('#forecast-chart-container')
      .append('svg')
      .attr('id', 'forecast-svg')
      .attr('width', W)
      .attr('height', chartH)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear()
      .domain([2018, 2030])
      .range([0, width]);

    const y = d3.scaleLinear()
      .domain([0, 370])
      .range([height, 0]);

    // Grid
    svg.append('g').selectAll('line.hgrid')
      .data(y.ticks(7))
      .enter().append('line')
      .attr('x1', 0).attr('x2', width)
      .attr('y1', d => y(d)).attr('y2', d => y(d))
      .attr('stroke', 'rgba(255,255,255,0.05)')
      .attr('stroke-dasharray', '3,3');

    // WHO safe line
    svg.append('line')
      .attr('x1', 0).attr('x2', width)
      .attr('y1', y(50)).attr('y2', y(50))
      .attr('stroke', '#27ae60')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '6,4')
      .attr('opacity', 0.5);

    svg.append('text')
      .attr('x', 6).attr('y', y(50) - 6)
      .attr('fill', '#27ae60').attr('font-size', '9px')
      .attr('opacity', 0.8).text('WHO Safe (50 AQI)');

    // "Dangerous zone" shading
    svg.append('rect')
      .attr('x', 0).attr('width', width)
      .attr('y', 0).attr('height', y(200))
      .attr('fill', 'rgba(192,57,43,0.04)');

    svg.append('text')
      .attr('x', width - 4).attr('y', y(200) - 6)
      .attr('fill', '#c0392b').attr('font-size', '9px')
      .attr('text-anchor', 'end').attr('opacity', 0.6)
      .text('Very Unhealthy threshold (200 AQI)');

    // Projected zone shading
    svg.append('rect')
      .attr('x', x(2023)).attr('width', x(2030) - x(2023))
      .attr('y', 0).attr('height', height)
      .attr('fill', 'rgba(255,255,255,0.02)');

    svg.append('text')
      .attr('x', x(2026)).attr('y', height - 6)
      .attr('fill', '#5a5650').attr('font-size', '9px')
      .attr('text-anchor', 'middle').attr('font-style', 'italic')
      .text('— projected →');

    // Vertical separator
    svg.append('line')
      .attr('x1', x(2023.5)).attr('x2', x(2023.5))
      .attr('y1', 0).attr('y2', height)
      .attr('stroke', 'rgba(255,255,255,0.1)')
      .attr('stroke-dasharray', '4,4');

    // Axes
    svg.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(x).ticks(7).tickFormat(d3.format('d')).tickSize(0))
      .call(g => g.select('.domain').attr('stroke','rgba(255,255,255,0.1)'))
      .call(g => g.selectAll('text').attr('fill','#5a5650').attr('font-size','11px'));

    svg.append('g')
      .call(d3.axisLeft(y).ticks(7).tickSize(-width))
      .call(g => g.select('.domain').remove())
      .call(g => g.selectAll('.tick line').attr('stroke','rgba(255,255,255,0.04)'))
      .call(g => g.selectAll('text').attr('fill','#5a5650').attr('font-size','11px'));

    const tooltip = document.getElementById('d3-tooltip');
    const lineGen = d3.line()
      .x(d => x(d.year))
      .y(d => y(d.val))
      .curve(d3.curveCatmullRom.alpha(0.5));

    series.forEach(s => {
      const vals = forecastData.map(d => ({ year: d.year, val: d[s.key], projected: d.projected }));

      // Historical solid
      const historical = vals.filter(d => !d.projected);
      const projected  = vals.filter(d => d.projected || d.year === 2023);

      const path = svg.append('path')
        .datum(historical)
        .attr('fill', 'none')
        .attr('stroke', s.color)
        .attr('stroke-width', 2.5)
        .attr('stroke-linecap', 'round')
        .attr('d', lineGen);

      const totalLen = path.node().getTotalLength();
      path.attr('stroke-dasharray', totalLen)
          .attr('stroke-dashoffset', totalLen)
          .transition().duration(1500).ease(d3.easeLinear)
          .attr('stroke-dashoffset', 0);

      svg.append('path')
        .datum(projected)
        .attr('fill', 'none')
        .attr('stroke', s.color)
        .attr('stroke-width', 2)
        .attr('stroke-dasharray', '6,4')
        .attr('opacity', 0.6)
        .attr('d', lineGen)
        .attr('stroke-dashoffset', 1000)
        .transition().delay(1400).duration(1200).ease(d3.easeLinear)
        .attr('stroke-dashoffset', 0);

      // End label
      const lastPt = vals[vals.length - 1];
      svg.append('text')
        .attr('x', x(2030) + 6)
        .attr('y', y(lastPt.val) + 4)
        .attr('fill', s.color)
        .attr('font-size', '11px')
        .attr('font-weight', '600')
        .text(s.label);

      // Hover dots
      svg.selectAll(`.dot-f-${s.key}`)
        .data(vals)
        .enter().append('circle')
        .attr('class', `dot-f-${s.key}`)
        .attr('cx', d => x(d.year))
        .attr('cy', d => y(d.val))
        .attr('r', 4)
        .attr('fill', s.color)
        .attr('stroke', 'var(--bg-void)')
        .attr('stroke-width', 2)
        .attr('opacity', 0)
        .on('mouseover', function(event, d) {
          d3.select(this).attr('opacity', 1).attr('r', 6);
          tooltip.style.opacity = '1';
          tooltip.innerHTML = `
            <div class="tooltip-city">${s.label}</div>
            <div class="tooltip-aqi">AQI ${d.val}</div>
            <div class="tooltip-cat">${d.year}${d.projected ? ' · Projected' : ' · Recorded'}</div>`;
        })
        .on('mousemove', function(event) {
          tooltip.style.left  = (event.clientX + 12) + 'px';
          tooltip.style.top   = (event.clientY - 40) + 'px';
        })
        .on('mouseout', function() {
          d3.select(this).attr('opacity', 0).attr('r', 4);
          tooltip.style.opacity = '0';
        })
        .transition().delay(200).duration(400)
        .attr('opacity', d => d.projected ? 0.4 : 0.9);
    });

    // Legend
    const legend = svg.append('g').attr('transform', `translate(0,-22)`);
    series.forEach((s, i) => {
      const lx = i * (width / 4);
      legend.append('line')
        .attr('x1', lx).attr('x2', lx + 20)
        .attr('y1', 6).attr('y2', 6)
        .attr('stroke', s.color).attr('stroke-width', 2.5);
      legend.append('text')
        .attr('x', lx + 26).attr('y', 10)
        .attr('fill', '#a09d96').attr('font-size', '11px')
        .text(s.label);
    });
  }

  draw();
  window.addEventListener('resize', draw);
})();
