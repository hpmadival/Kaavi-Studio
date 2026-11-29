/* Catch the 7:40: an endless bus-chase runner through Honnavar, drawn in Kaavi.
   Uses the shared drawing helpers from core.js (g, lw, C, Ln, petal, bands, motifs). */
const Game = (() => {
  const $ = id => document.getElementById(id);
  const gcv = $('gcv'), gx = gcv.getContext('2d');
  const W = 960; let H = 540, GY = 430; const PX = 210, ZL = 5000, ROAD = 58;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fit() {
    const nh = (gcv.parentElement.clientWidth || 960) < 620 ? 720 : 540;
    if (nh !== H || gcv.height !== nh) { H = nh; gcv.width = W; gcv.height = H; GY = H - 110; }
  }

  /* ---------- story ---------- */
  const DAYS = [
    { t: 'Exam day', zone: 0, intro: "Appu overslept on the morning of his first college exam. The 7:40 red bus has just left Honnavar bus stand, and his hall ticket is in his pocket. Run!", m: { k: 'coin', n: 20, txt: 'Collect 20 coins for the bus fare' }, win: "The conductor rings the bell and grins. “Exam day and still sleeping, Appu? Sit, sit.”" },
    { t: "Akka's tiffin", zone: 0, intro: "Akka left for school without the tiffin Amma packed. Her school bus is already rolling past the temple. Get it to her before lunch!", m: { k: 'clean', n: 2, txt: 'Keep the tiffin safe: stumble no more than 2 times' }, win: "Akka grabs the tiffin through the window. “Did you open it?” Appu did not. Mostly." },
    { t: 'First rain', zone: 2, rain: 1, intro: "The monsoon arrives all at once. Appu has a leaky umbrella, three friends waiting at the stop, and a bus to catch across the paddy fields.", m: { k: 'umbrella', n: 3, txt: 'Grab 3 umbrellas for friends at the bus stop' }, win: "Everyone squeezes onto the bus, dripping. Somebody's umbrella pokes the conductor." },
    { t: 'Fish for Ajji', zone: 1, intro: "Ajji is visiting, and Amma wants fresh fish from the boats by the Sharavati bridge. Catch the fish the fishermen toss up, then catch the bus home.", m: { k: 'fish', n: 5, txt: "Catch 5 fish for Ajji's lunch" }, win: "Ajji inspects the fish one by one and nods. In this family, that is the highest praise." },
    { t: 'Cricket final', zone: 2, cycle: 1, intro: "The college cricket final starts at ten on the ground across the river. Appu opens the batting, and the team bus didn't wait. Pedal!", m: { k: 'ride', n: 800, txt: 'Ride 800 m without falling off the cycle' }, win: "Appu jumps off the bus with his bat still in his hand. First ball: four runs." },
    { t: 'Temple fair', zone: 0, intro: "It's the day of the temple fair, and Amma needs jasmine for the evening puja. The town is packed, the cows are everywhere, and the last bus to the fair is leaving.", m: { k: 'flower', n: 6, txt: 'Pick up 6 strings of jasmine' }, win: "The bus smells of jasmine all the way to the fair. The conductor doesn't complain." },
    { t: 'College trip', zone: 3, intro: "The class trip to the hills! Appu went back for his camera, and now the trip bus is climbing the ghat road without him.", m: { k: 'mango', n: 5, txt: 'Pick 5 mangoes on the hill path' }, win: "The whole class cheers when Appu climbs in, pockets full of mangoes. He shares. Most of them." }
  ];
  const REASONS = [
    ["ID card", "Appu forgot his ID card at home, and the college gate guard never lets anyone in without it."],
    ["Library book", "A friend left a library book on the bus stand bench. It's due today, and the fine is ten rupees."],
    ["Milk can", "Amma's milk can has to reach the dairy before the bus does. It won't wait for anyone."],
    ["Birthday sweets", "Appu promised to bring mysore pak for his friend's birthday. The box is in his bag. His friend is on the bus."],
    ["Attendance list", "The NSS camp starts today, and Appu is the one carrying the attendance list."],
    ["Cousin's bags", "Appu's cousin is arriving at the bus stand with three heavy bags, and the bus is early for once."],
    ["Rain again", "The sky is black over the Sharavati. If Appu misses this bus, the next one is in an hour, and it's going to pour."]
  ];
  const MISSIONS = [{ k: 'coin', n: 25, txt: 'Collect 25 coins' }, { k: 'fish', n: 5, txt: 'Catch 5 fish' }, { k: 'flower', n: 6, txt: 'Pick up 6 strings of jasmine' }, { k: 'mango', n: 5, txt: 'Pick 5 mangoes' }, { k: 'clean', n: 1, txt: 'Stumble no more than once' }, { k: 'umbrella', n: 3, txt: 'Grab 3 umbrellas' }];
  const WINS = ["The conductor sighs. “Appu again.”", "Appu drops into the last seat as the bus pulls away.", "The driver honks twice. That's the closest he gets to saying well done.", "The whole bus claps. Appu pretends that happens every day."];
  function dayInfo(d) {
    if (d <= DAYS.length) return DAYS[d - 1];
    const r = rng(hash(d, 4401)), rs = pick(r, REASONS);
    return { t: rs[0], zone: Math.floor(r() * 5), rain: r() < .3 ? 1 : 0, cycle: r() < .2 ? 1 : 0, intro: rs[1], m: pick(r, MISSIONS), win: pick(r, WINS) };
  }

  /* ---------- saved progress ---------- */
  let save = { day: 1, top: 1, stars: {}, coins: 0 };
  try { const s = JSON.parse(localStorage.getItem('c740') || 'null'); if (s && s.day) save = Object.assign(save, s); } catch (e) {}
  const store = () => { try { localStorage.setItem('c740', JSON.stringify(save)); } catch (e) {} };

  /* ---------- run state ---------- */
  let state = 'intro', day = save.day, info = dayInfo(day), seed = 1, startZone = 0, rain = 0;
  let px = 0, speed = 380, runT = 0, busX = 0, busV = 360, busStop = 0, busNext = 0, stops = [];
  let P, obs = [], items = [], nextObs = 0, nextItem = 0, nextMis = 0, nextCycle = 0, zoneShown = -1, banner = { t: 0, text: '' };
  let got = {}, stumbles = 0, ride = 0, rideBest = 0, coinsRun = 0, last = 0, raf = 0, active = false, flash = 0;
  const zoneAt = x => ((startZone + Math.floor(Math.max(0, x) / ZL)) % 5 + 5) % 5;
  const ZONES = ['Honnavar town', 'Sharavati bridge', 'Paddy fields', 'Hill path', 'College road'];
  const OBZ = [['dog', 'cow', 'basket', 'puddle', 'dog'], ['gap', 'fishbasket', 'barrier', 'puddle', 'gap'], ['buffalo', 'hay', 'gap', 'puddle', 'hen'], ['rock', 'log', 'monkey', 'gap', 'rock'], ['dog', 'cow', 'scooter', 'puddle', 'books']];
  const OB = { dog: [44, 30], cow: [92, 70], basket: [44, 34], puddle: [76, 0], gap: [0, 0], fishbasket: [46, 36], barrier: [60, 44], buffalo: [96, 66], hay: [56, 52], hen: [30, 26], rock: [52, 38], log: [70, 28], monkey: [36, 46], scooter: [72, 50], books: [40, 40] };

  function newRun() {
    info = dayInfo(day); seed = (Math.random() * 4294967295) >>> 0; startZone = info.zone || 0; rain = info.rain ? 1 : 0;
    px = 0; speed = 380; runT = 0; busX = 5600 + Math.min(day, 12) * 260; busV = 320 + Math.min(day, 12) * 7; busStop = 0; busNext = busX + 2400; stops = [];
    P = { h: 0, vy: 0, ground: true, jumps: 0, hold: false, ph: 0, stun: 0, inv: 0, cycle: info.cycle ? 9999 : 0, boost: 0, splash: 0, fall: 0 };
    obs = []; items = []; nextObs = 900; nextItem = 500; nextMis = 1400; nextCycle = 2600;
    got = {}; stumbles = 0; ride = 0; rideBest = 0; coinsRun = 0; zoneShown = -1; flash = 0;
  }

  /* ---------- spawning ---------- */
  function spawn() {
    while (nextObs < px + W + 400) {
      const z = zoneAt(nextObs), r = rng(hash(nextObs | 0, seed)); let t = pick(r, OBZ[z]);
      if (rain && r() < .25) t = 'puddle';
      const sz = OB[t], o = { x: nextObs, t, w: t === 'gap' ? 90 + r() * 70 : sz[0], h: sz[1], ph: r() * 6, hit: false };
      obs.push(o); nextObs += o.w + 330 + r() * 380 + speed * .4;
    }
    while (nextItem < px + W + 400) {
      const r = rng(hash(nextItem | 0, seed + 3)), arc = r() < .5;
      for (let k = 0; k < 5; k++) items.push({ x: nextItem + k * 44, y: arc ? 40 + Math.sin(k / 4 * Math.PI) * 95 : 34, k: 'coin' });
      nextItem += 520 + r() * 700;
    }
    const mk = info.m.k;
    if (['fish', 'flower', 'mango', 'umbrella'].includes(mk)) while (nextMis < px + W + 400) {
      const r = rng(hash(nextMis | 0, seed + 5)); items.push({ x: nextMis, y: 60 + r() * 90, k: mk }); nextMis += 1100 + r() * 900;
    }
    while (nextCycle < px + W + 400) {
      const r = rng(hash(nextCycle | 0, seed + 7)); items.push({ x: nextCycle, y: 30, k: r() < .55 ? 'cycle' : 'chai' }); nextCycle += 3200 + r() * 2600;
    }
    obs = obs.filter(o => o.x + o.w > px - PX - 150);
    items = items.filter(it => !it.got && it.x > px - PX - 100);
    stops = stops.filter(s => s > px - PX - 300);
  }

  /* ---------- update ---------- */
  function jump() {
    if (state !== 'run' || P.fall > 0) return;
    if (P.ground || P.jumps < 2) { P.vy = P.jumps === 0 ? (P.cycle > 0 ? 860 : 820) : 700; P.jumps++; P.ground = false; P.hold = true; }
  }
  function stumble(fromCycle) {
    if (P.inv > 0) return;
    stumbles++; ride = 0; flash = .25;
    if (P.cycle > 0) { P.cycle = 0; P.inv = 1.2; P.stun = .35; return; }
    P.stun = .8; P.inv = 1.5;
  }
  function update(dt) {
    runT += dt;
    const target = Math.min(640, 380 + runT * 6) + (P.cycle > 0 ? 130 : 0) + (P.boost > 0 ? 160 : 0);
    speed += (target - speed) * Math.min(1, dt * 3);
    let v = speed * (P.stun > 0 ? .25 : 1) * (P.splash > 0 ? .6 : 1);
    if (P.fall > 0) { P.fall -= dt; v = 0; if (P.fall <= 0) { const o = obs.find(o => o.t === 'gap' && px + 1 > o.x && px < o.x + o.w + 40); if (o) px = o.x + o.w + 20; P.h = 0; P.vy = 0; P.ground = true; P.jumps = 0; P.inv = 1.4; } }
    px += v * dt; P.ph += dt * v / 16;
    for (const k of ['stun', 'inv', 'boost', 'splash']) if (P[k] > 0) P[k] -= dt;
    if (P.cycle > 0 && P.cycle < 9000) { P.cycle -= dt; }
    if (P.cycle > 0) { ride += v * dt / 10; rideBest = Math.max(rideBest, ride); }
    if (flash > 0) flash -= dt;

    /* the bus drives, then waits at stops */
    if (busStop > 0) busStop -= dt;
    else { busX += busV * dt; if (busX >= busNext) { stops.push(busX); busStop = 3 + Math.random() * 1.5; busNext = busX + 2400 + Math.random() * 1600; } }

    for (const o of obs) if (o.t === 'dog' || o.t === 'hen') o.x -= (o.t === 'dog' ? 70 : 30) * dt;
    spawn();

    /* jumping and falling */
    if (P.fall <= 0) {
      const overGap = obs.some(o => o.t === 'gap' && px > o.x + 10 && px < o.x + o.w - 10);
      P.vy -= 2600 * dt * (P.hold && P.vy > 0 ? .55 : 1); P.h += P.vy * dt;
      if (P.h <= 0 && P.h > -24 && !overGap) { P.h = 0; P.vy = 0; if (!P.ground) { P.ground = true; P.jumps = 0; } }
      else if (P.ground) { P.ground = false; if (P.jumps === 0) P.jumps = 1; }
      if (P.h < -70) { P.fall = .9; stumbles++; ride = 0; P.cycle = P.cycle > 9000 ? 9999 : 0; flash = .3; }
    }
    /* collisions */
    const y0 = GY - P.h - 80, y1 = GY - P.h;
    for (const o of obs) {
      const sx = o.x - px + PX;
      if (o.t === 'gap') continue;
      if (o.t === 'puddle') { if (P.ground && PX > sx + 6 && PX < sx + o.w - 6 && !o.hit) { o.hit = true; P.splash = .6; } continue; }
      const oh = o.t === 'monkey' ? o.h + Math.abs(Math.sin(runT * 3 + o.ph)) * 40 : o.h;
      if (PX + 12 > sx + 7 && PX - 12 < sx + o.w - 7 && y1 > GY - oh + 7 && y0 < GY && !o.hit && P.inv <= 0) { o.hit = true; stumble(); }
    }
    for (const it of items) {
      const sx = it.x - px + PX, sy = GY - it.y;
      if (Math.abs(sx - PX) < 30 && Math.abs(sy - (GY - P.h - 40)) < 46) {
        it.got = true;
        if (it.k === 'coin') { coinsRun++; got.coin = (got.coin || 0) + 1; }
        else if (it.k === 'cycle') { P.cycle = Math.max(P.cycle, 12); }
        else if (it.k === 'chai') P.boost = 3;
        else got[it.k] = (got[it.k] || 0) + 1;
      }
    }
    const z = zoneAt(px); if (z !== zoneShown) { zoneShown = z; banner = { t: 2.6, text: ZONES[z] }; }
    const gap = busX - px;
    if (gap <= 60) return win();
    if (gap > 16000) return lose();
  }

  function missionDone() {
    const m = info.m;
    if (m.k === 'clean') return stumbles <= m.n;
    if (m.k === 'ride') return rideBest >= m.n;
    return (got[m.k] || 0) >= m.n;
  }
  function missionText() {
    const m = info.m;
    if (m.k === 'clean') return 'Stumbles ' + stumbles + ' of ' + m.n + ' allowed';
    if (m.k === 'ride') return 'Ride ' + Math.round(Math.min(rideBest, m.n)) + ' of ' + m.n + ' m';
    const names = { coin: 'Coins', fish: 'Fish', flower: 'Jasmine', mango: 'Mangoes', umbrella: 'Umbrellas' };
    return names[m.k] + ' ' + Math.min(got[m.k] || 0, m.n) + ' of ' + m.n;
  }

  /* ---------- drawing: scenery ---------- */
  function house(x, b, r, shop) {
    const w = 150, h = 80; g.fillStyle = RED; g.fillRect(x, b - h, w, h); g.fillStyle = LIME; g.strokeRect(x, b - h, w, h);
    g.beginPath(); g.moveTo(x - 16, b - h); g.lineTo(x + 20, b - h - 46); g.lineTo(x + w - 20, b - h - 46); g.lineTo(x + w + 16, b - h); g.closePath(); redFillStroke();
    g.save(); g.clip(); for (let k = x - 60; k < x + w + 60; k += 11) Ln(k, b - h, k + 24, b - h - 46); g.restore();
    if (shop) { g.beginPath(); g.moveTo(x - 4, b - 62); g.lineTo(x + w + 4, b - 62); g.lineTo(x + w - 6, b - 46); g.lineTo(x + 6, b - 46); g.closePath(); redFillStroke(); for (let k = 0; k < 8; k++) Ln(x + 10 + k * 18, b - 62, x + 14 + k * 18, b - 46); for (let k = 0; k < 4; k++) C(x + 24 + k * 34, b - 30, 7, 0); Ln(x + 8, b - 18, x + w - 8, b - 18); }
    else { const dx = x + w * .42; g.strokeRect(dx, b - 50, 26, 50); for (const wx of [x + 14, x + w - 44]) { g.strokeRect(wx, b - 60, 30, 26); Ln(wx + 15, b - 60, wx + 15, b - 34); Ln(wx, b - 47, wx + 30, b - 47); } }
    for (let k = 0; k < 9; k++) C(x + 10 + k * 16.5, b - h + 8, 2.2, 1);
  }
  function palm(x, b, r) {
    const h = 150 + r() * 70, lean = (r() - .5) * 50, tx = x + lean, ty = b - h;
    g.beginPath(); g.moveTo(x, b); g.quadraticCurveTo(x + lean * .15, b - h * .5, tx, ty); g.stroke();
    for (let k = 1; k < 9; k++) { const t = k / 9, qx = x + (tx - x) * t * t + lean * .15 * 2 * t * (1 - t), qy = b - h * t; Ln(qx - 5, qy, qx + 5, qy - 2); }
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI + k * Math.PI / 6 + .05, x1 = tx + Math.cos(a) * 55, y1 = ty + Math.sin(a) * 45 - 25, x2 = tx + Math.cos(a) * 95, y2 = ty + Math.sin(a) * 40 + 35;
      g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke();
      for (let j = 1; j < 6; j++) { const t = j / 6, u = 1 - t, qx = u * u * tx + 2 * u * t * x1 + t * t * x2, qy = u * u * ty + 2 * u * t * y1 + t * t * y2; Ln(qx, qy, qx + Math.cos(a) * 6, qy + 12); }
    }
    C(tx - 6, ty + 6, 5, 1); C(tx + 6, ty + 7, 5, 1); C(tx, ty + 12, 5, 1);
  }
  function temple(x, b, r) {
    const w = 170; g.fillStyle = RED; g.fillRect(x + 12, b - 90, w - 24, 78); g.fillStyle = LIME; g.strokeRect(x, b - 12, w, 12); g.strokeRect(x + 12, b - 90, w - 24, 78);
    for (const q of [24, 50, 120, 146]) Ln(x + q, b - 90, x + q, b - 12);
    g.beginPath(); g.moveTo(x + w / 2 - 16, b - 12); g.lineTo(x + w / 2 - 16, b - 52); g.arc(x + w / 2, b - 52, 16, Math.PI, 0); g.lineTo(x + w / 2 + 16, b - 12); g.stroke();
    let ty = b - 90; for (let t = 0; t < 3; t++) { const tw = w - 10 - t * 44; g.beginPath(); g.moveTo(x + w / 2 - tw / 2, ty); g.lineTo(x + w / 2 - tw / 2 + 14, ty - 28); g.lineTo(x + w / 2 + tw / 2 - 14, ty - 28); g.lineTo(x + w / 2 + tw / 2, ty); g.closePath(); redFillStroke(); ty -= 28; }
    kalasha(x + w / 2 - 18, ty - 44, 36, 44, r);
  }
  function school(x, b, r, college) {
    const w = college ? 230 : 190, h = college ? 110 : 84;
    g.fillStyle = RED; g.fillRect(x, b - h, w, h); g.fillStyle = LIME; g.strokeRect(x, b - h, w, h); Ln(x - 8, b - h, x + w + 8, b - h); Ln(x - 8, b - h - 8, x + w + 8, b - h - 8);
    const cols = college ? 6 : 4; for (let k = 0; k < cols; k++) { const wx = x + 14 + k * (w - 28) / cols; g.strokeRect(wx, b - h + 16, (w - 28) / cols - 12, 26); if (college) Ln(wx - 4, b - h + 50, wx - 4, b); }
    g.strokeRect(x + w / 2 - 16, b - 44, 32, 44);
    if (college) { g.beginPath(); g.moveTo(x + w / 2 - 50, b - h - 8); g.lineTo(x + w / 2, b - h - 40); g.lineTo(x + w / 2 + 50, b - h - 8); g.closePath(); redFillStroke(); C(x + w / 2, b - h - 20, 9, 0); Ln(x + w / 2, b - h - 20, x + w / 2, b - h - 26); Ln(x + w / 2, b - h - 20, x + w / 2 + 5, b - h - 20); }
    else { Ln(x + w + 18, b, x + w + 18, b - h - 50); g.beginPath(); g.moveTo(x + w + 18, b - h - 50); g.lineTo(x + w + 50, b - h - 42); g.lineTo(x + w + 18, b - h - 34); g.fill(); for (let k = 0; k < 3; k++) kid(x + 30 + k * 22, b, k); }
  }
  function kid(x, b, k) { C(x, b - 30, 5, 1); Ln(x, b - 25, x, b - 12); Ln(x, b - 12, x - 4, b); Ln(x, b - 12, x + 4, b); Ln(x, b - 22, x + (k % 2 ? 6 : -6), b - 16); }
  function paddy(x, b, r) { for (let row = 0; row < 3; row++) for (let k = 0; k < 9; k++) { const qx = x + k * 26 + row * 9, qy = b - 6 - row * 16; Ln(qx, qy, qx - 4, qy - 12); Ln(qx, qy, qx, qy - 15); Ln(qx, qy, qx + 4, qy - 12); } Ln(x - 10, b - 2, x + 240, b - 2); }
  function hayBg(x, b) { g.beginPath(); g.moveTo(x, b); g.quadraticCurveTo(x + 40, b - 120, x + 80, b); g.closePath(); redFillStroke(); g.save(); g.clip(); for (let k = 0; k < 9; k++) Ln(x, b - k * 13, x + 80, b - k * 13 - 6); g.restore(); Ln(x + 40, b - 112, x + 40, b - 130); }
  function farmhouse(x, b, r) { house(x, b, r, false); g.strokeRect(x + 170, b - 36, 50, 36); for (let k = 0; k < 4; k++) Ln(x + 170, b - 9 * k, x + 220, b - 9 * k); }
  function scarecrow(x, b) { Ln(x, b, x, b - 100); Ln(x - 30, b - 72, x + 30, b - 72); C(x, b - 108, 10, 1); g.beginPath(); g.moveTo(x - 18, b - 112); g.lineTo(x, b - 128); g.lineTo(x + 18, b - 112); g.fill(); g.fillRect(x - 12, b - 72, 24, 30); }
  function tree(x, b, r) { Ln(x, b, x, b - 70); Ln(x, b - 50, x - 16, b - 70); Ln(x, b - 46, x + 18, b - 66); for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(x - 30 + (k % 3) * 30, b - 92 - Math.floor(k / 3) * 26, 26, 0, TAU); redFillStroke(); } for (let k = 0; k < 7; k++) C(x - 34 + k * 11, b - 100 + (k % 2) * 16, 2.4, 1); }
  function hills(x, b, r) { g.beginPath(); g.moveTo(x - 40, b); g.quadraticCurveTo(x + 60, b - 180, x + 160, b - 40); g.quadraticCurveTo(x + 220, b - 130, x + 300, b); g.stroke(); for (let k = 0; k < 4; k++) { const qx = x + 30 + k * 40, qy = b - 90 + Math.abs(k - 1.5) * 24; Ln(qx, qy, qx, qy - 14); C(qx, qy - 18, 6, 1); } }
  function waterfall(x, b, r) { g.beginPath(); g.moveTo(x, b); g.lineTo(x + 30, b - 170); g.lineTo(x + 110, b - 170); g.lineTo(x + 150, b); g.stroke(); for (let k = 0; k < 6; k++) { const qx = x + 50 + k * 8; g.beginPath(); g.moveTo(qx, b - 168); g.quadraticCurveTo(qx + 4, b - 80, qx + (k - 2.5) * 10, b - 6); g.stroke(); } for (let k = 0; k < 5; k++) C(x + 40 + k * 18, b - 4, 4, 0); }
  function boatBg(x, b, r) {
    g.beginPath(); g.moveTo(x, b - 40); g.quadraticCurveTo(x + 60, b - 16, x + 130, b - 44); g.lineTo(x + 118, b - 32); g.quadraticCurveTo(x + 60, b - 24, x + 12, b - 30); g.closePath(); redFillStroke();
    const mx = x + 72; C(mx, b - 92, 7, 1); Ln(mx, b - 85, mx, b - 58); Ln(mx, b - 58, mx - 8, b - 36); Ln(mx, b - 58, mx + 8, b - 36); Ln(mx, b - 78, mx + 22, b - 92); Ln(mx + 22, b - 92, mx + 60, b - 120);
    g.beginPath(); g.moveTo(mx + 60, b - 120); g.quadraticCurveTo(mx + 74, b - 80, mx + 70, b - 34); g.stroke();
  }
  function busStand(x, b) {
    Ln(x, b, x, b - 92); Ln(x + 120, b, x + 120, b - 92); g.beginPath(); g.moveTo(x - 12, b - 92); g.lineTo(x + 132, b - 92); g.lineTo(x + 120, b - 108); g.lineTo(x, b - 108); g.closePath(); redFillStroke();
    Ln(x + 10, b - 36, x + 110, b - 36); Ln(x + 20, b - 36, x + 20, b - 24); Ln(x + 100, b - 36, x + 100, b - 24);
    Ln(x + 150, b, x + 150, b - 120); g.strokeRect(x + 136, b - 148, 28, 28); C(x + 150, b - 134, 7, 0);
  }
  const SCENE = [
    [(x, b, r) => house(x, b, r, 0), palm, temple, (x, b, r) => house(x, b, r, 1), (x, b, r) => school(x, b, r, 0), palm],
    [boatBg, palm, boatBg, boatBg, palm],
    [paddy, hayBg, farmhouse, palm, scarecrow, paddy],
    [hills, tree, waterfall, tree, hills],
    [(x, b, r) => school(x, b, r, 1), palm, tree, (x, b, r) => house(x, b, r, 1), palm]
  ];

  /* ---------- drawing: characters and things ---------- */
  function appu(x, feet, ph, air, onCycle) {
    if (onCycle) {
      const wy = feet - 15; C(x - 24, wy, 15, 0); C(x + 24, wy, 15, 0); C(x - 24, wy, 2, 1); C(x + 24, wy, 2, 1);
      Ln(x - 24, wy, x - 4, wy - 2, x + 14, wy - 26, x - 14, wy - 26, x - 4, wy - 2); Ln(x + 24, wy, x + 14, wy - 26, x + 12, wy - 34, x + 20, wy - 36); Ln(x - 14, wy - 26, x - 16, wy - 32); Ln(x - 21, wy - 33, x - 10, wy - 33);
      const hip = { x: x - 14, y: wy - 34 }; for (const s of [0, Math.PI]) { const a = ph * .5 + s, fx = x - 4 + Math.cos(a) * 9, fy = wy - 2 + Math.sin(a) * 9; Ln(hip.x, hip.y, (hip.x + fx) / 2 + 8, (hip.y + fy) / 2 - 2, fx, fy); }
      g.save(); g.translate(hip.x + 4, hip.y); g.rotate(.35); body(0, 0, 0); g.restore(); return;
    }
    const sw = air ? .3 : Math.sin(ph) * .8, hip = feet - 26;
    for (const s of [1, -1]) { const a = sw * s, kx = x + Math.sin(a) * 13, ky = hip + 12, fx = kx + Math.sin(a - .5) * 12, fy = ky + 13; Ln(x, hip, kx, air ? ky - 4 : ky, fx, air ? fy - 6 : fy); }
    g.save(); g.translate(x, hip); body(sw, 0, 1); g.restore();
  }
  function body(sw, _, arms) {
    g.fillRect(-7, -26, 14, 26); g.strokeStyle = RED; g.lineWidth = 2; Ln(-7, -6, 7, -6); C(0, -18, 1.4, 0); setInk();
    g.fillStyle = LIME; g.beginPath(); g.moveTo(-8, -24); g.lineTo(-17, -22); g.lineTo(-17, -4); g.lineTo(-8, -6); g.closePath(); g.stroke();
    if (arms) for (const s of [1, -1]) Ln(0, -22, Math.sin(-sw * s) * 14 + 3, -8);
    C(0, -36, 9, 1); g.fillStyle = RED; g.beginPath(); g.moveTo(-9, -36); g.arc(0, -36, 9, Math.PI, Math.PI * 1.85); g.quadraticCurveTo(2, -40, -3, -37); g.closePath(); g.fill(); g.fillStyle = LIME; redDot(4.5, -36, 1.6); g.strokeStyle = RED; g.lineWidth = 1.5; g.beginPath(); g.arc(3, -32, 3, .3, Math.PI - .6); g.stroke(); setInk();
  }
  function bus(sx, b, stopped) {
    const w = 250, h = 96, y = b - h - 16;
    g.beginPath(); g.moveTo(sx, y + 14); g.quadraticCurveTo(sx, y, sx + 16, y); g.lineTo(sx + w - 10, y); g.quadraticCurveTo(sx + w, y, sx + w, y + 12); g.lineTo(sx + w, y + h); g.lineTo(sx, y + h); g.closePath(); redFillStroke();
    g.strokeRect(sx + 24, y - 10, w - 60, 10); for (let k = 0; k < 6; k++) Ln(sx + 34 + k * 30, y - 10, sx + 34 + k * 30, y);
    for (let k = 0; k < 6; k++) { const wx = sx + 40 + k * 33; g.strokeRect(wx, y + 14, 26, 26); C(wx + 13, y + 26, 5, 1); }
    g.strokeRect(sx + 6, y + 14, 26, 64); Ln(sx + 19, y + 14, sx + 19, y + 78); g.strokeRect(sx + w - 14, y + 16, 10, 30);
    g.fillRect(sx, y + 48, w, 8); g.strokeStyle = RED; g.lineWidth = 2; for (let k = 0; k < 12; k++) Ln(sx + 6 + k * 20, y + 48, sx + 14 + k * 20, y + 56); setInk();
    g.strokeRect(sx + 40, y + 62, 120, 14); for (const wx of [sx + 50, sx + w - 54]) { g.beginPath(); g.arc(wx, b - 14, 16, 0, TAU); redFillStroke(); C(wx, b - 14, 5, 1); }
    if (stopped) for (let k = 0; k < 3; k++) kid(sx - 30 - k * 18, b, k);
  }
  function obstacle(o, sx) {
    const b = GY, x = sx;
    switch (o.t) {
      case 'dog': { const leg = Math.sin(runT * 14 + o.ph) * 5; for (const lx of [x + 8, x + 32]) { Ln(lx, b - 14, lx - leg, b); Ln(lx + 4, b - 14, lx + 4 + leg, b); } g.beginPath(); g.ellipse(x + 22, b - 18, 18, 7, 0, 0, TAU); g.fill(); C(x + 2, b - 26, 7, 1); petal(x + 4, b - 30, -2, 8, 3, 1); redDot(x, b - 27, 1.4); g.beginPath(); g.moveTo(x + 40, b - 20); g.quadraticCurveTo(x + 50, b - 30, x + 46, b - 36); g.stroke(); break; }
      case 'cow': case 'buffalo': { const bf = o.t === 'buffalo'; for (const lx of [x + 14, x + 28, x + 62, x + 76]) Ln(lx, b - 30, lx, b); g.beginPath(); g.ellipse(x + 46, b - 40, 40, bf ? 18 : 16, 0, 0, TAU); if (bf) g.fill(); else redFillStroke(); if (!bf) { petal(x + 34, b - 56, -1.9, 14, 7, 1); for (let k = 0; k < 3; k++) C(x + 40 + k * 14, b - 40, 3, 1); } g.beginPath(); g.ellipse(x + 4, b - 48, 10, 12, -.4, 0, TAU); g.fill(); redDot(x, b - 51, 1.8); if (bf) { g.beginPath(); g.arc(x + 4, b - 62, 12, Math.PI * .9, Math.PI * 2.1); g.stroke(); } else { Ln(x + 9, b - 58, x + 17, b - 70); Ln(x + 3, b - 59, x - 3, b - 70); } Ln(x + 86, b - 44, x + 94, b - 20); break; }
      case 'basket': case 'fishbasket': { g.beginPath(); g.moveTo(x, b - 26); g.lineTo(x + 44, b - 26); g.lineTo(x + 38, b); g.lineTo(x + 6, b); g.closePath(); redFillStroke(); g.save(); g.clip(); for (let k = -30; k < 60; k += 8) Ln(x + k, b, x + k + 26, b - 26); g.restore(); if (o.t === 'basket') { g.beginPath(); g.arc(x + 22, b - 26, 16, Math.PI, 0); g.closePath(); g.fill(); redDot(x + 22, b - 33, 3); } else for (let k = 0; k < 3; k++) { petal(x + 6 + k * 12, b - 30 - (k % 2) * 4, -.3, 18, 4, 1); } break; }
      case 'puddle': { g.beginPath(); g.ellipse(x + o.w / 2, b + 4, o.w / 2, 7, 0, 0, TAU); g.stroke(); Ln(x + 14, b + 4, x + 30, b + 4); Ln(x + 40, b + 6, x + 58, b + 6); if (rain) for (let k = 0; k < 3; k++) C(x + 16 + k * 22, b + 3, 3 + ((runT * 6 + k) % 3), 0); break; }
      case 'barrier': { Ln(x + 6, b, x + 6, b - 44); Ln(x + 54, b, x + 54, b - 44); g.fillRect(x, b - 42, 60, 16); g.strokeStyle = RED; g.lineWidth = 4; for (let k = 0; k < 5; k++) Ln(x + 4 + k * 12, b - 26, x + 12 + k * 12, b - 42); setInk(); break; }
      case 'hay': { g.beginPath(); g.moveTo(x, b); g.quadraticCurveTo(x + 28, b - 76, x + 56, b); g.closePath(); g.fill(); g.strokeStyle = RED; g.lineWidth = 2; for (let k = 1; k < 4; k++) Ln(x + 8, b - k * 12, x + 48, b - k * 12 - 3); setInk(); break; }
      case 'hen': { g.beginPath(); g.ellipse(x + 16, b - 14, 12, 9, 0, 0, TAU); g.fill(); C(x + 4, b - 22, 5, 1); petal(x + 4, b - 26, -1.6, 6, 3, 1); Ln(x - 1, b - 22, x - 6, b - 21); redDot(x + 3, b - 23, 1.2); Ln(x + 14, b - 5, x + 12, b); Ln(x + 20, b - 5, x + 22, b); petal(x + 26, b - 16, -.6, 10, 4, 1); break; }
      case 'rock': { g.beginPath(); g.moveTo(x, b); g.quadraticCurveTo(x + 4, b - 36, x + 24, b - 38); g.quadraticCurveTo(x + 50, b - 34, x + 52, b); g.closePath(); redFillStroke(); Ln(x + 14, b - 20, x + 26, b - 28); Ln(x + 30, b - 12, x + 40, b - 18); break; }
      case 'log': { g.strokeRect(x, b - 28, 70, 28); C(x + 70, b - 14, 14, 0); C(x + 70, b - 14, 6, 0); Ln(x + 10, b - 18, x + 50, b - 18); Ln(x + 20, b - 8, x + 56, b - 8); break; }
      case 'monkey': { const hop = Math.abs(Math.sin(runT * 3 + o.ph)) * 40, y = b - hop; C(x + 18, y - 34, 9, 1); redDot(x + 14, y - 35, 1.4); g.beginPath(); g.ellipse(x + 20, y - 16, 10, 14, 0, 0, TAU); g.fill(); Ln(x + 12, y - 4, x + 8, y); Ln(x + 26, y - 4, x + 30, y); Ln(x + 12, y - 22, x + 2, y - 34); g.beginPath(); g.moveTo(x + 30, y - 12); g.quadraticCurveTo(x + 46, y - 20, x + 40, y - 40); g.stroke(); break; }
      case 'scooter': { C(x + 12, b - 10, 10, 0); C(x + 60, b - 10, 10, 0); g.beginPath(); g.moveTo(x + 4, b - 22); g.quadraticCurveTo(x + 10, b - 40, x + 30, b - 36); g.lineTo(x + 46, b - 36); g.lineTo(x + 54, b - 18); g.lineTo(x + 22, b - 18); g.closePath(); redFillStroke(); Ln(x + 54, b - 18, x + 64, b - 48, x + 56, b - 50); g.fillRect(x + 24, b - 42, 22, 6); break; }
      case 'books': { for (let k = 0; k < 4; k++) { g.strokeRect(x + (k % 2) * 4, b - 10 - k * 10, 34, 10); Ln(x + 6 + (k % 2) * 4, b - 5 - k * 10, x + 28 + (k % 2) * 4, b - 5 - k * 10); } break; }
    }
  }
  function item(it, sx, sy) {
    const t = performance.now() / 300;
    switch (it.k) {
      case 'coin': C(sx, sy, 8, 1); g.fillStyle = RED; C(sx, sy, 5, 0); C(sx, sy, 2, 1); g.fillStyle = LIME; setInk(); break;
      case 'fish': { const bob = Math.sin(t + it.x) * 4; g.save(); g.translate(sx, sy + bob); g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(0, -10, 14, 0); g.quadraticCurveTo(0, 10, -14, 0); g.fill(); g.beginPath(); g.moveTo(-14, 0); g.lineTo(-22, -7); g.lineTo(-22, 7); g.closePath(); g.fill(); redDot(8, -2, 1.6); g.restore(); C(sx, sy, 22, 0); break; }
      case 'umbrella': { g.beginPath(); g.arc(sx, sy, 17, Math.PI, 0); g.closePath(); g.fill(); g.strokeStyle = RED; g.lineWidth = 2; Ln(sx, sy - 17, sx, sy); Ln(sx - 9, sy - 15, sx - 6, sy); Ln(sx + 9, sy - 15, sx + 6, sy); setInk(); Ln(sx, sy, sx, sy + 16); g.beginPath(); g.arc(sx - 5, sy + 16, 5, 0, Math.PI); g.stroke(); C(sx, sy, 24, 0); break; }
      case 'flower': { g.beginPath(); g.arc(sx, sy - 6, 14, .2, Math.PI - .2); g.stroke(); for (let k = 0; k < 6; k++) { const a = .3 + k * (Math.PI - .6) / 5; C(sx + Math.cos(a) * 14, sy - 6 + Math.sin(a) * 14, 3.6, 1); } C(sx, sy, 22, 0); break; }
      case 'mango': { g.save(); g.translate(sx, sy); g.rotate(.4); g.beginPath(); g.ellipse(0, 0, 10, 14, 0, 0, TAU); g.fill(); g.restore(); petal(sx + 2, sy - 14, -.6, 14, 4, 0); C(sx, sy, 22, 0); break; }
      case 'cycle': { const y = sy - 8; C(sx - 13, y, 9, 0); C(sx + 13, y, 9, 0); Ln(sx - 13, y, sx - 2, y, sx + 7, y - 13, sx - 8, y - 13, sx - 2, y); Ln(sx + 13, y, sx + 7, y - 13, sx + 6, y - 18); C(sx, sy - 8, 26, 0); break; }
      case 'chai': { g.beginPath(); g.moveTo(sx - 8, sy - 10); g.lineTo(sx + 8, sy - 10); g.lineTo(sx + 6, sy + 10); g.lineTo(sx - 6, sy + 10); g.closePath(); g.fill(); g.strokeStyle = RED; g.lineWidth = 2; Ln(sx - 7, sy - 3, sx + 7, sy - 3); setInk(); for (const q of [-4, 4]) { g.beginPath(); g.moveTo(sx + q, sy - 14); g.quadraticCurveTo(sx + q + 5, sy - 20, sx + q, sy - 26); g.stroke(); } C(sx, sy - 6, 24, 0); break; }
    }
  }

  function draw() {
    fit();
    const pg = g, pl = lw; g = gx; lw = 3;
    try {
      const cam = px - PX;
      g.fillStyle = RED; g.fillRect(0, 0, W, H);
      const ms = -(((cam * .5 % 600) + 600) % 600); for (let x = ms; x < W; x += 600) for (let y = 0; y < H; y += 400) g.drawImage(mot, x, y);
      setInk();
      g.save(); g.translate(0, 12); band('beads', W, 26, cam * .3); g.restore();
      const zNow = zoneAt(px);
      /* far layer: sun or clouds */
      g.globalAlpha = .45; lw = 2; setInk();
      if (!rain) { const sl = lw; rosette(W * .34, GY * .1, GY * .24, GY * .24, rng(5)); lw = sl; setInk(); }
      for (let i = Math.floor(cam * .15 / 420) - 1; i < Math.floor((cam * .15 + W) / 420) + 2; i++) { const cx = i * 420 - cam * .15 + 80, cy = GY * .3 + (hash(i, 9) % 40); for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(cx + k * 30, cy - (k % 2) * 14, 22, Math.PI, 0); g.stroke(); } Ln(cx - 22, cy, cx + 112, cy); }
      /* mid layer: scenery */
      g.globalAlpha = .34; lw = 2.2; setInk();
      const S = 270, mc = cam * .5, BK = GY - ROAD, b = BK / .78;
      g.save(); g.scale(.78, .78);
      for (let i = Math.floor(mc / S) - 1; i <= Math.floor((mc + W) / S) + 1; i++) {
        const sx = (i * S - mc) / .78, z = zoneAt(i * S * 2), r = rng(hash(i, 177 + startZone));
        if (z === 1) { g.beginPath(); for (let k = 0; k <= S / .78 + 8; k += 8) { const y = b - 4 + Math.sin((i * S / .78 + k) / 34) * 3; k ? g.lineTo(sx + k, y) : g.moveTo(sx + k, y); } g.stroke(); Ln(sx + 40, b - 26, sx + 80, b - 26); Ln(sx + 150, b - 18, sx + 200, b - 18); }
        if (r() < .15) continue;
        pick(r, SCENE[z])(sx + r() * 50, z === 1 ? b - 8 : b, r);
      }
      g.restore(); g.globalAlpha = 1; lw = 3; setInk();
      /* the road: a darker strip in front of the background, where everything that matters happens */
      g.fillStyle = '#6f2519'; g.fillRect(0, GY - ROAD, W, ROAD); g.fillStyle = LIME;
      lw = 2; setInk(); Ln(0, GY - ROAD, W, GY - ROAD); g.globalAlpha = .5; for (let k = -((cam % 80) + 80) % 80; k < W; k += 80) Ln(k, GY - ROAD / 2, k + 34, GY - ROAD / 2); g.globalAlpha = 1; lw = 3; setInk();
      /* bus stands where the bus waited */
      for (const s of stops) { const sx = s - cam - 175; if (sx > -200 && sx < W + 50) { g.globalAlpha = .7; busStand(sx, GY - ROAD); g.globalAlpha = 1; } }
      /* ground */
      g.fillStyle = RED; g.fillRect(0, GY - 1, W, H - GY + 1); g.fillStyle = LIME; Ln(0, GY, W, GY);
      const GB = ['scallop', 'diamond', 'leaf', 'zig', 'beads'];
      g.save(); g.translate(0, GY + 10); band(GB[zNow], W, 40, cam); g.restore(); g.save(); g.translate(0, GY + 60); band('beads', W, 22, cam); g.restore();
      if (zNow === 1) { g.globalAlpha = .35; for (let k = -((cam % 60) + 60) % 60; k < W; k += 60) Ln(k, GY - ROAD, k, GY - ROAD - 22); Ln(0, GY - ROAD - 22, W, GY - ROAD - 22); g.globalAlpha = 1; }
      for (const o of obs) {
        if (o.t !== 'gap') continue; const sx = o.x - cam; if (sx > W || sx + o.w < 0) continue;
        g.fillStyle = RED; g.fillRect(sx, GY - 24, o.w, H - GY + 25); g.fillStyle = LIME; Ln(sx, GY, sx, H); Ln(sx + o.w, GY, sx + o.w, H);
        for (let k = 0; k < 5; k++) { g.beginPath(); for (let q = 6; q <= o.w - 6; q += 6) { const y = GY + 16 + k * 18 + Math.sin((q + cam * .8 + k * 20) / 10) * 3; q > 6 ? g.lineTo(sx + q, y) : g.moveTo(sx + q, y); } g.stroke(); }
      }
      /* the bus */
      const bsx = busX - cam; if (bsx < W + 20) bus(bsx, GY, busStop > 0);
      for (const o of obs) { if (o.t === 'gap') continue; const sx = o.x - cam; if (sx < -120 || sx > W + 20) continue;
        g.globalAlpha = .45; g.beginPath(); g.ellipse(sx + o.w / 2, GY + 3, o.w / 2 + 8, 6, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
        g.save(); g.shadowColor = 'rgba(255,236,190,.95)'; g.shadowBlur = 16; lw = 3.6; setInk(); obstacle(o, sx); g.restore(); lw = 3; setInk(); }
      for (const it of items) { if (it.got) continue; const sx = it.x - cam; if (sx < -30 || sx > W + 30) continue; item(it, sx, GY - it.y); }
      /* Appu */
      const blink = P && P.inv > 0 && Math.floor(P.inv * 10) % 2 === 0;
      if (P && !blink && P.fall <= 0) { g.save(); g.translate(PX, GY - P.h); g.scale(1.35, 1.35); appu(0, 0, P.ph, !P.ground, P.cycle > 0); g.restore(); }
      if (P && P.fall > 0) { for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * .35; Ln(PX + Math.cos(a) * 10, GY + 10 + Math.sin(a) * 10, PX + Math.cos(a) * 34, GY + 10 + Math.sin(a) * 40); } }
      if (P && P.splash > 0) for (let k = 0; k < 4; k++) C(PX - 20 + k * 14, GY - 6 - k % 2 * 8, 3, 1);
      if (P && P.boost > 0) for (let k = 0; k < 3; k++) Ln(PX - 40 - k * 6, GY - 30 - k * 14, PX - 70 - k * 6, GY - 30 - k * 14);
      /* rain */
      if (rain) { g.globalAlpha = .45; lw = 1.6; setInk(); const t = performance.now() / 1000; for (let k = 0; k < 90; k++) { const rx = ((hash(k, 31) % (W + 100) + t * 420) % (W + 100)) - 50, ry = ((hash(k, 57) % (H + 60) + t * 900) % (H + 60)) - 30; Ln(rx, ry, rx - 7, ry + 18); } g.globalAlpha = 1; lw = 3; setInk(); }
      if (flash > 0) { g.globalAlpha = flash * 1.6; g.fillStyle = LIME; g.fillRect(0, 0, W, H); g.globalAlpha = 1; g.fillStyle = LIME; }
      /* HUD */
      if (state !== 'intro' && P) hud();
      if (banner.t > 0 && state === 'run') {
        g.globalAlpha = Math.min(1, banner.t); g.font = "30px 'Rozha One', Georgia, serif"; g.textAlign = 'center'; g.textBaseline = 'middle';
        const tw = g.measureText(banner.text).width + 50, by = GY * .42; g.fillStyle = RED; g.fillRect(W / 2 - tw / 2, by - 28, tw, 56); g.fillStyle = LIME; g.strokeRect(W / 2 - tw / 2, by - 28, tw, 56); g.strokeRect(W / 2 - tw / 2 + 5, by - 23, tw - 10, 46); g.fillText(banner.text, W / 2, by + 2); g.globalAlpha = 1;
      }
      g.drawImage(texture(W, H), 0, 0);
    } finally { g = pg; lw = pl; }
  }
  function hud() {
    g.font = '600 20px Figtree, system-ui, sans-serif'; g.textBaseline = 'middle'; g.fillStyle = LIME;
    g.textAlign = 'left'; g.fillText('Day ' + day + ' · ' + info.t, 26, 62);
    g.fillText(missionText() + (missionDone() ? '  ✓' : ''), 26, 92);
    const gap = Math.max(0, busX - px), meters = Math.round(gap / 10);
    g.textAlign = 'right'; g.fillText(meters > 0 ? 'Bus ' + meters + ' m ahead' : 'Here!', W - 26, 62);
    const bw = 200, bx = W - 26 - bw, by = 86, f = Math.max(0, Math.min(1, 1 - gap / 16000));
    g.strokeRect(bx, by, bw, 12); g.fillRect(bx + 2, by + 2, (bw - 4) * f, 8);
    g.strokeRect(bx + bw - 2, by - 6, 8, 24);
    if (P.cycle > 0 && P.cycle < 9000) { g.textAlign = 'left'; g.fillText('Cycle ' + Math.ceil(P.cycle) + ' s', 26, 122); }
  }

  /* ---------- cards ---------- */
  let onA = null, onB = null;
  function card(kick, title, text, a, fa, b, fb) {
    $('gKick').textContent = kick; $('gTitle').textContent = title; $('gText').textContent = text;
    $('gBtn').textContent = a; onA = fa; $('gBtn2').classList.toggle('hide', !b); if (b) { $('gBtn2').textContent = b; onB = fb; }
    $('gov').classList.remove('hide'); setTimeout(() => { try { $('gBtn').focus({ preventScroll: true }); } catch (e) {} }, 30);
  }
  const hideCard = () => $('gov').classList.add('hide');
  $('gBtn').onclick = () => onA && onA(); $('gBtn2').onclick = () => onB && onB();
  function introCard() {
    state = 'intro'; newRun(); P.ph = 0;
    card('Day ' + day + (day > DAYS.length ? ' · every day is a new chase' : ' of the story'), info.t, info.intro + ' Mission: ' + info.m.txt + '.', 'Start running', go);
    days();
  }
  function go() { hideCard(); state = 'run'; last = 0; }
  function win() {
    state = 'over'; const md = missionDone(), stars = 1 + (md ? 1 : 0) + (stumbles <= (info.m.k === 'clean' ? 0 : 1) ? 1 : 0);
    save.coins += coinsRun; save.stars[day] = Math.max(save.stars[day] || 0, stars); save.top = Math.max(save.top, day + 1); save.day = day + 1; store();
    const st = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    card('Caught the bus!  ' + st, 'Day ' + day + ' done', info.win + ' ' + (md ? 'Mission complete.' : 'Mission missed: ' + info.m.txt.toLowerCase() + '.') + ' Stumbles: ' + stumbles + '.', 'Next day', () => { day = save.day; introCard(); }, 'Replay day ' + day, () => { introCard(); });
    days();
  }
  function lose() {
    state = 'over'; save.coins += coinsRun; store();
    card('The bus is gone', 'Missed it!', "Appu watches the red bus disappear round the bend. Amma is going to hear about this. Try again: the bus waits a few seconds at every stop, and a borrowed cycle or a glass of chai helps.", 'Try again', () => { introCard(); });
  }
  function togglePause() {
    if (state === 'run') { state = 'paused'; card('Paused', 'Catch your breath', 'The bus is still going. Appu is not.', 'Resume', () => { $('gPause').textContent = 'Pause'; go(); }); $('gPause').textContent = 'Resume'; }
    else if (state === 'paused') { $('gPause').textContent = 'Pause'; go(); }
  }
  function days() {
    const el = $('gDays'); el.textContent = '';
    const n = Math.max(save.top, day, 1), from = Math.max(1, n - 9);
    for (let d = from; d <= n; d++) {
      const b = document.createElement('button'), s = save.stars[d] || 0;
      b.textContent = 'Day ' + d + (s ? ' ' + '★'.repeat(s) : ''); b.setAttribute('aria-pressed', d === day);
      b.onclick = () => { day = d; introCard(); }; el.appendChild(b);
    }
    $('gCoins').textContent = save.coins + ' coins saved';
  }

  /* ---------- input and loop ---------- */
  gcv.addEventListener('pointerdown', e => { if (state === 'run') { e.preventDefault(); jump(); } });
  addEventListener('pointerup', () => { if (P) P.hold = false; });
  addEventListener('keydown', e => {
    if (!active) return;
    if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') { if (state === 'run') { e.preventDefault(); if (!e.repeat) jump(); } }
    else if ((e.key === 'p' || e.key === 'Escape') && (state === 'run' || state === 'paused')) togglePause();
  });
  addEventListener('keyup', e => { if (P && (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w')) P.hold = false; });
  $('gPause').onclick = togglePause;
  $('gReset').onclick = () => { save = { day: 1, top: 1, stars: {}, coins: 0 }; store(); day = 1; $('gPause').textContent = 'Pause'; introCard(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'run') togglePause(); });
  function frame(t) {
    if (!active) return;
    const dt = Math.min(.05, last ? (t - last) / 1000 : 0); last = t;
    if (state === 'run') update(dt); else if (state === 'intro' && !reduce) { px += 70 * dt; busX += 70 * dt; P.ph += dt * 4; }
    if (banner.t > 0) banner.t -= dt;
    draw(); raf = requestAnimationFrame(frame);
  }
  introCard();
  return {
    start() { if (active) return; active = true; last = 0; raf = requestAnimationFrame(frame); },
    stop() { active = false; cancelAnimationFrame(raf); if (state === 'run') togglePause(); },
    canvas: gcv,
    art: { house, palm, temple, boatBg, bus, hills, tree, waterfall, paddy, busStand, kid }
  };
})();
