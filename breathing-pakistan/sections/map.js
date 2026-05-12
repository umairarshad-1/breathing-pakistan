/* ============================================================
   MAP SECTION — Leaflet.js interactive Pakistan map
   ============================================================ */

(function initMap() {
  /* ── AQI colour helper ── */
  function aqiColor(aqi) {
    if (aqi <= 50)  return '#00e400';
    if (aqi <= 100) return '#ffff00';
    if (aqi <= 150) return '#ff7e00';
    if (aqi <= 200) return '#ff0000';
    if (aqi <= 300) return '#8b0000';
    return '#4b0082';
  }

  function aqiCategory(aqi) {
    if (aqi <= 50)  return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
    if (aqi <= 200) return 'Unhealthy';
    if (aqi <= 300) return 'Very Unhealthy';
    return 'Hazardous';
  }

  /* ── Dataset (mirrors aqi.json) ── */
  const cities = [
    { name:"Lahore",       lat:31.5497, lng:74.3436, aqi:284, pm25:187.3, pop:"13.1M" },
    { name:"Karachi",      lat:24.8607, lng:67.0011, aqi:156, pm25:67.4,  pop:"16.1M" },
    { name:"Islamabad",    lat:33.6844, lng:73.0479, aqi:118, pm25:43.1,  pop:"1.0M"  },
    { name:"Peshawar",     lat:34.0151, lng:71.5249, aqi:198, pm25:108.6, pop:"2.0M"  },
    { name:"Faisalabad",   lat:31.4504, lng:73.1350, aqi:231, pm25:142.7, pop:"3.6M"  },
    { name:"Rawalpindi",   lat:33.5651, lng:73.0169, aqi:167, pm25:78.2,  pop:"2.1M"  },
    { name:"Multan",       lat:30.1575, lng:71.5249, aqi:243, pm25:158.9, pop:"1.9M"  },
    { name:"Quetta",       lat:30.1798, lng:66.9750, aqi:89,  pm25:28.4,  pop:"1.0M"  },
    { name:"Gujranwala",   lat:32.1877, lng:74.1945, aqi:219, pm25:131.4, pop:"2.0M"  },
    { name:"Sialkot",      lat:32.4945, lng:74.5229, aqi:204, pm25:112.8, pop:"0.7M"  }
  ];

  /* ── Map initialisation ── */
  const map = L.map('pakistan-map', {
    center: [30.3753, 69.3451],
    zoom: 6,
    zoomControl: true,
    scrollWheelZoom: false
  });

  /* Dark base tile layer */
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '© OpenStreetMap © CARTO',
    subdomains: 'abcd',
    maxZoom: 19
  }).addTo(map);

  /* ── Sidebar rendering ── */
  const sidebar = document.getElementById('city-sidebar');
  if (sidebar) {
    const sorted = [...cities].sort((a, b) => b.aqi - a.aqi);
    sidebar.innerHTML = sorted.map((c, i) => `
      <div class="city-stat-card" id="card-${c.name}" data-city="${c.name}">
        <div>
          <div class="city-name">${c.name}</div>
          <div style="font-size:0.72rem;color:var(--text-muted);margin-top:3px;">${aqiCategory(c.aqi)}</div>
        </div>
        <div class="city-aqi-val" style="color:${aqiColor(c.aqi)};">${c.aqi}</div>
      </div>
    `).join('');

    sidebar.querySelectorAll('.city-stat-card').forEach(card => {
      card.addEventListener('click', () => {
        const cityName = card.dataset.city;
        const city = cities.find(c => c.name === cityName);
        if (city) {
          map.flyTo([city.lat, city.lng], 9, { duration: 1.2 });
        }
      });
    });
  }

  /* ── Circles + popups ── */
  const tooltip = document.getElementById('d3-tooltip');

  cities.forEach(city => {
    const color   = aqiColor(city.aqi);
    const radius  = Math.sqrt(city.aqi) * 900;

    const circle = L.circle([city.lat, city.lng], {
      radius,
      color,
      fillColor: color,
      fillOpacity: 0.35,
      weight: 2,
      opacity: 0.7
    }).addTo(map);

    const popupHtml = `
      <div style="font-family:'DM Sans',sans-serif;">
        <div style="font-weight:700;font-size:1.1rem;margin-bottom:6px;">${city.name}</div>
        <div style="color:${color};font-size:1.8rem;font-weight:900;line-height:1;margin-bottom:8px;">${city.aqi} <span style="font-size:0.8rem;color:var(--text-muted);">AQI</span></div>
        <div style="font-size:0.8rem;color:#a09d96;margin-bottom:4px;">PM2.5: ${city.pm25} µg/m³</div>
        <div style="font-size:0.8rem;color:#a09d96;margin-bottom:4px;">Population: ${city.pop}</div>
        <div style="font-size:0.75rem;padding:4px 10px;background:${color}22;border-radius:4px;display:inline-block;margin-top:4px;color:${color};">${aqiCategory(city.aqi)}</div>
      </div>
    `;

    circle.bindPopup(popupHtml, { maxWidth: 240 });

    circle.on('mouseover', function () {
      this.setStyle({ fillOpacity: 0.6, weight: 3 });
      const card = document.getElementById('card-' + city.name);
      if (card) {
        document.querySelectorAll('.city-stat-card').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
      }
    });

    circle.on('mouseout', function () {
      this.setStyle({ fillOpacity: 0.35, weight: 2 });
    });

    circle.on('click', function () {
      this.openPopup();
    });
  });

  /* ── Pulsing marker for most polluted ── */
  const worst = cities.reduce((a, b) => a.aqi > b.aqi ? a : b);
  const pulseIcon = L.divIcon({
    html: `<div style="
      width:20px;height:20px;
      background:rgba(192,57,43,0.9);
      border-radius:50%;
      border:2px solid #fff;
      box-shadow:0 0 0 0 rgba(192,57,43,0.6);
      animation:pulseMarker 2s infinite;
    "></div>
    <style>@keyframes pulseMarker{
      0%{box-shadow:0 0 0 0 rgba(192,57,43,0.6);}
      70%{box-shadow:0 0 0 20px rgba(192,57,43,0);}
      100%{box-shadow:0 0 0 0 rgba(192,57,43,0);}
    }</style>`,
    className: '',
    iconSize: [20, 20],
    iconAnchor: [10, 10]
  });

  L.marker([worst.lat, worst.lng], { icon: pulseIcon })
    .addTo(map)
    .bindTooltip(`⚠ ${worst.name} — Most Polluted`, {
      permanent: false,
      direction: 'top',
      className: 'leaflet-tooltip-dark'
    });

})();
