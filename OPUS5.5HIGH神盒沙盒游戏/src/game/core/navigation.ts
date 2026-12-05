export type Point = { x: number; z: number };

/** Navigation stays in world-space so the same search crosses island edges and bridges. */
export function findPath(start: Point, goal: Point, walkable: (x: number, z: number) => boolean): Point[] | null {
  const clear = (a: Point, b: Point) => {
    const distance = Math.hypot(b.x - a.x, b.z - a.z);
    const count = Math.ceil(distance / 0.32);
    for (let i = 1; i <= count; i++) {
      const t = i / count;
      if (!walkable(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t)) return false;
    }
    return true;
  };
  if (clear(start, goal)) return [goal];

  const step = 0.7;
  // A local coordinate frame keeps the search aligned to the avatar rather than an arbitrary global grid.
  const toCell = (p: Point) => ({ x: Math.round((p.x - start.x) / step), z: Math.round((p.z - start.z) / step) });
  const dest = toCell(goal);
  const cellPoint = (x: number, z: number) => ({ x: start.x + x * step, z: start.z + z * step });
  const key = (x: number, z: number) => `${x},${z}`;
  const h = (x: number, z: number) => Math.hypot(dest.x - x, dest.z - z);
  type Node = { x: number; z: number; g: number; f: number; parent: Node | null };
  const heap: Node[] = [];
  const push = (n: Node) => {
    heap.push(n);
    let i = heap.length - 1;
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      if (heap[p].f <= heap[i].f) break;
      [heap[i], heap[p]] = [heap[p], heap[i]];
      i = p;
    }
  };
  const pop = () => {
    const result = heap[0];
    const last = heap.pop()!;
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      while (i * 2 + 1 < heap.length) {
        let c = i * 2 + 1;
        if (c + 1 < heap.length && heap[c + 1].f < heap[c].f) c++;
        if (heap[i].f <= heap[c].f) break;
        [heap[i], heap[c]] = [heap[c], heap[i]];
        i = c;
      }
    }
    return result;
  };
  const best = new Map<string, number>();
  push({ x: 0, z: 0, g: 0, f: h(0, 0), parent: null });
  best.set(key(0, 0), 0);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  let found: Node | null = null;
  let searches = 0;
  const bound = Math.max(Math.abs(dest.x), Math.abs(dest.z)) + 22;
  while (heap.length && searches++ < 30000) {
    const n = pop();
    if (n.g > (best.get(key(n.x, n.z)) ?? Infinity) + 0.001) continue;
    const p = cellPoint(n.x, n.z);
    if (clear(p, goal)) {
      found = n;
      break;
    }
    for (const [dx, dz] of dirs) {
      const x = n.x + dx, z = n.z + dz;
      if (Math.abs(x) > bound || Math.abs(z) > bound) continue;
      const next = cellPoint(x, z);
      if (!walkable(next.x, next.z)) continue;
      // A diagonal may not cut through a narrow collider or island corner.
      if (dx && dz && (!walkable(p.x + dx * step, p.z) || !walkable(p.x, p.z + dz * step))) continue;
      const g = n.g + (dx && dz ? Math.SQRT2 : 1);
      const k = key(x, z);
      if (g + 0.001 >= (best.get(k) ?? Infinity)) continue;
      best.set(k, g);
      push({ x, z, g, f: g + h(x, z), parent: n });
    }
  }
  if (!found) return null;
  const raw: Point[] = [goal];
  for (let n: Node | null = found; n && n.parent; n = n.parent) raw.unshift(cellPoint(n.x, n.z));
  // Remove jagged grid waypoints while preserving obstacle and bridge clearance.
  const out: Point[] = [];
  let from = start;
  while (raw.length) {
    let furthest = 0;
    for (let i = 0; i < raw.length; i++) {
      if (clear(from, raw[i])) furthest = i;
      else break;
    }
    const next = raw[furthest];
    out.push(next);
    raw.splice(0, furthest + 1);
    from = next;
  }
  return out;
}