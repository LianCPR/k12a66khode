const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => {
  const k = clamp01((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};

// Do lech tia sang theo Snell, mat kinh loi dang squircle
function makeMag(thickness, ior) {
  const N = 256, table = new Float32Array(N + 1);
  for (let i = 0; i <= N; i++) {
    const t = Math.max(i / N, 0.002), u = 1 - t;
    const slope = u ** 3 * Math.max(1 - u ** 4, 1e-6) ** -0.75;
    const th = Math.atan(slope);
    table[i] = (th - Math.asin(Math.sin(th) / ior)) * thickness;
  }
  return table;
}

export function buildMaps(w, h, radius, bezel, thickness, ior = 1.5) {
  const mag = makeMag(thickness, ior), max = mag[0] || 1;
  const mk = () => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h; return c;
  };
  const cd = mk(), cs = mk();
  const dctx = cd.getContext('2d'), sctx = cs.getContext('2d');
  const D = dctx.createImageData(w, h), S = sctx.createImageData(w, h);
  const hw = w / 2, hh = h / 2, r = Math.min(radius, hw, hh);
  const L = [-0.6, -0.8]; // huong sang (trai-tren)

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const px = x + 0.5 - hw, py = y + 0.5 - hh;
      const qx = Math.abs(px) - (hw - r), qy = Math.abs(py) - (hh - r);
      const sdf =
        Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
        Math.min(Math.max(qx, qy), 0) - r;
      const d = -sdf;

      let nx, ny; // phap tuyen huong ra ngoai
      if (qx > 0 && qy > 0) {
        const l = Math.hypot(qx, qy);
        nx = Math.sign(px) * qx / l; ny = Math.sign(py) * qy / l;
      } else if (qx > qy) { nx = Math.sign(px); ny = 0; }
      else { nx = 0; ny = Math.sign(py); }

      const t = clamp01(d / bezel);
      const m = mag[Math.round(t * 256)];
      D.data[i] = Math.round(128 + (127 * -nx * m) / max);
      D.data[i + 1] = Math.round(128 + (127 * -ny * m) / max);
      D.data[i + 2] = 128;
      D.data[i + 3] = 255;

      // Specular rim: sang o 2 goc doi dien
      const dot = Math.abs(nx * L[0] + ny * L[1]);
      const rim = 1 - smooth(0, 2.2, d);
      const soft = (1 - t) ** 3 * 0.35;
      const a = d < 0 ? 0 : clamp01(dot ** 1.5 * (rim * 0.9 + soft));
      S.data[i] = S.data[i + 1] = S.data[i + 2] = 255;
      S.data[i + 3] = Math.round(a * 255);
    }
  }
  dctx.putImageData(D, 0, 0);
  sctx.putImageData(S, 0, 0);
  return { disp: cd.toDataURL(), spec: cs.toDataURL(), max };
}
