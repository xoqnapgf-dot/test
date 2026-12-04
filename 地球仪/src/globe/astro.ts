// Solar ephemeris – U.S. Naval Observatory "Approximate Solar Coordinates"
// (accuracy ≈ 1 arcminute within two centuries of J2000) + GMST (USNO).
const DEG = Math.PI / 180;

export function julianDate(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

function norm360(x: number) {
  return ((x % 360) + 360) % 360;
}
export function norm180(x: number) {
  return ((((x + 180) % 360) + 360) % 360) - 180;
}

export interface SunState {
  /** declination == latitude of subsolar point (deg) */
  lat: number;
  /** longitude of subsolar point (deg, east positive) */
  lon: number;
  /** right ascension (hours) */
  ra: number;
  /** equation of time (minutes) */
  eqt: number;
  /** Earth–Sun distance (AU) */
  distAU: number;
  /** ecliptic longitude (deg) */
  eclLon: number;
}

export function sunState(date: Date): SunState {
  const D = julianDate(date) - 2451545.0;
  const g = norm360(357.529 + 0.98560028 * D);
  const q = norm360(280.459 + 0.98564736 * D);
  const L = norm360(q + 1.915 * Math.sin(g * DEG) + 0.02 * Math.sin(2 * g * DEG));
  const R = 1.00014 - 0.01671 * Math.cos(g * DEG) - 0.00014 * Math.cos(2 * g * DEG);
  const e = 23.439 - 0.00000036 * D;
  const raDeg = norm360(
    Math.atan2(Math.cos(e * DEG) * Math.sin(L * DEG), Math.cos(L * DEG)) / DEG
  );
  const ra = raDeg / 15;
  const dec = Math.asin(Math.sin(e * DEG) * Math.sin(L * DEG)) / DEG;
  // Greenwich mean sidereal time in hours
  const gmst = (((18.697374558 + 24.06570982441908 * D) % 24) + 24) % 24;
  const lon = norm180((ra - gmst) * 15);
  let eqt = q / 15 - ra; // hours
  if (eqt > 12) eqt -= 24;
  if (eqt < -12) eqt += 24;
  return { lat: dec, lon, ra, eqt: eqt * 60, distAU: R, eclLon: L };
}

/** Three.js sphere convention used across the app: lon 0 → +X, north → +Y, lon +90°E → −Z */
export function latLonToXYZ(lat: number, lon: number, r = 1): [number, number, number] {
  const la = lat * DEG;
  const lo = lon * DEG;
  return [r * Math.cos(la) * Math.cos(lo), r * Math.sin(la), -r * Math.cos(la) * Math.sin(lo)];
}

export function xyzToLatLon(x: number, y: number, z: number): [number, number] {
  const r = Math.hypot(x, y, z) || 1;
  const lat = Math.asin(Math.max(-1, Math.min(1, y / r))) / DEG;
  const lon = Math.atan2(-z, x) / DEG;
  return [lat, lon];
}

/** Solar elevation angle (deg) at a point, ignoring refraction. */
export function solarElevation(lat: number, lon: number, sun: SunState): number {
  const a = latLonToXYZ(lat, lon);
  const b = latLonToXYZ(sun.lat, sun.lon);
  const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return Math.asin(Math.max(-1, Math.min(1, d))) / DEG;
}

/** Local apparent solar time (hours 0–24) at longitude. */
export function localSolarTime(lon: number, sun: SunState): number {
  // At the subsolar longitude it is 12:00 apparent solar time.
  return ((((12 + (lon - sun.lon) / 15) % 24) + 24) % 24);
}

export function seasonName(sun: SunState): string {
  // Ecliptic longitude: 0 = March equinox, 90 = June solstice …
  const L = sun.eclLon;
  const north = ["北半球 · 春", "北半球 · 夏", "北半球 · 秋", "北半球 · 冬"];
  return north[Math.floor(norm360(L) / 90)];
}

export function fmtLat(v: number, digits = 2) {
  return `${Math.abs(v).toFixed(digits)}°${v >= 0 ? "N" : "S"}`;
}
export function fmtLon(v: number, digits = 2) {
  return `${Math.abs(v).toFixed(digits)}°${v >= 0 ? "E" : "W"}`;
}
export function fmtHM(h: number) {
  const hh = Math.floor(h);
  const mm = Math.floor((h - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}
