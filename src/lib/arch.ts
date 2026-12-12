/** Points for a ring of mirror bulbs around an arch (viewBox 0 0 100 130). */
export function archBulbs(n = 40) {
  const R = 47, cx = 50, cy = 50, bottom = 127, left = 3, right = 97;
  const side = bottom - cy, arc = Math.PI * R, total = side * 2 + arc;
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < n; i++) {
    const d = (i / n) * total;
    if (d < side) pts.push({ x: left, y: bottom - d });
    else if (d < side + arc) { const a = Math.PI - ((d - side) / arc) * Math.PI; pts.push({ x: cx + R * Math.cos(a), y: cy - R * Math.sin(a) }); }
    else pts.push({ x: right, y: cy + (d - side - arc) });
  }
  return pts;
}
