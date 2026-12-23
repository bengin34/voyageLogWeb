// Web Mercator, like the app's own map. The world is 2000 units wide.
export const WORLD = 2000;

export function project([lon, lat]) {
  const clamped = Math.max(-58, Math.min(83, lat));
  return [
    ((lon + 180) / 360) * WORLD,
    (0.5 - Math.log(Math.tan(Math.PI / 4 + (clamped * Math.PI) / 360)) / (2 * Math.PI)) * WORLD,
  ];
}

// The view that puts `focus` (lon/lat box) inside `safe` (fractions of the frame), for a frame of w x h pixels.
export function frameView([west, south, east, north], [sx, sy, sw, sh], w, h) {
  const [x0, y0] = project([west, north]);
  const [x1, y1] = project([east, south]);
  const scale = Math.max((x1 - x0) / (w * sw), (y1 - y0) / (h * sh));
  const vw = w * scale;
  const vh = h * scale;
  return [(x0 + x1) / 2 - (sx + sw / 2) * vw, (y0 + y1) / 2 - (sy + sh / 2) * vh, vw, vh];
}
