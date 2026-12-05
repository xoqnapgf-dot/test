import * as THREE from 'three';

// Accurate simplified [lon, lat] polygons for major global landmasses & islands
const LAND_POLYGONS: [number, number][][] = [
  // Afro-Eurasia: Europe + Asia (including Shandong Peninsula, Korea, Kamchatka, India, Indochina, Arabia)
  [
    [-9.5, 36.0], [-9.0, 43.0], [-4.5, 48.5], [2.0, 51.0], [8.5, 54.5], [10.5, 57.5],
    [5.0, 60.0], [12.0, 65.0], [20.0, 70.0], [28.0, 71.0], [42.0, 68.5], [58.0, 70.0],
    [70.0, 73.0], [88.0, 75.5], [105.0, 77.5], [125.0, 73.5], [145.0, 71.0], [170.0, 69.5],
    [-170.0, 66.0], [-180.0, 65.0], [180.0, 65.0], [163.0, 59.5], [160.0, 52.0], [156.5, 51.0],
    [158.0, 56.0], [142.0, 59.0], [140.0, 53.0], [135.0, 45.0], [131.0, 42.5], [129.0, 35.2],
    [126.5, 34.5], [124.5, 39.8], [121.5, 39.0], [118.0, 38.5], [122.5, 37.2], [120.5, 36.0],
    [121.8, 31.2], [120.5, 27.5], [117.0, 23.5], [113.5, 22.0], [109.5, 21.0], [108.0, 16.0],
    [109.0, 12.0], [105.0, 8.8], [100.5, 13.5], [103.8, 1.3], [100.0, 5.5], [98.0, 16.0],
    [91.5, 22.0], [88.5, 21.8], [80.2, 13.0], [77.5, 8.1], [73.0, 19.0], [68.0, 23.5],
    [61.5, 25.2], [56.5, 26.8], [50.0, 27.0], [48.0, 29.8], [56.0, 22.5], [59.5, 22.0],
    [45.0, 12.6], [43.3, 12.8], [39.0, 21.5], [34.5, 28.0], [32.5, 31.2], [35.5, 33.5],
    [36.0, 36.8], [27.0, 37.0], [26.2, 40.5], [29.0, 41.2], [23.8, 38.0], [20.0, 39.5],
    [18.0, 42.5], [13.8, 45.5], [16.0, 41.8], [15.5, 38.2], [12.5, 41.8], [9.0, 44.3],
    [5.0, 43.3], [3.2, 42.5], [-0.5, 38.5], [-5.5, 36.0], [-9.5, 36.0]
  ],
  // Africa (distinct at Suez/Red Sea & Afar Triple Junction!)
  [
    [-5.8, 35.8], [10.5, 37.2], [11.5, 33.2], [20.0, 32.5], [25.0, 31.6], [32.3, 31.3],
    [34.0, 27.8], [38.5, 21.0], [41.0, 15.5], [43.2, 11.8], [51.3, 11.9], [49.0, 6.0],
    [41.5, -1.5], [40.5, -10.5], [35.0, -18.0], [35.5, -24.0], [31.0, -29.8], [25.5, -34.0],
    [18.4, -34.8], [17.8, -29.0], [14.5, -22.8], [12.0, -16.0], [12.5, -6.0], [9.4, 0.5],
    [9.5, 4.0], [3.4, 6.4], [-4.0, 5.2], [-8.0, 4.5], [-13.5, 9.5], [-17.5, 14.7],
    [-16.5, 21.0], [-13.2, 27.8], [-9.8, 31.5], [-5.8, 35.8]
  ],
  // Japanese Archipelago: Honshu + Hokkaido + Kyushu/Yakushima
  [
    [130.8, 33.9], [132.5, 34.4], [135.2, 34.7], [136.9, 35.1], [139.8, 35.6],
    [140.9, 38.3], [141.5, 41.4], [140.2, 41.2], [139.0, 37.9], [136.7, 37.3],
    [135.5, 35.6], [132.0, 34.8], [130.8, 33.9]
  ],
  [
    [140.0, 41.5], [143.3, 42.0], [145.6, 43.3], [145.2, 44.1], [141.9, 45.5],
    [141.3, 43.2], [140.0, 41.5]
  ],
  [
    [129.6, 33.2], [131.6, 33.5], [131.5, 31.4], [130.5, 30.2], [130.1, 31.5], [129.6, 33.2]
  ],
  // Taiwan & Hainan & Philippines & Borneo & Sumatra & Java & New Guinea
  [[120.1, 22.9], [121.0, 21.9], [121.9, 25.1], [121.0, 24.8], [120.1, 22.9]],
  [[108.6, 18.5], [110.5, 18.3], [111.0, 20.0], [109.2, 19.8], [108.6, 18.5]],
  [[120.0, 14.5], [122.5, 13.5], [126.2, 8.0], [125.0, 6.0], [122.0, 7.5], [120.3, 18.2], [120.0, 14.5]],
  [[109.0, 1.5], [117.5, 6.8], [119.0, 4.5], [116.5, -3.5], [111.5, -3.2], [109.0, 1.5]],
  [[95.3, 5.5], [99.5, 3.5], [104.5, -1.5], [105.8, -5.8], [102.0, -4.0], [95.3, 5.5]],
  [[105.5, -6.2], [114.4, -7.8], [114.2, -8.6], [106.0, -7.2], [105.5, -6.2]],
  [[131.0, -1.5], [136.0, -2.2], [142.0, -3.5], [150.5, -10.2], [147.0, -9.5], [141.0, -8.5], [134.0, -4.5], [131.0, -1.5]],
  // Sri Lanka & Madagascar & UK & Iceland
  [[79.8, 9.5], [81.8, 7.5], [80.6, 5.9], [79.8, 9.5]],
  [[49.2, -12.0], [50.4, -16.0], [47.0, -25.0], [43.5, -23.5], [44.2, -16.5], [49.2, -12.0]],
  [[-5.5, 50.1], [1.4, 51.2], [-1.5, 55.0], [-3.0, 58.6], [-5.8, 57.5], [-4.8, 54.0], [-5.5, 50.1]],
  [[-24.2, 65.5], [-13.6, 65.2], [-15.0, 63.4], [-22.5, 63.8], [-24.2, 65.5]],
  // Australia & New Zealand
  [
    [114.0, -22.0], [122.0, -18.0], [131.0, -12.0], [136.5, -12.3], [136.0, -15.5],
    [141.2, -16.5], [142.5, -10.8], [146.0, -18.0], [153.5, -27.5], [151.0, -34.0],
    [147.0, -38.8], [139.0, -35.8], [135.5, -34.8], [129.0, -31.8], [122.0, -34.0],
    [115.0, -34.3], [113.5, -26.0], [114.0, -22.0]
  ],
  [[172.8, -34.5], [178.5, -37.8], [175.0, -41.5], [166.5, -46.2], [170.5, -43.0], [172.8, -34.5]],
  // North America
  [
    [-166.0, 65.0], [-162.0, 70.5], [-140.0, 69.8], [-125.0, 70.2], [-105.0, 68.5],
    [-85.0, 68.0], [-80.0, 63.0], [-93.0, 59.0], [-82.0, 52.0], [-78.0, 58.5],
    [-65.0, 60.0], [-56.0, 52.0], [-61.0, 46.0], [-70.0, 43.5], [-74.0, 40.5],
    [-75.5, 35.5], [-81.0, 31.0], [-80.2, 25.2], [-82.5, 27.8], [-88.0, 30.2],
    [-97.0, 27.5], [-96.0, 19.2], [-90.0, 21.2], [-87.0, 21.2], [-83.5, 15.0],
    [-83.0, 10.0], [-78.0, 8.2], [-80.5, 7.5], [-85.5, 10.5], [-92.5, 14.8],
    [-105.0, 19.5], [-109.5, 24.5], [-114.5, 31.5], [-110.0, 23.0], [-115.0, 28.0],
    [-117.5, 33.0], [-122.5, 37.8], [-124.5, 46.0], [-128.0, 52.0], [-136.0, 58.5],
    [-148.0, 60.8], [-156.0, 57.5], [-164.0, 54.5], [-161.0, 59.0], [-166.0, 61.5],
    [-166.0, 65.0]
  ],
  // Greenland & Baffin
  [
    [-44.0, 59.8], [-22.0, 70.5], [-18.0, 77.0], [-30.0, 83.2], [-55.0, 82.0],
    [-72.0, 78.0], [-58.0, 74.5], [-52.0, 66.0], [-44.0, 59.8]
  ],
  [[-80.0, 73.5], [-65.0, 66.0], [-72.0, 63.5], [-85.0, 71.0], [-80.0, 73.5]],
  // South America
  [
    [-78.0, 8.5], [-72.0, 11.8], [-62.0, 10.5], [-50.0, 1.5], [-42.0, -2.8],
    [-35.0, -6.5], [-38.5, -13.0], [-40.0, -21.5], [-48.5, -27.5], [-53.5, -33.8],
    [-58.0, -38.2], [-65.0, -42.0], [-67.5, -48.0], [-68.5, -54.8], [-74.0, -52.5],
    [-75.5, -45.5], [-73.0, -37.0], [-71.5, -30.0], [-70.2, -18.5], [-76.5, -14.0],
    [-81.2, -4.8], [-79.8, 1.0], [-78.0, 8.5]
  ],
  // Antarctica
  [
    [-180.0, -90.0], [-180.0, -76.0], [-150.0, -75.0], [-120.0, -73.5], [-90.0, -72.0],
    [-62.0, -64.0], [-58.0, -72.0], [-35.0, -77.5], [-10.0, -71.5], [20.0, -70.0],
    [55.0, -66.5], [85.0, -67.0], [115.0, -66.5], [145.0, -67.5], [170.0, -72.0],
    [175.0, -77.5], [180.0, -76.0], [180.0, -90.0], [-180.0, -90.0]
  ]
];

