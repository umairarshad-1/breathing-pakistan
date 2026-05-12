/* ============================================================
   TRENDS SECTION — Bar Chart Race (D3)
   ============================================================ */

(function initBarChartRace() {
  /* ── Dataset ── */
  const data = {
    2018: [{city:"Lahore",aqi:254},{city:"Multan",aqi:209},{city:"Faisalabad",aqi:198},{city:"Gujranwala",aqi:187},{city:"Peshawar",aqi:167},{city:"Rawalpindi",aqi:143},{city:"Karachi",aqi:134},{city:"Islamabad",aqi:98}],
    2019: [{city:"Lahore",aqi:267},{city:"Multan",aqi:223},{city:"Faisalabad",aqi:210},{city:"Gujranwala",aqi:195},{city:"Peshawar",aqi:178},{city:"Rawalpindi",aqi:149},{city:"Karachi",aqi:141},{city:"Islamabad",aqi:105}],
    2020: [{city:"Lahore",aqi:241},{city:"Multan",aqi:218},{city:"Faisalabad",aqi:203},{city:"Gujranwala",aqi:189},{city:"Peshawar",aqi:171},{city:"Rawalpindi",aqi:139},{city:"Karachi",aqi:128},{city:"Islamabad",aqi:97}],
    2021: [{city:"Lahore",aqi:271},{city:"Multan",aqi:234},{city:"Faisalabad",aqi:217},{city:"Gujranwala",aqi:204},{city:"Peshawar",aqi:185},{city:"Rawalpindi",aqi:156},{city:"Karachi",aqi:147},{city:"Islamabad",aqi:112}],
    2022: [{city:"Lahore",aqi:279},{city:"Multan",aqi:238},{city:"Faisalabad",aqi:224},{city:"Gujranwala",aqi:212},{city:"Peshawar",aqi:191},{city:"Rawalpindi",aqi:162},{city:"Karachi",aqi:151},{city:"Islamabad",aqi:115}],
    2023: [{city:"Lahore",aqi:284},{city:"Multan",aqi:243},{city:"Faisalabad",aqi:231},{city:"Gujranwala",aqi:219},{city:"Peshawar",aqi:198},{city:"Rawalpindi",aqi:167},{city:"Karachi",aqi:156},{city:"Islamabad",aqi:118}]
  };

  const cityColors = {
    Lahore:"#c0392b", Multan:"#e67e22", Faisalabad:"#d4a853",
    Gujranwala:"#8e44ad", Peshawar:"#2980b9", Rawalpindi:"#27ae60",
    Karachi:"#16a085", Islamabad:"#2c3e50"
  };

  const container = document.getElementById('bar-chart-container');
  if (!container) return;

  const margin = { top: 10, right: 100, bottom: 30, left: 110 };
  const height = 380;

  function getWidth() {
    return container.clientWidth || 800;
  }

  function drawChart(year, animate) {
    const W = getWidth();
    const width = W - margin.left - margin.right;
    const sorted = [...data[year]].sort((a, b) => a.aqi - b.aqi);

    d3.select('#bar-chart-svg').remove();

    const svg = d3.select('#bar-chart-container')
      .append('svg')
      .attr('id', 'bar-chart-svg')
      .attr('width', W)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear().domain([0, 340]).range([0, width]);
    const y = d3.scaleBand().domain(sorted.map(d => d.city)).range([height, 0]).padding(0.25);

    // Grid lines
    svg.append('g').attr('class', 'grid')
      .selectAll('line')
      .data(x.ticks(6))
      .enter().append('line')
      .attr('x1', d => x(d)).attr('x2', d => x(d))
      .attr('y1', 0).attr('y2', height)
      .attr('stroke', 'rgba(255,255,255,0.05)')
      .attr('stroke-dasharray', '3,3');

    // X axis
    svg.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(x).ticks(6).tickSize(0))
      .call(g => g.select('.domain').remove())
      .call(g => g.selectAll('text').attr('fill', '#5a5650').attr('font-size', '11px'));

    // Y axis
    svg.append('g')
      .call(d3.axisLeft(y).tickSize(0))
      .call(g => g.select('.domain').remove())
      .call(g => g.selectAll('text').attr('fill', '#a09d96').attr('font-size', '12px').attr('font-weight', '500'));

    const tooltip = document.getElementById('d3-tooltip');

    // Bars
    const bars = svg.selectAll('.bar')
      .data(sorted)
      .enter().append('rect')
      .attr('class', 'bar')
      .attr('x', 0)
      .attr('y', d => y(d.city))
      .attr('height', y.bandwidth())
      .attr('rx', 4)
      .attr('fill', d => cityColors[d.city] || '#e67e22')
      .attr('opacity', 0.85)
      .attr('width', 0)
      .on('mouseover', function(event, d) {
        d3.select(this).attr('opacity', 1);
        tooltip.style.opacity = '1';
        tooltip.innerHTML = `<div class="tooltip-city">${d.city}</div>
          <div class="tooltip-aqi">AQI ${d.aqi}</div>
          <div class="tooltip-cat">${year} · Annual average</div>`;
      })
      .on('mousemove', function(event) {
        tooltip.style.left  = (event.clientX + 12) + 'px';
        tooltip.style.top   = (event.clientY - 40) + 'px';
      })
      .on('mouseout', function() {
        d3.select(this).attr('opacity', 0.85);
        tooltip.style.opacity = '0';
      });

    bars.transition().duration(animate ? 700 : 0).ease(d3.easeCubicOut)
      .attr('width', d => x(d.aqi));

    // Value labels
    svg.selectAll('.val-label')
      .data(sorted)
      .enter().append('text')
      .attr('class', 'val-label')
      .attr('y', d => y(d.city) + y.bandwidth() / 2 + 4)
      .attr('x', 0)
      .attr('fill', '#e8e6e1')
      .attr('font-size', '11px')
      .attr('font-family', "'DM Mono', monospace")
      .transition().duration(animate ? 700 : 0).ease(d3.easeCubicOut)
      .attr('x', d => x(d.aqi) + 8)
      .text(d => d.aqi);
  }

  let currentYear = 2018;
  let playing = false;
  let playInterval = null;

  const slider = document.getElementById('year-slider');
  const yearDisplay = document.getElementById('year-display');
  const playBtn = document.getElementById('play-btn');

  drawChart(2018, false);

  slider.addEventListener('input', function() {
    currentYear = +this.value;
    yearDisplay.textContent = currentYear;
    drawChart(currentYear, true);
  });

  function startPlay() {
    playing = true;
    playBtn.textContent = '⏸ Pause';
    playInterval = setInterval(() => {
      if (currentYear >= 2023) {
        stopPlay();
        return;
      }
      currentYear++;
      slider.value = currentYear;
      yearDisplay.textContent = currentYear;
      drawChart(currentYear, true);
    }, 900);
  }

  function stopPlay() {
    playing = false;
    playBtn.textContent = '▶ Play';
    clearInterval(playInterval);
  }

  playBtn.addEventListener('click', () => {
    if (playing) {
      stopPlay();
    } else {
      if (currentYear >= 2023) {
        currentYear = 2018;
        slider.value = 2018;
        yearDisplay.textContent = 2018;
        drawChart(2018, false);
      }
      startPlay();
    }
  });

  window.addEventListener('resize', () => drawChart(currentYear, false));
})();


