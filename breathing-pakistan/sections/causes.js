/* ============================================================
   CAUSES SECTION — Animated Bubble Chart + Detail List (D3)
   ============================================================ */

(function initCauses() {
  const causes = [
    { name:"Vehicle\nEmissions", value:34, color:"#e74c3c", icon:"🚗",
      description:"Over 25 million registered vehicles emit toxic PM2.5, NOx, and hydrocarbons daily in Pakistani cities." },
    { name:"Industrial\nPollution",  value:28, color:"#c0392b", icon:"🏭",
      description:"Brick kilns, textile factories, and steel mills release sulfur dioxide and particulate matter without adequate filtration." },
    { name:"Crop\nBurning",     value:19, color:"#e67e22", icon:"🌾",
      description:"Post-harvest stubble burning in Punjab contributes catastrophically to seasonal smog events in October–November." },
    { name:"Construction\nDust",value:10, color:"#f39c12", icon:"🏗️",
      description:"Rapid urban expansion creates vast dust clouds from unpaved roads, demolition, and construction sites." },
    { name:"Domestic\nBurning", value:6,  color:"#a8dadc", icon:"🔥",
      description:"Burning of wood, coal, and solid waste for cooking and heating in low-income areas adds to indoor and outdoor pollution." },
    { name:"Natural\nDust",     value:3,  color:"#b7b7a4", icon:"💨",
      description:"Desert dust storms from the Thar Desert and regional transport from Afghanistan and Iran." }
  ];

  /* ── Bubble chart ── */
  const container = document.getElementById('bubble-chart-container');
  if (!container) return;

  function drawBubbles() {
    d3.select('#bubble-svg').remove();
    const W = container.clientWidth || 500;
    const H = W * 0.85;

    const svg = d3.select('#bubble-chart-container')
      .append('svg')
      .attr('id', 'bubble-svg')
      .attr('width', W)
      .attr('height', H);

    const pack = d3.pack()
      .size([W, H])
      .padding(12);

    const root = d3.hierarchy({ children: causes })
      .sum(d => d.value);

    const nodes = pack(root).leaves();
    const tooltip = document.getElementById('d3-tooltip');

    const g = svg.selectAll('g.bubble')
      .data(nodes)
      .enter().append('g')
      .attr('class', 'bubble')
      .attr('transform', d => `translate(${d.x},${d.y})`);

    // Glow filter
    const defs = svg.append('defs');
    causes.forEach((c, i) => {
      const filter = defs.append('filter').attr('id', `glow-${i}`);
      filter.append('feGaussianBlur').attr('stdDeviation','4').attr('result','coloredBlur');
      const merge = filter.append('feMerge');
      merge.append('feMergeNode').attr('in','coloredBlur');
      merge.append('feMergeNode').attr('in','SourceGraphic');
    });

    // Circle shadow
    g.append('circle')
      .attr('r', d => d.r + 4)
      .attr('fill', d => d.data.color)
      .attr('opacity', 0.15);

    // Main circle
    g.append('circle')
      .attr('r', 0)
      .attr('fill', d => d.data.color)
      .attr('opacity', 0.8)
      .attr('cursor', 'pointer')
      .attr('filter', (d, i) => `url(#glow-${i})`)
      .on('mouseover', function(event, d) {
        d3.select(this).attr('opacity', 1).attr('r', d.r + 4);
        tooltip.style.opacity = '1';
        tooltip.innerHTML = `
          <div class="tooltip-city">${d.data.name.replace('\n', ' ')}</div>
          <div class="tooltip-aqi">${d.data.value}% of total</div>
          <div class="tooltip-cat">${d.data.description}</div>`;
        highlightCause(d.data.name.replace('\n', ' '));
      })
      .on('mousemove', function(event) {
        tooltip.style.left  = (event.clientX + 12) + 'px';
        tooltip.style.top   = (event.clientY - 40) + 'px';
      })
      .on('mouseout', function(event, d) {
        d3.select(this).attr('opacity', 0.8).attr('r', d.r);
        tooltip.style.opacity = '0';
        clearHighlight();
      })
      .transition().duration(800).ease(d3.easeElasticOut.amplitude(1).period(0.5))
      .delay((d, i) => i * 120)
      .attr('r', d => d.r);

    // Icon
    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', d => d.r > 50 ? '-0.5em' : '0.3em')
      .attr('font-size', d => Math.max(d.r * 0.5, 14) + 'px')
      .attr('opacity', 0)
      .text(d => d.data.icon)
      .transition().delay((d, i) => i * 120 + 400).duration(400)
      .attr('opacity', 1);

    // Percentage label
    g.filter(d => d.r > 38)
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', d => d.r > 50 ? '1.4em' : '1.8em')
      .attr('fill', 'white')
      .attr('font-size', d => Math.min(d.r * 0.28, 14) + 'px')
      .attr('font-weight', '700')
      .attr('font-family', "'DM Mono', monospace")
      .attr('opacity', 0)
      .text(d => d.data.value + '%')
      .transition().delay((d, i) => i * 120 + 500).duration(400)
      .attr('opacity', 0.9);
  }

  drawBubbles();
  window.addEventListener('resize', drawBubbles);

  /* ── Cause list ── */
  const listEl = document.getElementById('cause-list');
  if (listEl) {
    const causes2 = [
      { name:"Vehicle Emissions", pct:34, color:"#e74c3c", icon:"🚗",
        desc:"Over 25 million registered vehicles emit toxic PM2.5, NOx, and hydrocarbons daily in Pakistani cities." },
      { name:"Industrial Pollution", pct:28, color:"#c0392b", icon:"🏭",
        desc:"Brick kilns, textile factories, and steel mills release sulfur dioxide without adequate filtration." },
      { name:"Crop Burning", pct:19, color:"#e67e22", icon:"🌾",
        desc:"Post-harvest stubble burning in Punjab ignites catastrophic smog events in October–November." },
      { name:"Construction Dust", pct:10, color:"#f39c12", icon:"🏗️",
        desc:"Rapid urban expansion creates vast dust from unpaved roads, demolition, and construction." },
      { name:"Domestic Burning", pct:6, color:"#a8dadc", icon:"🔥",
        desc:"Wood, coal, and waste burning for cooking and heating in low-income areas." },
      { name:"Natural Dust", pct:3, color:"#b7b7a4", icon:"💨",
        desc:"Desert dust storms from the Thar Desert and regional transport from neighbouring countries." }
    ];

    listEl.innerHTML = causes2.map((c, i) => `
      <div class="cause-item" id="cause-${i}" data-name="${c.name}">
        <div class="cause-icon">${c.icon}</div>
        <div class="cause-info">
          <div class="cause-name">${c.name}</div>
          <div class="cause-pct">${c.pct}% of pollution</div>
          <div class="cause-bar-track">
            <div class="cause-bar-fill" style="background:${c.color}" data-width="${c.pct}"></div>
          </div>
          <div class="cause-desc">${c.desc}</div>
        </div>
      </div>
    `).join('');
  }

  function highlightCause(name) {
    document.querySelectorAll('.cause-item').forEach(el => {
      el.classList.toggle('highlighted', el.dataset.name === name);
    });
  }

  function clearHighlight() {
    document.querySelectorAll('.cause-item').forEach(el => el.classList.remove('highlighted'));
  }

  /* Animate bars when section scrolls into view */
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        document.querySelectorAll('.cause-bar-fill').forEach(bar => {
          const w = bar.dataset.width;
          setTimeout(() => { bar.style.width = w + '%'; }, 300);
        });
        observer.disconnect();
      }
    });
  }, { threshold: 0.3 });

  const causesSection = document.getElementById('causes-section');
  if (causesSection) observer.observe(causesSection);
})();