// Major mountain/ridge chains [lon, lat, radiusDeg, intensity]
const TECTONIC_HIGHLANDS: [number, number, number, number][] = [
  [117.1, 36.26, 6.0, 0.95],  // Mount Tai & North China Craton
  [88.0, 31.5, 13.0, 1.0],    // Tibetan Plateau & Himalayas
  [135.0, 34.0, 5.5, 0.8],    // Japanese Island Arc
  [40.7, 13.6, 8.5, 0.9],     // Afar Triple Junction / East African Rift
  [-67.5, -20.1, 10.0, 0.95], // Central Andes / Altiplano (Uyuni & Potosi)
  [-71.0, -33.0, 9.0, 0.85],  // Southern Andes
  [-110.5, 42.0, 11.0, 0.78], // Rocky Mountains / Yellowstone
  [160.4, -3.0, 9.5, 0.72],   // Ontong Java Submarine Basalt Plateau (East Pole anvil!)
  [0.0, -90.0, 18.0, 0.9]     // Antarctic Dome
];

// Major abyssal trenches [lon, lat] polylines
const ABYSSAL_TRENCHES: [number, number][][] = [
  // Mariana Trench crescent
  [[146.5, 21.0], [147.8, 17.0], [145.5, 13.0], [142.2, 11.33], [139.0, 11.0]],
  // Mid-Atlantic Ridge & Romanche Trench (West Pole!)
  [[-26.0, 45.0], [-30.0, 25.0], [-22.0, 5.0], [-14.93, 0.0], [-13.0, -10.0], [-14.0, -30.0]],
  // Lomonosov Ridge (North Pole!)
  [[140.0, 78.0], [150.0, 85.0], [0.0, 90.0], [-65.0, 84.0]]
];

