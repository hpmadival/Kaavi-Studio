/* Make a design: posters, greeting cards, logos and message cards in Kaavi style.
   Text can be Kannada, Devanagari or English; fonts are chosen per script. Uses core.js helpers. */
const Design = (() => {
  const $ = id => document.getElementById(id);
  const KN = /[ಀ-೿]/, DV = /[ऀ-ॿ]/, LATIN = /^[\x00-ɏ -⁯\s]*$/;
  const tfont = (t, s) => KN.test(t) ? `700 ${s}px 'Baloo Tamma 2', 'Rozha One', serif` : DV.test(t) ? `400 ${s}px 'Rozha One', 'Baloo 2', serif` : `400 ${s}px 'Rozha One', Georgia, serif`;
  const bfont = (t, s) => KN.test(t) ? `500 ${s}px 'Baloo Tamma 2', Figtree, sans-serif` : DV.test(t) ? `500 ${s}px 'Baloo 2', Figtree, sans-serif` : `500 ${s}px Figtree, system-ui, sans-serif`;
  const sfont = (t, s) => KN.test(t) ? `700 ${s}px 'Baloo Tamma 2', sans-serif` : DV.test(t) ? `600 ${s}px 'Baloo 2', sans-serif` : `600 ${s}px Figtree, system-ui, sans-serif`;

  /* ---------- text fitting ---------- */
  function wrap(text, f, maxW) {
    g.font = f; const out = [];
    for (const para of String(text).split('\n')) {
      const words = para.split(/\s+/).filter(Boolean); let line = '';
      for (const w of words) { const t = line ? line + ' ' + w : w; if (!line || g.measureText(t).width <= maxW) line = t; else { out.push(line); line = w; } }
      out.push(line);
    }
    return out.filter((l, i, a) => l || a.length === 1);
  }
  function fit(text, ff, maxW, maxH, maxS, minS, lh) {
    if (!text) return { lines: [], s: 0, h: 0, f: '' };
    maxS = Math.max(minS, Math.round(maxS));
    for (let s = maxS; s >= minS; s = Math.min(s - 1, Math.floor(s * .93))) {
      const f = ff(text, s), ls = wrap(text, f, maxW); g.font = f;
      if (ls.length * s * lh <= maxH && ls.every(l => g.measureText(l).width <= maxW + .5)) return { lines: ls, s, h: ls.length * s * lh, f, lh };
    }
    const f = ff(text, minS), ls = wrap(text, f, maxW); return { lines: ls, s: minS, h: ls.length * minS * lh, f, lh };
  }
  function put(b, cx, top, style) {
    if (!b.lines.length) return; g.font = b.f; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = LIME; g.lineJoin = 'round';
    b.lines.forEach((l, i) => {
      const y = top + (i + .55) * b.s * b.lh;
      if (style === 'outline') { g.strokeStyle = LIME; g.lineWidth = Math.max(2, b.s * .055); g.strokeText(l, cx, y); }
      else if (style === 'inlay') { g.strokeStyle = LIME; g.lineWidth = Math.max(3, b.s * .13); g.strokeText(l, cx, y); g.strokeStyle = RED; g.lineWidth = Math.max(1.5, b.s * .06); g.strokeText(l, cx, y); g.fillText(l, cx, y); }
      else g.fillText(l, cx, y);
    });
    setInk();
  }
  /* stack blocks vertically, sharing the spare space between them */
  function stack(blocks, y, h, minGap) {
    const used = blocks.reduce((a, b) => a + b.h, 0), gap = Math.max(minGap || 0, (h - used) / (blocks.length + 1));
    let yy = y + Math.max(0, (h - used - gap * (blocks.length - 1)) / 2);
    for (const b of blocks) { b.draw(yy); yy += b.h + gap; }
  }

  /* ---------- extra motifs ---------- */
  const ELE = { solid: ["M16 72 C14 50 28 36 50 36 C64 36 72 41 77 48 C84 50 89 58 87 70 L87 88 L79 88 L79 75 L71 75 L71 88 L63 88 L63 75 L40 75 L40 88 L32 88 L32 75 L25 75 L25 88 L16 88 Z"],
    red: ["M60 44 C53 50 55 62 65 64 C70 57 69 47 60 44 Z", "M34 38 L34 58 L54 58 L54 37", "M38 46 L50 46", "M38 52 L50 52", "M76 51 L77.5 51"],
    lines: ["M85 57 C93 63 95 76 91 85 C89 89 84 89 85 84", "M83 65 C87 69 90 69 92 66", "M16 56 C10 60 10 66 12 71", "M44 36 L44 22 L36 30 M44 22 L52 30", "M40 31 C40 26 48 26 48 31"],
    dots: [[44, 19, 2], [24, 92, 1.5], [36, 92, 1.5], [67, 92, 1.5], [83, 92, 1.5]] };
  function drawCustom(d, flip, x, y, w, h) {
    const s = Math.min(w, h) / 100; g.save(); g.translate(x + (w - 100 * s) / 2 + (flip ? 100 * s : 0), y + (h - 100 * s) / 2); g.scale(flip ? -s : s, s); g.lineCap = 'round'; g.lineJoin = 'round';
    g.fillStyle = LIME; for (const p of d.solid) g.fill(new Path2D(p));
    g.strokeStyle = RED; g.lineWidth = lw * 1.15 / s; for (const p of d.red) g.stroke(new Path2D(p));
    g.strokeStyle = LIME; g.lineWidth = lw / s; for (const p of d.lines) g.stroke(new Path2D(p));
    for (const [a, b, c] of d.dots) { g.beginPath(); g.arc(a, b, c, 0, TAU); g.fill(); }
    g.restore(); setInk();
  }
  function elephants(x, y, w, h, r) {
    if (w > h * 1.5) { const ew = Math.min(h, w * .36); drawCustom(ELE, false, x, y, ew, h); drawCustom(ELE, true, x + w - ew, y, ew, h); kalasha(x + ew, y + h * .1, w - 2 * ew, h * .9, r); }
    else drawCustom(ELE, false, x, y, w, h);
  }
  function kite(x, y, w, h) {
    const s = Math.min(w, h), cx = x + w / 2, cy = y + h * .36, k = s * .24;
    g.beginPath(); g.moveTo(cx, cy - k); g.lineTo(cx + k * .82, cy); g.lineTo(cx, cy + k * 1.15); g.lineTo(cx - k * .82, cy); g.closePath(); g.fill();
    g.strokeStyle = RED; g.lineWidth = lw * 1.2; Ln(cx, cy - k, cx, cy + k * 1.15); g.beginPath(); g.moveTo(cx - k * .82, cy); g.quadraticCurveTo(cx, cy - k * .4, cx + k * .82, cy); g.stroke(); C(cx, cy + k * .5, k * .12, 0); setInk();
    g.beginPath(); g.moveTo(cx, cy + k * 1.15); g.bezierCurveTo(cx + k * .7, cy + k * 1.5, cx - k * .7, cy + k * 1.9, cx + k * .1, cy + k * 2.4); g.stroke();
    for (const [bx, by] of [[cx + k * .3, cy + k * 1.42], [cx - k * .18, cy + k * 1.83], [cx + k * .08, cy + k * 2.3]]) { petal(bx, by, -.3, k * .22, k * .07, 1); petal(bx, by, Math.PI + .3, k * .22, k * .07, 1); }
    g.setLineDash([lw * 2, lw * 2.5]); g.beginPath(); g.moveTo(cx, cy + k * .2); g.quadraticCurveTo(cx - w * .2, y + h * .8, x + w * .08, y + h * .97); g.stroke(); g.setLineDash([]);
  }
  function starShape(cx, cy, R, n, inner) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? R * inner : R; i ? g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : g.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); }
  function star(x, y, w, h) {
    const s = Math.min(w, h), cx = x + w / 2, cy = y + h * .44, R = s * .3;
    Ln(cx, y + h * .02, cx, cy - R); starShape(cx, cy, R, 8, .55); g.fill();
    g.strokeStyle = RED; g.lineWidth = lw; C(cx, cy, R * .28, 0); for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4; Ln(cx + Math.cos(a) * R * .3, cy + Math.sin(a) * R * .3, cx + Math.cos(a) * R * .8, cy + Math.sin(a) * R * .8); } setInk();
    Ln(cx, cy + R * .9, cx, cy + R * 1.4); for (let k = -2; k <= 2; k++) Ln(cx, cy + R * 1.4, cx + k * R * .07, cy + R * 1.9);
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; starShape(cx + Math.cos(a) * R * 1.45, cy + Math.sin(a) * R * 1.2, R * .08, 5, .45); g.fill(); }
  }
  function crescent(x, y, w, h) {
    const s = Math.min(w, h), cx = x + w / 2 - s * .06, cy = y + h / 2, R = s * .36;
    C(cx, cy, R, 1); g.fillStyle = RED; C(cx + R * .4, cy - R * .14, R * .84, 1); g.fillStyle = LIME;
    starShape(cx + R * .5, cy - R * .02, R * .26, 5, .42); g.fill();
    for (let k = 0; k < 9; k++) { const a = Math.PI * .55 + k * Math.PI * .1; C(cx + Math.cos(a) * R * 1.18, cy + Math.sin(a) * R * 1.18, R * .035, 1); }
  }
  function cake(x, y, w, h) {
    const s = Math.min(w, h), cx = x + w / 2, b = y + h * .9, w1 = s * .66, h1 = s * .2, w2 = s * .46, h2 = s * .17;
    Ln(cx - w1 * .7, b, cx + w1 * .7, b);
    for (const [ww, hh, yy] of [[w1, h1, b], [w2, h2, b - h1]]) {
      g.beginPath(); g.rect(cx - ww / 2, yy - hh, ww, hh); g.fillStyle = RED; g.fill(); g.fillStyle = LIME; g.stroke();
      const n = Math.round(ww / (s * .06)); g.beginPath(); g.moveTo(cx - ww / 2, yy - hh); for (let i = 0; i < n; i++) { const x0 = cx - ww / 2 + i * ww / n; g.arc(x0 + ww / n / 2, yy - hh, ww / n / 2, Math.PI, 0, true); } g.stroke();
      for (let i = 0; i < n - 1; i++) C(cx - ww / 2 + (i + 1) * ww / n, yy - hh * .45, s * .012, 1);
    }
    for (let k = -1; k <= 1; k++) { const kx = cx + k * w2 * .3, ky = b - h1 - h2; g.fillRect(kx - s * .012, ky - s * .1, s * .024, s * .1); petal(kx, ky - s * .11, -Math.PI / 2, s * .07, s * .02, 1); }
  }
  function diya(cx, by, s) { g.beginPath(); g.moveTo(cx - s, by - s * .35); g.quadraticCurveTo(cx, by + s * .5, cx + s, by - s * .35); g.quadraticCurveTo(cx + s * 1.1, by - s * .5, cx + s * .7, by - s * .45); g.lineTo(cx - s, by - s * .35); g.fill(); petal(cx + s * .55, by - s * .5, -Math.PI / 2 + .2, s * .9, s * .25, 1); redDot(cx, by - s * .12, s * .1); }
  function diyas(x, y, w, h) { const s = Math.min(h * .55, w / 10), n = Math.max(3, Math.floor(w / (s * 3.2))); for (let i = 0; i < n; i++) diya(x + (i + .5) * w / n, y + h * .8, s); }
  function toran(x, y, w, h) {
    const n = Math.max(5, Math.round(w / (h * .7))); g.beginPath(); g.moveTo(x, y + h * .12);
    for (let i = 0; i < n; i++) { const x0 = x + i * w / n, x1 = x0 + w / n; g.quadraticCurveTo((x0 + x1) / 2, y + h * .3, x1, y + h * .12); } g.stroke();
    for (let i = 0; i <= n; i++) { const qx = x + i * w / n; C(qx, y + h * .14, h * .09, 1); redDot(qx, y + h * .14, h * .03); }
    for (let i = 0; i < n; i++) { const qx = x + (i + .5) * w / n, qy = y + h * .25; petal(qx, qy, Math.PI / 2, h * .7, h * .14, 1); g.strokeStyle = RED; g.lineWidth = Math.max(1, lw * .5); Ln(qx, qy + h * .05, qx, qy + h * .6); setInk(); }
  }
  /* ---------- the person's photo ---------- */
  const PH = { src: null, art: null, gray: null, W: 0, H: 0, mean: .5 };
  const KP = window.KPhotoMake ? KPhotoMake() : null;
  function loadPhoto(file) {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const sc = Math.min(1, 560 / Math.max(im.width, im.height)), W = Math.max(16, Math.round(im.width * sc)), H = Math.max(16, Math.round(im.height * sc));
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(im, 0, 0, W, H);
      const d = x.getImageData(0, 0, W, H).data, gray = new Float32Array(W * H); let sum = 0;
      for (let i = 0; i < W * H; i++) { const v = (.299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]) / 255; gray[i] = v; sum += v; }
      Object.assign(PH, { src: c, gray, W, H, mean: sum / (W * H) }); URL.revokeObjectURL(url); makeArt(); $('d-pclear').classList.remove('hide'); $('d-pnote').textContent = 'Photo added. It stays on your device.';
    };
    im.onerror = () => { $('d-pnote').textContent = "That file couldn't be opened as a picture. Try a JPG or PNG."; };
    im.src = url;
  }
  function makeArt() {
    if (!PH.src) return; const look = $('d-plook').value, { W, H, gray } = PH;
    const c = document.createElement('canvas'), x = c.getContext('2d');
    if (look === 'duo' || !KP) {
      c.width = W; c.height = H; const id = x.createImageData(W, H), a = id.data, sorted = Float32Array.from(gray).sort(), lo = sorted[Math.floor(sorted.length * .02)], hi = sorted[Math.floor(sorted.length * .98)] || 1;
      for (let i = 0; i < W * H; i++) { let t = (gray[i] - lo) / Math.max(.05, hi - lo); t = Math.min(1, Math.max(0, t)); t = t * t * (3 - 2 * t); a[i * 4] = 139 + 102 * t; a[i * 4 + 1] = 54 + 180 * t; a[i * 4 + 2] = 38 + 181 * t; a[i * 4 + 3] = 255; }
      x.putImageData(id, 0, 0);
    } else {
      KP.load(gray, W, H); const o = KP.render({ sigma: 1.25, detail: .5, light: PH.mean, thick: .38, style: look === 'lines' ? 'lines' : 'shade', swap: false, maxOut: 1000 });
      c.width = o.W; c.height = o.H; const id = x.createImageData(o.W, o.H); id.data.set(o.buf); x.putImageData(id, 0, 0);
    }
    PH.art = c; rerender();
  }
  function photoDraw(x, y, w, h, force) {
    const img = PH.art; if (!img) return; const shape = force || $('d-pshape').value, p = new Path2D(); let bx, by, bw, bh;
    if (shape === 'circle') { const R = Math.min(w, h) / 2 * .95, cx = x + w / 2, cy = y + h / 2; p.arc(cx, cy, R, 0, TAU); bx = cx - R; by = cy - R; bw = bh = 2 * R; }
    else if (shape === 'rect') { p.rect(x, y, w, h); bx = x; by = y; bw = w; bh = h; }
    else { const aw = Math.min(w, h * .82), ax = x + (w - aw) / 2, ah = aw * .5; p.moveTo(ax, y + h); p.lineTo(ax, y + ah); p.quadraticCurveTo(ax, y, ax + aw / 2, y); p.quadraticCurveTo(ax + aw, y, ax + aw, y + ah); p.lineTo(ax + aw, y + h); p.closePath(); bx = ax; by = y; bw = aw; bh = h; }
    const sc = Math.max(bw / img.width, bh / img.height), dw = img.width * sc, dh = img.height * sc;
    g.save(); g.clip(p); g.drawImage(img, bx + (bw - dw) / 2, by + (bh - dh) / 2, dw, dh); g.restore();
    if (shape !== 'rect') { g.lineWidth = lw * 3; g.strokeStyle = LIME; g.stroke(p); g.lineWidth = lw; g.strokeStyle = RED; g.stroke(p); setInk(); }
  }
  const art = fallback => PH.art ? photoDraw : fallback;

  /* ---------- Honnavar postcard scenes, drawn on a 1000 by 600 sheet ---------- */
  function scene(type, x, y, w, h, r) {
    const A = Game.art, sc = Math.max(w / 1000, h / 600), plw = lw;
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x + (w - 1000 * sc) / 2, y + (h - 600 * sc) / 2); g.scale(sc, sc); lw = Math.max(1.6, plw / sc); setInk();
    const waves = (y0, n, gap, amp) => { for (let k = 0; k < n; k++) { g.beginPath(); for (let q = 0; q <= 1000; q += 10) { const yy = y0 + k * gap + Math.sin(q / 38 + k * 1.7) * amp; q ? g.lineTo(q, yy) : g.moveTo(q, yy); } g.stroke(); } };
    const birds = (bx, by) => { for (let k = 0; k < 4; k++) { const qx = bx + k * 34, qy = by + (k % 2) * 14; g.beginPath(); g.moveTo(qx - 10, qy); g.quadraticCurveTo(qx - 4, qy - 7, qx, qy); g.quadraticCurveTo(qx + 4, qy - 7, qx + 10, qy); g.stroke(); } };
    if (type === 'river') {
      rosette(770, 120, 120, 120, rng(5)); A.hills(-30, 300, r); A.hills(560, 290, r); birds(150, 110);
      g.fillStyle = RED; g.fillRect(0, 300, 1000, 300); g.fillStyle = LIME; waves(340, 8, 30, 4);
      Ln(0, 262, 1000, 262); Ln(0, 276, 1000, 276); for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(83 + k * 167, 345, 70, Math.PI, 0); g.stroke(); Ln(13 + k * 167, 345, 13 + k * 167, 276); } for (let k = 0; k < 40; k++) Ln(k * 25, 262, k * 25, 240); Ln(0, 240, 1000, 240);
      A.boatBg(170, 520, r); A.boatBg(600, 570, r); A.palm(40, 600, r); A.palm(950, 600, r);
    } else if (type === 'beach') {
      rosette(380, 120, 200, 200, rng(4)); birds(700, 160);
      g.fillStyle = RED; g.fillRect(0, 300, 1000, 300); g.fillStyle = LIME; Ln(0, 300, 1000, 300); waves(330, 6, 26, 5);
      A.boatBg(130, 400, r); A.boatBg(620, 430, r);
      g.beginPath(); g.moveTo(0, 500); g.quadraticCurveTo(500, 450, 1000, 505); g.lineTo(1000, 600); g.lineTo(0, 600); g.closePath(); g.fill();
      g.fillStyle = RED; for (let k = 0; k < 60; k++) C((k * 173) % 1000, 520 + (k * 37) % 70, 2.4, 1); g.fillStyle = LIME;
      A.palm(70, 600, r); A.palm(930, 600, r);
    } else if (type === 'island') {
      rosette(790, 140, 120, 120, rng(6)); birds(120, 170);
      Ln(0, 380, 1000, 380); waves(400, 7, 28, 4);
      g.beginPath(); g.moveTo(230, 382); g.quadraticCurveTo(320, 250, 520, 250); g.quadraticCurveTo(720, 250, 800, 382); g.closePath(); g.fillStyle = RED; g.fill(); g.fillStyle = LIME; g.stroke();
      g.save(); g.translate(0, 0); for (const [px, py] of [[380, 270], [470, 255], [580, 262], [670, 300]]) { g.save(); g.translate(px, py); g.scale(.6, .6); A.palm(0, 0, r); g.restore(); } g.restore();
      A.boatBg(90, 540, r); A.boatBg(760, 580, r);
    } else {
      rosette(800, 150, 110, 110, rng(7)); A.hills(-20, 330, r); A.hills(640, 330, r);
      A.house(20, 430, r, 0); A.temple(250, 430, r); A.palm(480, 430, r); A.house(820, 430, r, 1);
      Ln(0, 430, 1000, 430); for (let k = 0; k < 10; k++) Ln(20 + k * 100, 500, 70 + k * 100, 500); Ln(0, 570, 1000, 570);
      A.bus(200, 560, false); A.busStand(560, 560);
    }
    g.restore(); lw = plw; setInk();
  }

  const MOT = { auto: null, deepa, kalasha, pair, peacock: (x, y, w, h, r) => peacock(x, y, w, h, r, false), lotus, rosette, fish, elephants, kite, star, crescent, cake, none: () => {} };

  /* ---------- occasions and default words ---------- */
  const OCC = {
    deepavali: { motif: 'deepa', diyas: 1, en: ['Happy Deepavali', 'May the lamps of Deepavali fill your home with light, joy and good health.'], kn: ['ದೀಪಾವಳಿ ಹಬ್ಬದ ಶುಭಾಶಯಗಳು', 'ದೀಪಗಳ ಬೆಳಕು ನಿಮ್ಮ ಮನೆಯಲ್ಲಿ ಸಂತೋಷ ತರಲಿ'], hi: ['दीपावली की शुभकामनाएँ', 'दीपों का यह पर्व आपके घर में खुशियाँ और रोशनी लाए'] },
    ugadi: { motif: 'kalasha', en: ['Happy Ugadi', 'A new year of good health, good harvests and good company.'], kn: ['ಯುಗಾದಿ ಹಬ್ಬದ ಶುಭಾಶಯಗಳು', 'ಹೊಸ ವರ್ಷ ಹೊಸ ಹರುಷ ತರಲಿ'], hi: ['उगादी की शुभकामनाएँ', 'नया साल आपके जीवन में नई खुशियाँ लाए'] },
    sankranti: { motif: 'kite', en: ['Happy Makara Sankranti', 'Eat ellu-bella and speak sweet words.'], kn: ['ಮಕರ ಸಂಕ್ರಾಂತಿಯ ಶುಭಾಶಯಗಳು', 'ಎಳ್ಳು ಬೆಲ್ಲ ತಿಂದು ಒಳ್ಳೆ ಮಾತಾಡಿ'], hi: ['मकर संक्रांति की शुभकामनाएँ', 'तिल-गुड़ खाइए, मीठा-मीठा बोलिए'] },
    ganesh: { motif: 'elephants', en: ['Happy Ganesh Chaturthi', 'May Ganapati remove every obstacle from your path.'], kn: ['ಗಣೇಶ ಚತುರ್ಥಿಯ ಶುಭಾಶಯಗಳು', 'ಗಣಪತಿ ನಿಮ್ಮ ಎಲ್ಲಾ ವಿಘ್ನಗಳನ್ನು ದೂರ ಮಾಡಲಿ'], hi: ['गणेश चतुर्थी की शुभकामनाएँ', 'गणपति बप्पा आपके सारे विघ्न दूर करें'] },
    christmas: { motif: 'star', en: ['Merry Christmas', 'Peace, joy and warm wishes to you and your family.'], kn: ['ಕ್ರಿಸ್ಮಸ್ ಹಬ್ಬದ ಶುಭಾಶಯಗಳು', 'ನಿಮಗೂ ನಿಮ್ಮ ಕುಟುಂಬದವರಿಗೂ ಶಾಂತಿ ಮತ್ತು ಸಂತೋಷ ಸಿಗಲಿ'], hi: ['क्रिसमस की शुभकामनाएँ', 'आपको और आपके परिवार को शांति और खुशियाँ मिलें'] },
    eid: { motif: 'crescent', en: ['Eid Mubarak', 'Wishing you and your family peace, happiness and togetherness.'], kn: ['ಈದ್ ಮುಬಾರಕ್', 'ನಿಮಗೂ ನಿಮ್ಮ ಕುಟುಂಬದವರಿಗೂ ಶಾಂತಿ ಮತ್ತು ಸಂತೋಷ ಸಿಗಲಿ'], hi: ['ईद मुबारक', 'आपको और आपके परिवार को अमन और खुशियाँ मिलें'] },
    birthday: { motif: 'cake', en: ['Happy Birthday', 'Wishing you a year full of laughter, good food and good friends.'], kn: ['ಹುಟ್ಟುಹಬ್ಬದ ಶುಭಾಶಯಗಳು', 'ನೂರು ಕಾಲ ಸುಖವಾಗಿ ಬಾಳಿ'], hi: ['जन्मदिन की शुभकामनाएँ', 'आपका हर दिन खुशियों से भरा रहे'] },
    wedding: { motif: 'pair', en: ['Happy Married Life', 'Wishing you both a lifetime of love and laughter.'], kn: ['ಮದುವೆಯ ಶುಭಾಶಯಗಳು', 'ನಿಮ್ಮಿಬ್ಬರ ಬಾಳು ಸುಖವಾಗಿರಲಿ'], hi: ['विवाह की हार्दिक शुभकामनाएँ', 'आप दोनों का जीवन प्रेम और खुशियों से भरा रहे'] },
    thanks: { motif: 'lotus', en: ['Thank you', 'For your help, your time and your kindness.'], kn: ['ಧನ್ಯವಾದಗಳು', 'ನಿಮ್ಮ ಸಹಾಯ ಮತ್ತು ಪ್ರೀತಿಗೆ'], hi: ['धन्यवाद', 'आपकी मदद और प्यार के लिए'] },
    custom: { motif: 'rosette', en: ['Best wishes', 'Write your own message here.'], kn: ['ಶುಭಾಶಯಗಳು', 'ನಿಮ್ಮ ಸಂದೇಶ ಇಲ್ಲಿ ಬರೆಯಿರಿ'], hi: ['शुभकामनाएँ', 'अपना संदेश यहाँ लिखें'] }
  };
  const FROM = { en: 'With love, from all of us', kn: 'ಇಂತಿ ನಿಮ್ಮವರು', hi: 'आपके अपने' };
  const DEF = {
    poster: { en: ['Your event name', 'A line or two about the event: what it is, who it is for, and what to bring.', 'Saturday, 10 am', 'Venue, town', 'Organised by'], kn: ['ಕಾರ್ಯಕ್ರಮದ ಹೆಸರು', 'ಕಾರ್ಯಕ್ರಮದ ಬಗ್ಗೆ ಒಂದೆರಡು ಸಾಲುಗಳು', 'ಶನಿವಾರ, ಬೆಳಿಗ್ಗೆ 10 ಗಂಟೆ', 'ಸ್ಥಳ, ಊರು', 'ಆಯೋಜಕರು'], hi: ['कार्यक्रम का नाम', 'कार्यक्रम के बारे में एक-दो पंक्तियाँ', 'शनिवार, सुबह 10 बजे', 'स्थान, शहर', 'आयोजक'] },
    logo: { en: ['Your name', 'Your tagline', 'YN', 'Est. 2026'], kn: ['ನಿಮ್ಮ ಹೆಸರು', 'ನಿಮ್ಮ ಘೋಷವಾಕ್ಯ', 'ನ', '2026'], hi: ['आपका नाम', 'आपका नारा', 'आ', '2026'] },
    message: { en: ['Good morning! May your day be as bright as a sunrise over the Sharavati.', ''], kn: ['ಶುಭೋದಯ! ನಿಮ್ಮ ದಿನ ಶುಭವಾಗಿರಲಿ', ''], hi: ['सुप्रभात! आपका दिन मंगलमय हो', ''] }
  };
  const SIZES = { a4: [1240, 1754, 'A4 poster for printing'], insta: [1080, 1080, 'Square post (Instagram)'], story: [1080, 1920, 'Status or story (tall)'], card: [1500, 1050, 'Greeting card (wide)'], logo: [1000, 1000, 'Square logo'] };
  const KSIZES = { poster: ['a4', 'insta', 'story'], card: ['card', 'insta', 'story'], logo: ['logo'], message: ['insta', 'story', 'card'], invite: ['a4', 'story', 'insta'], postcard: ['card', 'insta', 'story'] };
  const LABELS = { poster: { title: 'Title', sub: 'Details', when: 'Date and time', where: 'Place', foot: 'Organised by' }, card: { title: 'Greeting', sub: 'Message', where: 'From' }, logo: { title: 'Name', sub: 'Tagline', when: 'Initials (1 to 3 letters)', where: 'Since' }, message: { title: 'Message', sub: 'Said by (optional)' }, invite: { title: 'Names (or family name)', sub: 'Invitation message', when: 'Date and time', where: 'Venue', foot: 'From' }, postcard: { title: 'Big words', sub: 'Message (optional)', where: 'Place name' } };

  /* ---------- layouts ---------- */
  function frames(W, H, r, border) {
    const u = Math.min(W, H), m = Math.round(u * .018), t = Math.round(u * .056);
    frame(m, m, W - 2 * m, H - 2 * m, t, BK.includes(border) ? border : pick(r, BK));
    const o = m + t + Math.round(u * .008), t2 = Math.round(t * .45); frame(o, o, W - 2 * o, H - 2 * o, t2, pick(r, ['beads', 'diamond', 'leaf', 'zig']));
    const X = o + t2 + Math.round(u * .014); return { X, Y: X, IW: W - 2 * X, IH: H - 2 * X };
  }
  function infoBox(text, x, y, w, h) {
    g.strokeRect(x, y, w, h); g.strokeRect(x + lw * 2, y + lw * 2, w - lw * 4, h - lw * 4);
    const b = fit(text, sfont, w - h * .7, h * .7, h * .42, 12, 1.15); put(b, x + w / 2, y + (h - b.h) / 2);
    for (const qx of [x + h * .22, x + w - h * .22]) { petal(qx, y + h / 2, 0, h * .12, h * .05, 1); petal(qx, y + h / 2, Math.PI, h * .12, h * .05, 1); }
  }
  function poster(s, W, H, r) {
    const { X, Y, IW, IH } = frames(W, H, r, s.border), cx = X + IW / 2, P = IW * .05;
    const headH = IH * (H > W * 1.3 ? .3 : .34), mot = s.motif === 'auto' ? (IW > headH * 1.6 ? 'pair' : 'kalasha') : s.motif;
    panel(X, Y, IW, headH, art(MOT[mot] || MOT.kalasha), r, true);
    const top = Y + headH + IH * .02, avail = Y + IH - top, blocks = [];
    const tb = fit(s.title, tfont, IW - 2 * P, avail * .3, IW * .13, 22, 1.1); blocks.push({ h: tb.h, draw: y => put(tb, cx, y, s.letter) });
    const dv = Math.max(14, IW * .028); blocks.push({ h: dv, draw: y => { g.save(); g.translate(X + IW * .22, y); band('beads', IW * .56, dv, 0); g.restore(); } });
    const db = fit(s.sub, bfont, IW - 4 * P, avail * .24, IW * .046, 13, 1.38); if (db.lines.length) blocks.push({ h: db.h, draw: y => put(db, cx, y) });
    const info = [s.when, s.where].filter(Boolean);
    if (info.length) {
      const side = IW > 700 && info.length === 2, bh = Math.min(avail * .13, IW * .12), bw = side ? (IW - 3 * P) / 2 : IW - 4 * P;
      blocks.push({ h: side ? bh : bh * info.length + P * .4 * (info.length - 1), draw: y => info.forEach((t, i) => side ? infoBox(t, X + P + i * (bw + P), y, bw, bh) : infoBox(t, cx - bw / 2, y + i * (bh + P * .4), bw, bh)) });
    }
    if (s.foot) { const fb = fit(s.foot, bfont, IW - 6 * P, avail * .07, IW * .034, 12, 1.2); blocks.push({ h: fb.h, draw: y => { put(fb, cx, y); g.font = fb.f; const tw = Math.max(...fb.lines.map(l => g.measureText(l).width)) / 2 + fb.s; rosette(cx - tw - fb.s * 1.2, y + fb.h / 2 - fb.s * .6, fb.s * 1.2, fb.s * 1.2, r); rosette(cx + tw, y + fb.h / 2 - fb.s * .6, fb.s * 1.2, fb.s * 1.2, r); } }); }
    stack(blocks, top, avail, IH * .015);
  }
  function card(s, W, H, r) {
    const { X, Y, IW, IH } = frames(W, H, r, s.border), o = OCC[s.occ] || OCC.custom, mot = s.motif === 'auto' ? o.motif : s.motif, cx0 = X + IW / 2;
    const th = Math.min(IH * .13, IW * .1); toran(X, Y, IW, th);
    let x = X, w = IW, y = Y + th * 1.05, h = IH - th * 1.05;
    if (o.diyas && s.motif === 'auto') { const dh = Math.min(h * .12, IW * .07); diyas(X + IW * .05, Y + IH - dh, IW * .9, dh); h -= dh * 1.1; }
    const blocks = [];
    if (W > H * 1.2) { const pw = IW * .4; panel(X, y, pw, h, art(MOT[mot] || MOT.rosette), r, true); x = X + pw + IW * .03; w = IW - pw - IW * .03; }
    else { const mh = h * (PH.art ? .4 : .34); blocks.push({ h: mh, draw: yy => art(MOT[mot] || MOT.rosette)(X + IW * .15, yy, IW * .7, mh, r) }); }
    const cx = x + w / 2, P = w * .05;
    const tb = fit(s.title, tfont, w - 2 * P, h * .3, w * .14, 22, 1.1); blocks.push({ h: tb.h, draw: yy => put(tb, cx, yy, s.letter) });
    const dv = Math.max(12, w * .03); blocks.push({ h: dv, draw: yy => { g.save(); g.translate(cx - w * .25, yy); band('scallop', w * .5, dv, 0); g.restore(); } });
    const mb = fit(s.sub, bfont, w - 3 * P, h * .24, w * .068, 13, 1.38); if (mb.lines.length) blocks.push({ h: mb.h, draw: yy => put(mb, cx, yy) });
    const fb = fit(s.where, sfont, w - 4 * P, h * .08, w * .042, 12, 1.2); if (fb.lines.length) blocks.push({ h: fb.h, draw: yy => put(fb, cx, yy) });
    stack(blocks, y, h, h * .015);
  }
  function arcText(text, cx, cy, R, start, f, bottom) {
    g.font = f; const chars = [...text], ws = chars.map(c => g.measureText(c).width), total = ws.reduce((a, b) => a + b, 0) + (chars.length - 1) * 2;
    let a = start - (bottom ? -1 : 1) * total / R / 2; g.textAlign = 'center'; g.textBaseline = 'middle';
    chars.forEach((c, i) => { const da = (ws[i] / 2) / R; a += (bottom ? -1 : 1) * da; g.save(); g.translate(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.rotate(a + (bottom ? -Math.PI / 2 : Math.PI / 2)); g.fillText(c, 0, 0); g.restore(); a += (bottom ? -1 : 1) * (da + 2 / R); });
  }
  function logo(s, W, H, r) {
    const latin = LATIN.test(s.title + s.sub), cx = W / 2, R = latin ? W * .42 : W * .3, cy = latin ? H / 2 : H * .38;
    lw = Math.max(3, W / 260); setInk();
    C(cx, cy, R, 0); C(cx, cy, R * .965, 0);
    const ring = pick(r, ['beads', 'petals', 'zig']), n = 48;
    for (let i = 0; i < n; i++) { const a = i / n * TAU, rr = R * .93; if (ring === 'beads') C(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, R * .012, 1); else if (ring === 'petals') petal(cx + Math.cos(a) * R * .9, cy + Math.sin(a) * R * .9, a, R * .05, R * .012, 1); else { const a2 = (i + .5) / n * TAU; Ln(cx + Math.cos(a) * R * .9, cy + Math.sin(a) * R * .9, cx + Math.cos(a2) * R * .945, cy + Math.sin(a2) * R * .945, cx + Math.cos(a + TAU / n) * R * .9, cy + Math.sin(a + TAU / n) * R * .9); } }
    C(cx, cy, R * .87, 0); const ri = latin ? R * .6 : R * .84; C(cx, cy, ri, 0); C(cx, cy, ri * .95, 0);
    if (latin) {
      const ts = Math.min(R * .16, R * 4.2 / Math.max(6, s.title.length));
      g.fillStyle = LIME; arcText(s.title.toUpperCase(), cx, cy, R * .735, -Math.PI / 2, `600 ${ts}px Figtree, sans-serif`, false);
      if (s.sub) arcText(s.sub, cx, cy, R * .735, Math.PI / 2, `500 ${Math.min(ts * .72, R * 3 / Math.max(6, s.sub.length))}px Figtree, sans-serif`, true);
      for (const a of [0, Math.PI]) { const qx = cx + Math.cos(a) * R * .735, qy = cy; starShape(qx, qy, R * .035, 5, .45); g.fill(); }
    }
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; petal(cx + Math.cos(a) * ri * .86, cy + Math.sin(a) * ri * .86, a + Math.PI, ri * .1, ri * .03, 1); }
    const ini = s.when || (s.title || '?').slice(0, 1);
    const ib = fit(ini, tfont, ri * 1.25, ri * .95, ri * .95, 20, 1.05); put(ib, cx, cy - ib.h / 2 - (s.where ? ri * .1 : 0), s.letter);
    if (s.where) { const yb = fit(s.where, sfont, ri * .9, ri * .2, ri * .15, 10, 1.1); put(yb, cx, cy + ib.h / 2 - ri * .02); }
    if (!latin) {
      const nb = fit(s.title, tfont, W * .84, H * .14, W * .11, 18, 1.1); put(nb, cx, cy + R + H * .04, s.letter);
      const sb = fit(s.sub, bfont, W * .8, H * .08, W * .05, 12, 1.25); put(sb, cx, cy + R + H * .05 + nb.h);
    }
  }
  function message(s, W, H, r) {
    const { X, Y, IW, IH } = frames(W, H, r, s.border), cx = X + IW / 2, P = IW * .07;
    const th = Math.min(IH * .12, IW * .1); toran(X, Y, IW, th);
    const y = Y + th * 1.1, h = IH - th * 1.1, blocks = [];
    const q = Math.min(IW * .09, h * .08); blocks.push({ h: q, draw: yy => { for (const k of [-1, 1]) for (const j of [0, 1]) { const qx = cx + k * q * .55 + j * q * .45 - q * .22; C(qx, yy + q * .35, q * .2, 1); petal(qx + q * .15, yy + q * .4, 1.9, q * .55, q * .1, 1); } } });
    const tb = fit(s.title, tfont, IW - 2 * P, h * .5, IW * .17, 22, 1.18); blocks.push({ h: tb.h, draw: yy => put(tb, cx, yy, s.letter) });
    if (s.sub) { const ab = fit('— ' + s.sub, sfont, IW - 4 * P, h * .07, IW * .045, 12, 1.2); blocks.push({ h: ab.h, draw: yy => put(ab, cx, yy) }); }
    const mot = s.motif === 'auto' ? 'lotus' : s.motif, mh = Math.min(h * .2, IW * .3); blocks.push({ h: PH.art ? mh * 1.6 : mh, draw: yy => art(MOT[mot] || MOT.lotus)(cx - mh, yy, mh * 2, PH.art ? mh * 1.6 : mh, r) });
    stack(blocks, y, h, h * .02);
  }
  const INV = {
    wedding: { motif: 'pair', head: { en: 'Shubha Vivaha', kn: 'ಶುಭ ವಿವಾಹ', hi: 'शुभ विवाह' },
      en: ['Ananya & Rohan', 'We request the pleasure of your company at our wedding, and your blessings as we begin our life together.', 'Sunday 7 February 2027, 11:30 am', 'Kalyana Mantapa, Honnavar', 'With love from both families'],
      kn: ['ಅನನ್ಯಾ ಮತ್ತು ರೋಹನ್', 'ನಮ್ಮ ವಿವಾಹ ಸಮಾರಂಭಕ್ಕೆ ತಾವು ಆಗಮಿಸಿ ವಧೂವರರನ್ನು ಆಶೀರ್ವದಿಸಬೇಕೆಂದು ಕೋರುತ್ತೇವೆ', '7 ಫೆಬ್ರವರಿ 2027, ಬೆಳಿಗ್ಗೆ 11:30', 'ಕಲ್ಯಾಣ ಮಂಟಪ, ಹೊನ್ನಾವರ', 'ಎರಡೂ ಕುಟುಂಬದವರಿಂದ'],
      hi: ['अनन्या और रोहन', 'हमारे विवाह समारोह में पधारकर वर-वधू को आशीर्वाद दें', '7 फ़रवरी 2027, सुबह 11:30 बजे', 'कल्याण मंडप, होन्नावर', 'दोनों परिवारों की ओर से'] },
    house: { motif: 'kalasha', head: { en: 'Housewarming', kn: 'ಗೃಹಪ್ರವೇಶ', hi: 'गृह प्रवेश' },
      en: ['The Bhat family', 'invite you to bless our new home with your presence.', 'Thursday 15 April 2027, 9 am', 'Our new home, near the bus stand, Honnavar', 'You are warmly welcome'],
      kn: ['ಭಟ್ ಕುಟುಂಬ', 'ನಮ್ಮ ಹೊಸ ಮನೆಯ ಗೃಹಪ್ರವೇಶಕ್ಕೆ ತಾವು ಆಗಮಿಸಿ ಆಶೀರ್ವದಿಸಬೇಕೆಂದು ಕೋರುತ್ತೇವೆ', '15 ಏಪ್ರಿಲ್ 2027, ಬೆಳಿಗ್ಗೆ 9 ಗಂಟೆ', 'ನಮ್ಮ ಹೊಸ ಮನೆ, ಹೊನ್ನಾವರ', 'ಆತ್ಮೀಯ ಸ್ವಾಗತ'],
      hi: ['भट परिवार', 'हमारे नए घर के गृह प्रवेश में पधारकर आशीर्वाद दें', '15 अप्रैल 2027, सुबह 9 बजे', 'हमारा नया घर, होन्नावर', 'सादर आमंत्रण'] },
    naming: { motif: 'lotus', head: { en: 'Naming ceremony', kn: 'ನಾಮಕರಣ', hi: 'नामकरण संस्कार' },
      en: ['Baby Shravya', "Please join us for our daughter's naming ceremony and bless her with your love.", 'Sunday 2 May 2027, 10 am', 'Our home, Honnavar', 'With joy, the family'],
      kn: ['ಶ್ರಾವ್ಯ', 'ನಮ್ಮ ಮಗಳ ನಾಮಕರಣ ಸಮಾರಂಭಕ್ಕೆ ತಾವು ಆಗಮಿಸಿ ಆಶೀರ್ವದಿಸಿ', '2 ಮೇ 2027, ಬೆಳಿಗ್ಗೆ 10 ಗಂಟೆ', 'ನಮ್ಮ ಮನೆ, ಹೊನ್ನಾವರ', 'ಸಂತಸದಿಂದ, ಕುಟುಂಬದವರು'],
      hi: ['श्राव्या', 'हमारी बेटी के नामकरण संस्कार में पधारकर आशीर्वाद दें', '2 मई 2027, सुबह 10 बजे', 'हमारा घर, होन्नावर', 'हर्ष सहित, परिवार'] }
  };
  function invite(s, W, H, r) {
    const { X, Y, IW, IH } = frames(W, H, r, s.border), cx = X + IW / 2, P = IW * .05, t = INV[s.itype] || INV.wedding;
    const headH = IH * (H > W * 1.3 ? .27 : .3), mot = s.motif === 'auto' ? t.motif : s.motif;
    panel(X, Y, IW, headH, art(MOT[mot] || MOT.pair), r, true);
    const top = Y + headH + IH * .015, avail = Y + IH - top, blocks = [];
    const hd = t.head[s.lang] || t.head.en, hb = fit(hd, sfont, IW * .6, avail * .07, IW * .045, 12, 1.2);
    blocks.push({ h: hb.h, draw: y => { put(hb, cx, y); g.font = hb.f; const tw = g.measureText(hd).width / 2 + hb.s * .8; for (const k of [-1, 1]) { petal(cx + k * tw, y + hb.h / 2, k > 0 ? 0 : Math.PI, hb.s * 1.6, hb.s * .2, 1); C(cx + k * (tw + hb.s * 1.9), y + hb.h / 2, hb.s * .14, 1); } } });
    const nb = fit(s.title, tfont, IW - 2 * P, avail * .24, IW * .12, 22, 1.1); blocks.push({ h: nb.h, draw: y => put(nb, cx, y, s.letter) });
    const dv = Math.max(14, IW * .026); blocks.push({ h: dv, draw: y => { g.save(); g.translate(X + IW * .25, y); band('scallop', IW * .5, dv, 0); g.restore(); } });
    const mb = fit(s.sub, bfont, IW - 4 * P, avail * .22, IW * .058, 13, 1.38); if (mb.lines.length) blocks.push({ h: mb.h, draw: y => put(mb, cx, y) });
    const info = [s.when, s.where].filter(Boolean), bh = Math.min(avail * .1, IW * .1), bw = IW - 4 * P;
    if (info.length) blocks.push({ h: bh * info.length + P * .35 * (info.length - 1), draw: y => info.forEach((tx, i) => infoBox(tx, cx - bw / 2, y + i * (bh + P * .35), bw, bh)) });
    if (s.foot) { const fb = fit(s.foot, sfont, IW - 6 * P, avail * .06, IW * .036, 12, 1.2); blocks.push({ h: fb.h, draw: y => put(fb, cx, y) }); }
    stack(blocks, top, avail, IH * .012);
  }
  const PLACES = { river: { en: 'Sharavati river', kn: 'ಶರಾವತಿ ನದಿ', hi: 'शरावती नदी' }, beach: { en: 'Kasarkod beach', kn: 'ಕಾಸರಕೋಡ ಕಡಲತೀರ', hi: 'कासरकोड समुद्र तट' }, island: { en: 'Mavinakurve island', kn: 'ಮಾವಿನಕುರ್ವೆ ದ್ವೀಪ', hi: 'माविनकुर्वे द्वीप' }, bus: { en: 'The 7:40 bus', kn: '7:40ರ ಬಸ್', hi: '7:40 की बस' } };
  function postcard(s, W, H, r) {
    const { X, Y, IW, IH } = frames(W, H, r, s.border);
    const capH = s.sub ? Math.min(IH * .2, IW * .16) : 0, sh = IH - capH - (capH ? IH * .02 : 0);
    g.strokeRect(X, Y, IW, sh);
    if (PH.art) photoDraw(X + lw * 2, Y + lw * 2, IW - lw * 4, sh - lw * 4, 'rect'); else scene(s.scene, X + lw * 2, Y + lw * 2, IW - lw * 4, sh - lw * 4, r);
    const bw = IW * .8, tb = fit(s.title, tfont, bw * .88, sh * .2, IW * .085, 20, 1.08), bh = tb.h + IW * .035, by = Y + sh * .05;
    g.fillStyle = RED; g.fillRect(X + (IW - bw) / 2, by, bw, bh); g.fillStyle = LIME; g.strokeRect(X + (IW - bw) / 2, by, bw, bh); g.strokeRect(X + (IW - bw) / 2 + lw * 2.5, by + lw * 2.5, bw - lw * 5, bh - lw * 5);
    put(tb, X + IW / 2, by + (bh - tb.h) / 2, s.letter);
    if (s.where) { const pb = fit(s.where, sfont, IW * .5, sh * .07, IW * .03, 11, 1.2), pw = Math.max(...pb.lines.map(l => { g.font = pb.f; return g.measureText(l).width; })) + pb.s * 1.4, ph = pb.h + pb.s * .5; g.fillStyle = RED; g.fillRect(X + IW * .03, Y + sh - ph - IW * .03, pw, ph); g.fillStyle = LIME; g.strokeRect(X + IW * .03, Y + sh - ph - IW * .03, pw, ph); put(pb, X + IW * .03 + pw / 2, Y + sh - ph - IW * .03 + pb.s * .25); }
    const st = Math.min(IW, sh) * .17, sx = X + IW - st - IW * .03, sy = Y + sh - st - IW * .03;
    g.fillStyle = RED; g.fillRect(sx, sy, st, st); g.fillStyle = LIME; g.save(); g.setLineDash([lw * 1.2, lw * 1.6]); g.strokeRect(sx, sy, st, st); g.restore(); g.strokeRect(sx + st * .08, sy + st * .08, st * .84, st * .84); peacock(sx + st * .12, sy + st * .1, st * .76, st * .8, r, false);
    if (capH) { const mb = fit(s.sub, bfont, IW * .9, capH * .9, IW * .045, 12, 1.35); put(mb, X + IW / 2, Y + sh + IH * .02 + (capH - mb.h) / 2); }
  }
  function swapColours(W, H) {
    const id = g.getImageData(0, 0, W, H), a = id.data;
    for (let i = 0; i < a.length; i += 4) { const t = Math.min(1, Math.max(0, (a[i] - 139) / 102)), u = 1 - t; a[i] = 139 + 102 * u; a[i + 1] = 54 + 180 * u; a[i + 2] = 38 + 181 * u; }
    g.putImageData(id, 0, 0);
  }

  /* ---------- the form ---------- */
  let seed = 11;
  const F = ['kind', 'lang', 'occ', 'itype', 'scene', 'size', 'title', 'sub', 'when', 'where', 'foot', 'motif', 'border', 'letter', 'swap'];
  function read() { const o = {}; for (const k of F) { const el = $('d-' + k); o[k] = el.type === 'checkbox' ? el.checked : el.value.trim ? el.value.trim() : el.value; } return o; }
  function write(o) { for (const k of F) if (k in o) { const el = $('d-' + k); if (el.type === 'checkbox') el.checked = !!o[k]; else el.value = o[k]; } }
  function render(spec, sd) {
    const s = spec || read(), sz = SIZES[s.size] || SIZES[KSIZES[s.kind][0]], W = sz[0], H = sz[1], r = rng(sd || seed);
    size(W, H); lw = Math.max(3, Math.min(W, H) / 330); wall(W, H); setInk();
    try { ({ poster, card, logo, message, invite, postcard })[s.kind](s, W, H, r); } catch (e) { console.error(e); }
    if (s.swap) swapColours(W, H);
    finish(W, H);
  }
  function relabel(kind) {
    const L = LABELS[kind];
    for (const k of ['title', 'sub', 'when', 'where', 'foot']) { const wrap = $('w-' + k); wrap.classList.toggle('hide', !L[k]); if (L[k]) $('l-' + k).textContent = L[k]; }
    $('w-occ').classList.toggle('hide', kind !== 'card'); $('w-itype').classList.toggle('hide', kind !== 'invite'); $('w-scene').classList.toggle('hide', kind !== 'postcard'); $('w-photo').classList.toggle('hide', kind === 'logo');
    const sel = $('d-size'), cur = sel.value; sel.textContent = '';
    for (const k of KSIZES[kind]) { const o = document.createElement('option'); o.value = k; o.textContent = SIZES[k][2]; sel.appendChild(o); }
    sel.value = KSIZES[kind].includes(cur) ? cur : KSIZES[kind][0];
    $('w-motif').classList.toggle('hide', kind === 'logo' || kind === 'postcard');
  }
  function defaults() {
    const s = read(), lang = s.lang;
    if (s.kind === 'card') { const o = OCC[s.occ] || OCC.custom; write({ title: o[lang][0], sub: o[lang][1], where: FROM[lang] }); }
    else if (s.kind === 'invite') { const d = (INV[s.itype] || INV.wedding)[lang]; write({ title: d[0], sub: d[1], when: d[2], where: d[3], foot: d[4] }); }
    else if (s.kind === 'postcard') { const d = { en: 'Greetings from Honnavar', kn: 'ಹೊನ್ನಾವರದಿಂದ ಶುಭಾಶಯಗಳು', hi: 'होन्नावर से शुभकामनाएँ' }; write({ title: d[lang], sub: '', where: (PLACES[s.scene] || PLACES.river)[lang] }); }
    else { const d = DEF[s.kind][lang]; write({ title: d[0], sub: d[1], when: d[2] || '', where: d[3] || '', foot: d[4] || '' }); }
  }
  const EX = [
    { name: 'Workshop poster', kind: 'poster', size: 'a4', lang: 'en', title: 'Kaavi Carving Workshop', sub: 'Learn to carve red laterite and white lime with local masons. All ages welcome. Bring an old cloth.', when: 'Saturday 14 December, 10 am', where: 'Temple hall, Honnavar', foot: 'Sample poster: change every line to your own', motif: 'pair', border: 'scallop', swap: false, occ: 'custom', s: 5 },
    { name: 'Deepavali card (Kannada)', kind: 'card', size: 'card', lang: 'kn', occ: 'deepavali', title: OCC.deepavali.kn[0], sub: OCC.deepavali.kn[1], where: FROM.kn, motif: 'auto', border: 'diamond', swap: false, s: 8 },
    { name: 'Ganesh Chaturthi (Hindi)', kind: 'card', size: 'insta', lang: 'hi', occ: 'ganesh', title: OCC.ganesh.hi[0], sub: OCC.ganesh.hi[1], where: FROM.hi, motif: 'auto', border: 'zig', swap: false, s: 3 },
    { name: 'Sankranti status (Kannada)', kind: 'card', size: 'story', lang: 'kn', occ: 'sankranti', title: OCC.sankranti.kn[0], sub: OCC.sankranti.kn[1], where: FROM.kn, motif: 'auto', border: 'wave', swap: true, s: 4 },
    { name: 'Shop logo', kind: 'logo', size: 'logo', lang: 'en', title: 'Sharavati Crafts', sub: 'Handmade in Honnavar', when: 'SC', where: 'EST. 2026', motif: 'none', border: 'beads', letter: 'inlay', swap: false, occ: 'custom', s: 6 },
    { name: 'Proverb card (Kannada)', kind: 'message', size: 'story', lang: 'kn', title: 'ಕೈ ಕೆಸರಾದರೆ ಬಾಯಿ ಮೊಸರು', sub: 'ಕನ್ನಡ ಗಾದೆ', motif: 'lotus', border: 'leaf', swap: false, occ: 'custom', s: 2 },
    { name: 'Yoga camp poster (Hindi)', kind: 'poster', size: 'insta', lang: 'hi', title: 'योग शिविर', sub: 'सुबह की ताज़ी हवा में योग सीखें। सभी का स्वागत है।', when: '1 जनवरी, सुबह 6 बजे', where: 'कासरकोड समुद्र तट', foot: 'नमूना पोस्टर', motif: 'lotus', border: 'beads', swap: false, occ: 'custom', s: 9 },
    { name: 'Wedding invitation', kind: 'invite', size: 'a4', lang: 'en', itype: 'wedding', title: INV.wedding.en[0], sub: INV.wedding.en[1], when: INV.wedding.en[2], where: INV.wedding.en[3], foot: INV.wedding.en[4], motif: 'auto', border: 'scallop', letter: 'inlay', swap: false, occ: 'custom', s: 21 },
    { name: 'Gruhapravesha (Kannada)', kind: 'invite', size: 'story', lang: 'kn', itype: 'house', title: INV.house.kn[0], sub: INV.house.kn[1], when: INV.house.kn[2], where: INV.house.kn[3], foot: INV.house.kn[4], motif: 'auto', border: 'diamond', letter: 'solid', swap: false, occ: 'custom', s: 22 },
    { name: 'Honnavar postcard', kind: 'postcard', size: 'card', lang: 'en', scene: 'river', title: 'Greetings from Honnavar', sub: '', where: 'Sharavati river', letter: 'outline', motif: 'none', border: 'wave', swap: false, occ: 'custom', s: 23 },
    { name: 'Kasarkod postcard', kind: 'postcard', size: 'card', lang: 'kn', scene: 'beach', title: 'ಹೊನ್ನಾವರದಿಂದ ಶುಭಾಶಯಗಳು', sub: '', where: PLACES.beach.kn, letter: 'solid', motif: 'none', border: 'zig', swap: false, occ: 'custom', s: 24 },
    { name: 'The 7:40 bus postcard', kind: 'postcard', size: 'insta', lang: 'en', scene: 'bus', title: 'Missed the bus again', sub: 'Wish you were here. The bus certainly was.', where: 'Honnavar bus stand', letter: 'inlay', motif: 'none', border: 'beads', swap: false, occ: 'custom', s: 25 },
    { name: 'Birthday card', kind: 'card', size: 'insta', lang: 'en', occ: 'birthday', title: 'Happy Birthday, Ammu!', sub: OCC.birthday.en[1], where: 'From Appu and the gang', motif: 'auto', border: 'scallop', swap: false, s: 12 }
  ];
  function load(ex) { write({ kind: ex.kind, lang: ex.lang, occ: ex.occ || 'custom', itype: ex.itype || 'wedding', scene: ex.scene || 'river', letter: ex.letter || 'solid' }); relabel(ex.kind); write(ex); seed = ex.s; render(); }
  async function thumbs() {
    const box = $('d-examples'); if (box.dataset.done) return; box.dataset.done = '1';
    for (const ex of EX) {
      const b = document.createElement('button'); b.className = 'ex'; b.type = 'button';
      const im = document.createElement('img'); im.alt = ''; const sp = document.createElement('span'); sp.textContent = ex.name;
      b.append(im, sp); b.onclick = () => { load(ex); try { cv.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} }; box.appendChild(b);
    }
    const cur = read(), curSeed = seed;
    for (let i = 0; i < EX.length; i++) {
      await new Promise(res => setTimeout(res, 15));
      if (!active) { box.dataset.done = ''; box.textContent = ''; return; }
      const ex = EX[i]; render(ex, ex.s);
      const t = document.createElement('canvas'), sc = 220 / Math.max(cv.width, cv.height); t.width = Math.round(cv.width * sc); t.height = Math.round(cv.height * sc);
      t.getContext('2d').drawImage(cv, 0, 0, t.width, t.height); box.children[i].querySelector('img').src = t.toDataURL('image/jpeg', .8);
    }
    if (active) render(cur, curSeed);
  }
  let active = false, pend = 0;
  const rerender = () => { if (pend) return; pend = requestAnimationFrame(() => { pend = 0; if (active) render(); }); };
  $('d-kind').addEventListener('change', () => { relabel($('d-kind').value); defaults(); rerender(); });
  $('d-lang').addEventListener('change', () => { defaults(); rerender(); });
  $('d-occ').addEventListener('change', () => { defaults(); rerender(); });
  $('d-itype').addEventListener('change', () => { defaults(); rerender(); });
  $('d-scene').addEventListener('change', () => { const s = read(); write({ where: (PLACES[s.scene] || PLACES.river)[s.lang] }); rerender(); });
  $('d-pfile').addEventListener('change', e => { const f = e.target.files && e.target.files[0]; if (f) loadPhoto(f); });
  $('d-plook').addEventListener('change', makeArt); $('d-pshape').addEventListener('change', rerender);
  $('d-pclear').onclick = () => { PH.src = PH.art = null; $('d-pfile').value = ''; $('d-pclear').classList.add('hide'); $('d-pnote').textContent = ''; rerender(); };
  /* festival calendar: next festivals with a ready card */
  const FEST = [['christmas', '2026-12-25', '25 December 2026'], ['sankranti', '2027-01-14', '14 to 15 January 2027'], ['eid', '2027-03-10', 'about 9 to 10 March 2027, depending on the moon'], ['ugadi', '2027-04-07', '7 April 2027'], ['ganesh', '2027-09-04', '3 to 4 September 2027'], ['deepavali', '2027-10-29', '29 October 2027'], ['christmas', '2027-12-25', '25 December 2027']];
  const FNAME = { christmas: 'Christmas', sankranti: 'Makara Sankranti', eid: 'Eid al-Fitr', ugadi: 'Ugadi', ganesh: 'Ganesh Chaturthi', deepavali: 'Deepavali' };
  function calendar() {
    const box = $('d-cal'), now = new Date(); now.setHours(0, 0, 0, 0); box.textContent = '';
    const up = FEST.map(f => ({ f, d: new Date(f[1] + 'T00:00:00') })).filter(o => o.d >= now).slice(0, 3);
    $('w-cal').classList.toggle('hide', !up.length);
    for (const { f, d } of up) {
      const days = Math.round((d - now) / 864e5), b = document.createElement('button'); b.type = 'button';
      const t1 = document.createElement('b'); t1.textContent = FNAME[f[0]]; const t2 = document.createElement('span'); t2.textContent = f[2] + (days === 0 ? ' \u00b7 today' : ' \u00b7 in ' + days + ' days'); const t3 = document.createElement('span'); t3.textContent = 'Make a card'; t3.className = 'go';
      b.append(t1, t2, t3); b.onclick = () => { write({ kind: 'card', occ: f[0] }); relabel('card'); defaults(); seed = (Math.random() * 1e9) | 0; render(); try { cv.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} };
      box.appendChild(b);
    }
  }
  calendar();
  for (const k of ['size', 'title', 'sub', 'when', 'where', 'foot', 'motif', 'border', 'swap']) $('d-' + k).addEventListener('input', rerender);
  $('d-vary').onclick = () => { seed = (Math.random() * 1e9) | 0; render(); };
  $('d-reset').onclick = () => { defaults(); render(); };
  relabel('poster'); load(EX[0]);
  const fontsReady = (async () => {
    try { if (document.fonts && document.fonts.load) await Promise.all([document.fonts.load("40px 'Rozha One'", 'Aअ'), document.fonts.load("700 40px 'Baloo Tamma 2'", 'ಕ'), document.fonts.load("500 40px 'Baloo 2'", 'क'), document.fonts.load('600 40px Figtree', 'A')]); } catch (e) {}
  })();
  return {
    show() { active = true; render(); fontsReady.then(() => { if (active) render(); thumbs(); }); },
    hide() { active = false; }
  };
})();
