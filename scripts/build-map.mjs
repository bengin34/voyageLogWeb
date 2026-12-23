// Regenerates src/map-data.json (the home page map) from Natural Earth, public domain.
//   node scripts/build-map.mjs ne_50m_admin_0_countries.geojson
// Source: https://github.com/nvkelso/natural-earth-vector/tree/master/geojson
// Same source and country codes as the app's own visited-countries map.
import { readFileSync, writeFileSync } from 'node:fs';
import { project } from '../src/geo.js';

// Map units; the world is 2000 wide. The page flies close to Europe only, so the rest is coarser.
const EUROPE = [project([-26, 67]), project([32, 34])];
const inEurope = (ring) => ring.some(([x, y]) => x > EUROPE[0][0] && x < EUROPE[1][0] && y > EUROPE[0][1] && y < EUROPE[1][1]);

const isCrimea = (ring) => ring.every(([x, y]) => x > 32 && x < 37 && y > 44 && y < 46.4);
const codeOf = (p) =>
  ({ Somaliland: 'SO', 'N. Cyprus': 'CY', 'Siachen Glacier': 'IN' })[p.NAME] ??
  [p.ISO_A2_EH, p.ISO_A2].find((c) => /^[A-Z]{2}$/.test(c ?? ''));

// Douglas-Peucker
function simplify(points, tolerance) {
  if (points.length < 5) return points;
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = points[a];
    const dx = points[b][0] - ax;
    const dy = points[b][1] - ay;
    const len = Math.hypot(dx, dy);
    let far = 0;
    let at = 0;
    for (let i = a + 1; i < b; i += 1) {
      const px = points[i][0] - ax;
      const py = points[i][1] - ay;
      const d = len ? Math.abs(px * dy - py * dx) / len : Math.hypot(px, py);
      if (d > far) [far, at] = [d, i];
    }
    if (far > tolerance) {
      keep[at] = 1;
      stack.push([a, at], [at, b]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

const area = (r) => Math.abs(r.reduce((s, [x, y], i) => s + x * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * y, 0) / 2);
const num = (n) => String(Math.round(n * 10) / 10).replace(/^(-?)0\./, '$1.');

function ringPath(ring) {
  let [px, py] = ring[0].map((n) => Math.round(n * 10) / 10);
  let d = `M${num(px)} ${num(py)}l`;
  for (const point of ring.slice(1, -1)) {
    const [x, y] = point.map((n) => Math.round(n * 10) / 10);
    if (x === px && y === py) continue;
    d += `${num(x - px)} ${num(y - py)} `;
    [px, py] = [x, y];
  }
  return `${d.trim().replace(/ -/g, '-')}z`;
}

const polygons = {};
for (const { properties, geometry } of JSON.parse(readFileSync(process.argv[2], 'utf8')).features) {
  const code = codeOf(properties);
  if (!code || code === 'AQ') continue;
  for (const poly of geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates) {
    (polygons[code === 'RU' && isCrimea(poly[0]) ? 'UA' : code] ??= []).push(poly.map((ring) => ring.map(project)));
  }
}

const out = {};
for (const code of Object.keys(polygons).sort()) {
  const sorted = polygons[code].sort((a, b) => area(b[0]) - area(a[0]));
  // Tiny countries keep their largest island, whatever its size.
  const kept = sorted.filter((poly, i) => i === 0 || area(poly[0]) > (inEurope(poly[0]) ? 0.25 : 2));
  out[code] = kept
    .flatMap((poly) => {
      const t = Math.min(inEurope(poly[0]) ? 0.2 : 0.6, Math.sqrt(area(poly[0])) / 12);
      return poly.map((ring) => simplify(ring, t)).filter((ring) => ring.length > 3);
    })
    .map(ringPath)
    .join('');
}
writeFileSync(new URL('../src/map-data.json', import.meta.url), JSON.stringify(out));
console.log(`${Object.keys(out).length} countries, ${Math.round(JSON.stringify(out).length / 1024)} KB`);
