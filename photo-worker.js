/* Kaavi photo engine.
   Flow-based difference-of-Gaussians (Kang, Lee and Chui 2007; Winnemoeller 2011 XDoG)
   gives smooth, connected carved lines. Runs as a Web Worker, or on the page if workers are unavailable. */
(function (root) {

  function gauss(sig) {
    const r = Math.max(1, Math.ceil(sig * 3)), k = new Float32Array(2 * r + 1);
    let s = 0;
    for (let i = -r; i <= r; i++) { const v = Math.exp(-(i * i) / (2 * sig * sig)); k[i + r] = v; s += v; }
    for (let i = 0; i < k.length; i++) k[i] /= s;
    return { k, r };
  }
  function blur(a, W, H, sig) {
    const { k, r } = gauss(sig), t = new Float32Array(W * H), o = new Float32Array(W * H);
    for (let y = 0; y < H; y++) {
      const row = y * W;
      for (let x = 0; x < W; x++) {
        let s = 0;
        for (let i = -r; i <= r; i++) { let xx = x + i; xx = xx < 0 ? 0 : xx >= W ? W - 1 : xx; s += a[row + xx] * k[i + r]; }
        t[row + x] = s;
      }
    }
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        let s = 0;
        for (let i = -r; i <= r; i++) { let yy = y + i; yy = yy < 0 ? 0 : yy >= H ? H - 1 : yy; s += t[yy * W + x] * k[i + r]; }
        o[y * W + x] = s;
      }
    }
    return o;
  }
  function bil(a, W, H, x, y) {
    if (x < 0) x = 0; else if (x > W - 1.001) x = W - 1.001;
    if (y < 0) y = 0; else if (y > H - 1.001) y = H - 1.001;
    const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, i = y0 * W + x0;
    return (a[i] * (1 - fx) + a[i + 1] * fx) * (1 - fy) + (a[i + W] * (1 - fx) + a[i + W + 1] * fx) * fy;
  }

  function make() {
  let S = null;
  function load(gray, W, H) { S = { W, H, gray, sigma: -1, loc: null }; }

  function compute(sigma) {
    const { W, H, gray } = S, n = W * H;
    const g0 = blur(gray, W, H, 0.8);
    /* edge tangent flow from the smoothed structure tensor */
    const E = new Float32Array(n), F = new Float32Array(n), G = new Float32Array(n);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const gx = (g0[i - W + 1] + 2 * g0[i + 1] + g0[i + W + 1]) - (g0[i - W - 1] + 2 * g0[i - 1] + g0[i + W - 1]);
      const gy = (g0[i + W - 1] + 2 * g0[i + W] + g0[i + W + 1]) - (g0[i - W - 1] + 2 * g0[i - W] + g0[i - W + 1]);
      E[i] = gx * gx; F[i] = gx * gy; G[i] = gy * gy;
    }
    const Es = blur(E, W, H, 2.5), Fs = blur(F, W, H, 2.5), Gs = blur(G, W, H, 2.5);
    const tx = new Float32Array(n), ty = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const e = Es[i], f = Fs[i], g = Gs[i], l1 = (e + g + Math.sqrt((e - g) * (e - g) + 4 * f * f)) / 2;
      let vx = l1 - e, vy = -f; const m = Math.hypot(vx, vy);
      if (m < 1e-9) { tx[i] = 0; ty[i] = 1; } else { tx[i] = vx / m; ty[i] = vy / m; }
    }
    /* 1D difference of Gaussians across the flow */
    const sc = sigma, ss = sigma * 1.6, rho = 0.99, T = Math.ceil(ss * 3);
    const wc = [], ws = [];
    let a = 0, b = 0;
    for (let s = -T; s <= T; s++) { const c = Math.exp(-s * s / (2 * sc * sc)), d = Math.exp(-s * s / (2 * ss * ss)); wc.push(c); ws.push(d); a += c; b += d; }
    const wd = wc.map((c, i) => c / a - rho * ws[i] / b);
    const Hg = new Float32Array(n);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, nx = -ty[i], ny = tx[i];
      let s = 0;
      for (let k = -T; k <= T; k++) s += wd[k + T] * bil(gray, W, H, x + nx * k, y + ny * k);
      Hg[i] = s;
    }
    /* smooth along the flow, so lines become continuous strokes */
    const sm = 3.0, L = Math.ceil(sm * 2.5), wm = [];
    for (let s = 0; s <= L; s++) wm.push(Math.exp(-s * s / (2 * sm * sm)));
    const Hf = new Float32Array(n);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      let acc = Hg[i] * wm[0], wsum = wm[0];
      for (const dir of [1, -1]) {
        let px = x, py = y, vx = tx[i] * dir, vy = ty[i] * dir;
        for (let s = 1; s <= L; s++) {
          px += vx; py += vy;
          if (px < 0 || py < 0 || px > W - 1 || py > H - 1) break;
          const j = (py + .5 | 0) * W + (px + .5 | 0);
          let nx = tx[j], ny = ty[j];
          if (nx * vx + ny * vy < 0) { nx = -nx; ny = -ny; }
          vx = nx; vy = ny;
          acc += bil(Hg, W, H, px, py) * wm[s]; wsum += wm[s];
        }
      }
      Hf[i] = acc / wsum;
    }
    S.Hf = Hf; S.lum = blur(gray, W, H, Math.max(1, sigma * 0.9)); S.sigma = sigma;
  }

  const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

  /* p: {sigma, detail 0..1, light 0..1, thick 0..1, style, swap, maxOut} */
  function render(p) {
    if (!S) return null;
    if (S.sigma !== p.sigma) compute(p.sigma);
    if (p.style === 'poster' && !S.loc) S.loc = blur(S.gray, S.W, S.H, Math.max(5, Math.max(S.W, S.H) / 90));
    const { W, H, Hf, lum } = S, loc = S.loc;
    const up = Math.max(1, Math.min(2.5, p.maxOut / Math.max(W, H)));
    const OW = Math.round(W * up), OH = Math.round(H * up), buf = new Uint8ClampedArray(OW * OH * 4);
    const phi = 40 * Math.pow(10, p.detail * 1.3), tau = 0.62 - p.thick * 0.34;
    const lv = p.light, per = Math.max(5, Math.round(Math.max(OW, OH) / 150)), half = per / 2;
    const R0 = 139, G0 = 54, B0 = 38, R1 = 241, G1 = 234, B1 = 219;
    for (let Y = 0; Y < OH; Y++) {
      const sy = (Y + .5) / up - .5;
      for (let X = 0; X < OW; X++) {
        const sx = (X + .5) / up - .5;
        const h = bil(Hf, W, H, sx, sy), L = bil(lum, W, H, sx, sy);
        let line = 0;
        if (p.style !== 'stencil' && p.style !== 'poster' && h < 0) line = smooth(tau - .12, tau + .12, -Math.tanh(phi * h));
        let base = 0;
        if (p.style === 'stencil') base = smooth(lv - .025, lv + .025, L);
        else if (p.style === 'poster') { const d = L - bil(loc, W, H, sx, sy), wl = smooth(.035, .09, Math.abs(d)); base = smooth(lv - .012, lv + .012, L) * (1 - wl) + smooth(-.02, .02, d) * wl; }
        else if (p.style === 'shade') {
          const t = Math.min(1, Math.max(0, (L - (lv - .16)) / .3));
          if (t >= 1) base = 1;
          else if (t > 0) {
            const d = Math.abs(((X + Y) % per) - half) / 1.4142, hw = t * half / 1.4142 * 1.08;
            base = Math.min(1, Math.max(0, hw - d + .5));
          }
        }
        let v = p.style === 'poster' ? base + (1 - base) * line * .9 : base * (1 - line) + (1 - base) * line;
        if (p.swap) v = 1 - v;
        const o = (Y * OW + X) * 4;
        buf[o] = R0 + (R1 - R0) * v; buf[o + 1] = G0 + (G1 - G0) * v; buf[o + 2] = B0 + (B1 - B0) * v; buf[o + 3] = 255;
      }
    }
    return { W: OW, H: OH, buf };
  }

  return { load, render };
  }
  const main = make();
  root.KPhoto = main; root.KPhotoMake = make;
  if (typeof importScripts === 'function') {
    root.onmessage = e => {
      const m = e.data;
      try {
        if (m.type === 'load') main.load(m.gray, m.W, m.H);
        else if (m.type === 'render') {
          const out = main.render(m.p);
          if (out) root.postMessage({ type: 'done', id: m.id, W: out.W, H: out.H, buf: out.buf }, [out.buf.buffer]);
        }
      } catch (err) { root.postMessage({ type: 'error', id: m.id, message: String(err && err.message || err) }); }
    };
  }
})(self);
