export const EARTH_MEAN_RADIUS_KM = 6371.0088; // IUGG Mean Earth Radius

export interface GeoCoord {
  lat: number; // degrees, -90..90
  lon: number; // degrees, -180..180
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/**
 * Convert geographic (lat, lon) in degrees to 3D Cartesian coordinates on sphere of radius R.
 * Matches Three.js Y-up convention:
 * Y = North Pole (+R), -Y = South Pole (-R)
 * Lon 0° faces +Z or +X consistently with texture UV mapping.
 * Standard Three.js SphereGeometry UV mapping:
 * u = 0.5 + lon / 360 -> phi = (90 - lat) deg, theta = (lon + 180) deg:
 * Let's define exact conversion matching equirectangular canvas UV (u=0 at -180°, u=0.5 at 0°, u=1 at +180°; v=0 at +90°N top, v=1 at -90°S bottom):
 * In Three.js SphereGeometry(r):
 * vertex.x = -r * cos(phiStart + u*2pi) * sin(thetaStart + v*pi)
 * vertex.y =  r * cos(thetaStart + v*pi)
 * vertex.z =  r * sin(phiStart + u*2pi) * sin(thetaStart + v*pi)
 * With u = (lon + 180)/360 => u*2pi = rad(lon) + pi => cos(rad(lon)+pi) = -cos(rad(lon)), sin(rad(lon)+pi) = -sin(rad(lon)).
 * And v = (90 - lat)/180 => v*pi = pi/2 - rad(lat) => sin(v*pi) = cos(rad(lat)), cos(v*pi) = sin(rad(lat)).
 * Therefore:
 * x =  r * cos(lat) * cos(lon)
 * y =  r * sin(lat)
 * z = -r * cos(lat) * sin(lon)
 */
export function latLonToVec3(lat: number, lon: number, radius = 1): [number, number, number] {
  const latR = degToRad(lat);
  const lonR = degToRad(lon);
  const cosLat = Math.cos(latR);
  return [
    radius * cosLat * Math.cos(lonR),
    radius * Math.sin(latR),
    -radius * cosLat * Math.sin(lonR),
  ];
}

export interface GeodesicMetrics {
  arcKm: number;        // Surface great-circle distance (km)
  chordKm: number;      // Straight tunnel distance through Earth's interior (km)
  centralAngleDeg: number; // Geocentric angle (0°..180°)
  initialBearingDeg: number; // Forward azimuth (0°..360° clockwise from North)
  maxDepthKm: number;   // Maximum depth below Earth's surface of the straight chord (km)
}

export function computeGeodesicMetrics(a: GeoCoord, b: GeoCoord): GeodesicMetrics {
  const lat1 = degToRad(a.lat);
  const lon1 = degToRad(a.lon);
  const lat2 = degToRad(b.lat);
  const lon2 = degToRad(b.lon);

  const dLat = lat2 - lat1;
  const dLon = lon2 - lon1;

  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.asin(Math.min(1, Math.sqrt(h))); // radians

  const arcKm = EARTH_MEAN_RADIUS_KM * c;
  const chordKm = 2 * EARTH_MEAN_RADIUS_KM * Math.sin(c / 2);
  const maxDepthKm = EARTH_MEAN_RADIUS_KM * (1 - Math.cos(c / 2));

  // Initial bearing
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  const brng = (radToDeg(Math.atan2(y, x)) + 360) % 360;

  return {
    arcKm: Math.round(arcKm * 10) / 10,
    chordKm: Math.round(chordKm * 10) / 10,
    centralAngleDeg: Math.round(radToDeg(c) * 100) / 100,
    initialBearingDeg: Math.round(brng * 10) / 10,
    maxDepthKm: Math.round(maxDepthKm * 10) / 10,
  };
}

export function getAntipode(coord: GeoCoord): GeoCoord {
  const lat = -coord.lat;
  let lon = coord.lon + 180;
  if (lon > 180) lon -= 360;
  return { lat: Math.round(lat * 10000) / 10000, lon: Math.round(lon * 10000) / 10000 };
}

export function formatCoord(lat: number, lon: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}°${ns}, ${Math.abs(lon).toFixed(2)}°${ew}`;
}

export function computeSphericalCentroidBias(coords: GeoCoord[]): number {
  if (coords.length === 0) return 0;
  let sx = 0;
  let sy = 0;
  let sz = 0;
  for (const c of coords) {
    const [x, y, z] = latLonToVec3(c.lat, c.lon, 1);
    sx += x;
    sy += y;
    sz += z;
  }
  return Math.round((Math.hypot(sx, sy, sz) / coords.length) * 10000) / 10000;
}

/**
 * Sample N+1 points along a spherical great-circle arc between two coordinates,
 * optionally raised slightly above radius R with a smooth arch height.
 */
export function sampleGreatCircleArc(
  a: GeoCoord,
  b: GeoCoord,
  radius: number,
  segments = 72,
  archLift = 0.035
): [number, number, number][] {
  const v1 = latLonToVec3(a.lat, a.lon, 1);
  const v2 = latLonToVec3(b.lat, b.lon, 1);

  const dot = Math.max(-1, Math.min(1, v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]));
  const omega = Math.acos(dot);

  // Handle nearly antipodal vectors (~180 deg) gracefully via perpendicular intermediate vector
  if (omega > Math.PI - 0.02) {
    // Pick orthogonal midpoint vector
    let mx = -v1[2];
    let my = 0;
    let mz = v1[0];
    const mLen = Math.hypot(mx, my, mz) || 1;
    mx /= mLen;
    my /= mLen;
    mz /= mLen;

    const pts: [number, number, number][] = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const angle = t * Math.PI;
      const px = Math.cos(angle) * v1[0] + Math.sin(angle) * mx;
      const py = Math.cos(angle) * v1[1] + Math.sin(angle) * my;
      const pz = Math.cos(angle) * v1[2] + Math.sin(angle) * mz;
      const r = radius * (1 + 0.008 + archLift * Math.sin(Math.PI * t));
      pts.push([px * r, py * r, pz * r]);
    }
    return pts;
  }

  const sinOmega = Math.sin(omega);
  const pts: [number, number, number][] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    let px: number, py: number, pz: number;
    if (sinOmega < 1e-5) {
      px = v1[0];
      py = v1[1];
      pz = v1[2];
    } else {
      const w1 = Math.sin((1 - t) * omega) / sinOmega;
      const w2 = Math.sin(t * omega) / sinOmega;
      px = w1 * v1[0] + w2 * v2[0];
      py = w1 * v1[1] + w2 * v2[1];
      pz = w1 * v1[2] + w2 * v2[2];
    }
    const len = Math.hypot(px, py, pz) || 1;
    // Scale arch lift subtly with angular span
    const lift = archLift * (0.4 + 0.6 * (omega / Math.PI)) * Math.sin(Math.PI * t);
    const r = radius * (1 + 0.008 + lift);
    pts.push([(px / len) * r, (py / len) * r, (pz / len) * r]);
  }
  return pts;
}