let cachedEarthDataTexture: THREE.CanvasTexture | null = null;

export function getProceduralEarthTexture(): THREE.CanvasTexture {
  if (cachedEarthDataTexture) return cachedEarthDataTexture;

  const W = 2048;
  const H = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const lonToX = (lon: number) => ((lon + 180) / 360) * W;
  const latToY = (lat: number) => ((90 - lat) / 180) * H;

  // Clear pure black (R=0 ocean, G=0 flat, B=0 no trench/grid)
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, W, H);

  // 1. Draw Landmasses into Red channel using additive screen/lighter compositing
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgb(235, 0, 0)';
  ctx.strokeStyle = 'rgb(255, 0, 0)';
  ctx.lineWidth = 1.6;

  for (const poly of LAND_POLYGONS) {
    ctx.beginPath();
    poly.forEach(([lon, lat], idx) => {
      const x = lonToX(lon);
      const y = latToY(lat);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Soft coastline glow in Red channel
  ctx.strokeStyle = 'rgba(120, 0, 0, 0.45)';
  ctx.lineWidth = 5.0;
  for (const poly of LAND_POLYGONS) {
    ctx.beginPath();
    poly.forEach(([lon, lat], idx) => {
      const x = lonToX(lon);
      const y = latToY(lat);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.stroke();
  }

  // 2. Draw Tectonic Highlands & Plateaus into Green channel
  for (const [lon, lat, rDeg, intensity] of TECTONIC_HIGHLANDS) {
    const cx = lonToX(lon);
    const cy = latToY(lat);
    const rPx = (rDeg / 180) * H;
    const grad = ctx.createRadialGradient(cx, cy, rPx * 0.08, cx, cy, rPx);
    const gVal = Math.round(intensity * 255);
    grad.addColorStop(0, `rgba(0, ${gVal}, 0, 0.95)`);
    grad.addColorStop(0.5, `rgba(0, ${Math.round(gVal * 0.5)}, 0, 0.55)`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Draw Abyssal Trenches & Celestial Compass Graticule into Blue channel
  ctx.strokeStyle = 'rgba(0, 0, 85, 0.65)';
  ctx.lineWidth = 1.2;
  // Meridians every 30°
  for (let lon = -180; lon <= 180; lon += 30) {
    const x = lonToX(lon);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  // Parallels every 30° + Equator highlighted
  for (let lat = -60; lat <= 60; lat += 30) {
    const y = latToY(lat);
    ctx.strokeStyle = lat === 0 ? 'rgba(0, 0, 175, 0.9)' : 'rgba(0, 0, 85, 0.65)';
    ctx.lineWidth = lat === 0 ? 2.2 : 1.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Deep trenches in bright Blue channel
  ctx.strokeStyle = 'rgba(0, 0, 255, 0.95)';
  ctx.lineWidth = 4.0;
  ctx.lineCap = 'round';
  for (const trench of ABYSSAL_TRENCHES) {
    ctx.beginPath();
    trench.forEach(([lon, lat], idx) => {
      const x = lonToX(lon);
      const y = latToY(lat);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  cachedEarthDataTexture = tex;
  return tex;
}
