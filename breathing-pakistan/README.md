# Breathing Pakistan 🌫️
### A Narrative Visualization of Air Pollution Across Cities

> *A Data Journalism Project — Undergraduate Data Visualization Course*

---

## Overview

**Breathing Pakistan** is a cinematic, scroll-driven data story exploring the air quality crisis affecting Pakistan's major cities. It combines author-driven narrative storytelling with reader-driven interactivity across 8 rich sections.

Inspired by The Pudding, NYTimes Visual Stories, and National Geographic interactive journalism.

---

## Features

| Section | Visualization | Technology |
|---------|--------------|------------|
| Hero | Animated smoke particle canvas + AQI counter | Vanilla Canvas API |
| Map | Interactive AQI circles with hover tooltips | Leaflet.js |
| Rankings | Animated bar chart race with year slider | D3.js v7 |
| Seasonal Trends | Multi-city line chart with filter pills | D3.js v7 |
| Pollution Causes | Packed bubble chart with detail panel | D3.js v7 |
| Health Impacts | Animated counter cards (glassmorphism) | GSAP + IntersectionObserver |
| Forecast | Dual-mode projection chart (2030) | D3.js v7 |
| Ending | Cinematic quote + call to action | CSS + GSAP |

---

## Technology Stack

- **D3.js v7** — All data visualizations
- **Leaflet.js** — Interactive Pakistan map
- **GSAP + ScrollTrigger** — Cinematic scroll animations
- **Scrollama.js** — Scroll-driven storytelling
- **Canvas API** — Hero particle smoke effect
- **Google Fonts** — Playfair Display + DM Sans + DM Mono

No React, no build tools, no backend required.

---

## Project Structure

```
breathing-pakistan/
│
├── index.html          — Main document (all 8 sections)
├── style.css           — Complete stylesheet (dark theme + responsive)
├── script.js           — Orchestration, health cards, scroll events
│
├── data/
│   ├── aqi.json        — City AQI values + rankings 2018–2023
│   ├── trends.json     — Monthly trends + pollution causes
│   └── forecast.json   — 2030 projections + health stats
│
├── sections/
│   ├── hero.js         — Particle canvas animation + counter
│   ├── map.js          — Leaflet map + sidebar
│   ├── trends.js       — Bar chart race + line chart
│   ├── causes.js       — Bubble chart + cause list
│   └── forecast.js     — Forecast line chart
│
└── assets/             — (images and icons folder)
```

---

## Running Locally

### Option 1: VS Code Live Server (Recommended)
1. Open the `breathing-pakistan/` folder in VS Code
2. Install the **Live Server** extension
3. Right-click `index.html` → **Open with Live Server**
4. Visit `http://127.0.0.1:5500`

### Option 2: Python HTTP Server
```bash
cd breathing-pakistan
python3 -m http.server 8080
# Open http://localhost:8080
```

### Option 3: Node.js
```bash
npx serve .
```

---

## Deploying to GitHub Pages

1. Push the project to a GitHub repository
2. Go to **Settings → Pages**
3. Set Source: **Deploy from a branch → main → / (root)**
4. Visit `https://yourusername.github.io/repository-name/`

> ⚠️ Make sure `index.html` is at the root of the repository (not in a subdirectory).

---

## Data Sources

All data is embedded as realistic sample datasets based on:
- Pakistan EPA Air Quality Reports (2018–2023)
- IQAir World Air Quality Reports
- WHO Global Air Quality Database
- Lahore PEPA Monitoring Network

The website works **fully offline** — no external API calls for data.

---

## Design System

| Element | Value |
|---------|-------|
| Background | `#080a0e` (void) |
| Surface | `#131820` |
| Accent | `#d4a853` (ochre) |
| Danger | `#c0392b` (deep red) |
| Display Font | Playfair Display (serif) |
| Body Font | DM Sans |
| Mono Font | DM Mono |

---

## Academic Context

**Course:** Undergraduate Data Visualization  
**Approach:** Narrative visualization combining author-driven storytelling (guided narrative) with reader-driven interaction (hover, filter, explore).  
**Storytelling Model:** Martini Glass structure — linear narrative opening into free exploration.

---

*"What kind of future are we breathing toward?"*