/* ============================================================
   LINE CHART — Monthly seasonal trends (D3)
   ============================================================ */

(function initLineChart() {
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const allData = {
    Lahore:     [312,289,241,198,167,143,128,134,178,234,298,321],
    Karachi:    [167,152,134,118,104,97,89,93,108,138,159,172],
    Islamabad:  [134,121,108,89,74,62,54,58,79,107,128,141],
    Peshawar:   [218,201,178,154,138,119,107,112,147,187,208,224],
    Faisalabad: [267,248,214,187,161,138,122,129,167,218,254,273],
    Multan:     [278,261,228,196,172,147,131,138,178,229,267,289]
  };

  const cityColors = {
    Lahore:"#c0392b", Karachi:"#16a085", Islamabad:"#27ae60",
    Peshawar:"#2980b9", Faisalabad:"#d4a853", Multan:"#e67e22"
  };

  let activeCities = new Set(Object.keys(allData));

  /* Build pills */
  const pillsContainer = document.getElementById('city-pills');
  if (pillsContainer) {
    Object.keys(allData).forEach(city => {
      const btn = document.createElement('button');
      btn.className = 'city-pill active';
      btn.textContent = city;
      btn.style.setProperty('--c', cityColors[city]);
      btn.addEventListener('click', () => {
        if (activeCities.has(city)) {
          if (activeCities.size <= 1) return;
          activeCities.delete(city);
          btn.classList.remove('active');
        } else {
          activeCities.add(city);
          btn.classList.add('active');
        }
        drawLineChart();
      });
      pillsContainer.appendChild(btn);
    });
  }

  const container = document.getElementById('line-chart-container');
  if (!container) return;

  const margin = { top: 20, right: 30, bottom: 40, left: 55 };
  const chartH = 380;

  function drawLineChart() {
    d3.select('#line-chart-svg').remove();
    const W = container.clientWidth || 800;
    const width  = W - margin.left - margin.right;
    const height = chartH - margin.top - margin.bottom;

    const svg = d3.select('#line-chart-container')
      .append('svg')
      .attr('id', 'line-chart-svg')
      .attr('width', W)
      .attr('height', chartH)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scalePoint().domain(months).range([0, width]);
    const y = d3.scaleLinear().domain([0, 350]).range([height, 0]);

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
      .attr('opacity', 0.6);

    svg.append('text')
      .attr('x', width - 4).attr('y', y(50) - 6)
      .attr('fill', '#27ae60').attr('font-size', '9px')
      .attr('text-anchor', 'end').attr('opacity', 0.8)
      .text('WHO Annual Guideline (50 AQI)');

    // Smog season shading (Oct–Jan region)
    const octX = x('Oct');
    const decX = x('Dec');
    if (octX !== undefined && decX !== undefined) {
      svg.append('rect')
        .attr('x', octX)
        .attr('width', decX - octX + (x.step ? x.step() * 0.5 : 30))
        .attr('y', 0).attr('height', height)
        .attr('fill', 'rgba(192,57,43,0.06)');
      svg.append('text')
        .attr('x', octX + 4).attr('y', 14)
        .attr('fill', '#c0392b').attr('font-size', '9px')
        .attr('opacity', 0.7).text('⚠ Smog Season');
    }

    // Axes
    svg.append('g').attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(x).tickSize(0))
      .call(g => g.select('.domain').attr('stroke','rgba(255,255,255,0.1)'))
      .call(g => g.selectAll('text').attr('fill','#5a5650').attr('font-size','11px'));

    svg.append('g')
      .call(d3.axisLeft(y).ticks(7).tickSize(-width))
      .call(g => g.select('.domain').remove())
      .call(g => g.selectAll('.tick line').attr('stroke','rgba(255,255,255,0.04)'))
      .call(g => g.selectAll('text').attr('fill','#5a5650').attr('font-size','11px'));

    const line = d3.line()
      .x((d, i) => x(months[i]))
      .y(d => y(d))
      .curve(d3.curveCatmullRom.alpha(0.5));

    const tooltip = document.getElementById('d3-tooltip');

    activeCities.forEach(city => {
      const vals = allData[city];
      const color = cityColors[city];

      // Area fill
      const area = d3.area()
        .x((d, i) => x(months[i]))
        .y0(height)
        .y1(d => y(d))
        .curve(d3.curveCatmullRom.alpha(0.5));

      svg.append('path')
        .datum(vals)
        .attr('fill', color)
        .attr('opacity', 0.06)
        .attr('d', area);

      // Line path
      const path = svg.append('path')
        .datum(vals)
        .attr('fill', 'none')
        .attr('stroke', color)
        .attr('stroke-width', 2.5)
        .attr('stroke-linecap', 'round')
        .attr('d', line);

      // Animate line draw
      const totalLen = path.node().getTotalLength();
      path.attr('stroke-dasharray', totalLen)
          .attr('stroke-dashoffset', totalLen)
          .transition().duration(1200).ease(d3.easeLinear)
          .attr('stroke-dashoffset', 0);

      // Dots
      svg.selectAll(`.dot-${city}`)
        .data(vals)
        .enter().append('circle')
        .attr('class', `dot-${city}`)
        .attr('cx', (d, i) => x(months[i]))
        .attr('cy', d => y(d))
        .attr('r', 4)
        .attr('fill', color)
        .attr('stroke', 'var(--bg-void)')
        .attr('stroke-width', 2)
        .on('mouseover', function(event, d) {
          d3.select(this).attr('r', 7);
          tooltip.style.opacity = '1';
          const mIdx = vals.indexOf(d);
          tooltip.innerHTML = `<div class="tooltip-city">${city}</div>
            <div class="tooltip-aqi">AQI ${d}</div>
            <div class="tooltip-cat">${months[mIdx]} · Monthly avg</div>`;
        })
        .on('mousemove', function(event) {
          tooltip.style.left  = (event.clientX + 12) + 'px';
          tooltip.style.top   = (event.clientY - 40) + 'px';
        })
        .on('mouseout', function() {
          d3.select(this).attr('r', 4);
          tooltip.style.opacity = '0';
        });

      // City label at end of line
      svg.append('text')
        .attr('x', x('Dec') + 10)
        .attr('y', y(vals[11]) + 4)
        .attr('fill', color)
        .attr('font-size', '11px')
        .attr('font-weight', '600')
        .text(city.length > 7 ? city.slice(0, 6) + '…' : city);
    });
  }

  drawLineChart();
  window.addEventListener('resize', drawLineChart);
})();
