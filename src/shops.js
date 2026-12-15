import * as T from 'three';

// Paint at sign/print resolution, not at the resolution of the entire building.
const sans = '"Yu Gothic", Meiryo, "Hiragino Kaku Gothic ProN", "Microsoft YaHei", sans-serif';
const mincho = '"Yu Mincho", "Hiragino Mincho ProN", "MS Mincho", SimSun, serif';
const PI = Math.PI, E = PI / 2;
function randomSequence(seed) {
  return () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
}
function rect(c, x, y, w, h, ink) {
  c.fillStyle = ink;
  c.fillRect(x, y, w, h);
}
function oval(c, x, y, rx, ry, ink) {
  c.fillStyle = ink;
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 2 * PI); c.fill();
}
function poly(c, ink, ...points) {
  c.fillStyle = ink;
  c.beginPath();
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath(); c.fill();
}
function text(c, str, x, y, size, ink, width, family = sans, weight = 700) {
  c.fillStyle = ink;
  c.font = `${weight} ${size}px ${family}`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(str, x, y, width);
}
function grad(c, y, h, ...colors) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
  return g;
}
function haze(c, x, y, w, h, ink) {
  c.save(); c.translate(x, y); c.scale(w, h);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, ink); g.addColorStop(1, 'transparent');
  rect(c, -1, -1, 2, 2, g); c.restore();
}
function border(c, w, h, pad, ink, stroke = 2) {
  c.strokeStyle = ink; c.lineWidth = stroke; c.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
}

// The same dawn crest appears on the fascia, pylon and window transfers.
function dawn(c, x, y, r) {
  c.save(); c.translate(x, y); c.scale(r / 100, r / 100);
  c.beginPath(); c.arc(0, 0, 98, 0, 2 * PI); c.clip();
  rect(c, -100, -100, 200, 200, grad(c, -100, 180, '#0752ac', '#0aaee1', '#097eb7'));
  oval(c, 23, -20, 48, 48, grad(c, -68, 95, '#ffdc44', '#ffad25'));
  for (const [u, v, a] of [[-47, 5, 26], [-18, -9, 32], [18, 6, 21], [48, 12, 13]]) oval(c, u, v, a, a, '#f9ffff');
  c.fillStyle = '#f9ffff'; c.beginPath(); c.moveTo(-102, 18);
  c.bezierCurveTo(-65, -25, 23, 18, 60, 9); c.lineTo(110, 9); c.lineTo(110, 80); c.lineTo(-110, 80); c.fill();
  c.fillStyle = '#02c7ae'; c.beginPath(); c.moveTo(-105, 27);
  c.bezierCurveTo(-42, -8, 22, 80, 102, -6); c.lineTo(101, 103); c.lineTo(-104, 104); c.fill();
  c.fillStyle = '#0078ae'; c.beginPath(); c.moveTo(-97, 42);
  c.bezierCurveTo(-35, 28, 12, 104, 95, 25); c.lineTo(100, 110); c.lineTo(-100, 110); c.fill();
  poly(c, 'white', -51, -66, -47, -55, -36, -51, -47, -47, -51, -35, -55, -47, -66, -51, -55, -55);
  c.restore();
}
function martName(c, w, h, tall) {
  rect(c, 0, 0, w, h, grad(c, 0, h, '#d1f4ff', 'white', '#e0f5ff'));
  const cx = tall ? w * .5 : w * .613;
  dawn(c, tall ? w / 2 : w * .119, tall ? h * .312 : h / 2, h * (tall ? .24 : .43));
  text(c, 'あさつゆ', cx, h * (tall ? .66 : .395), h * (tall ? .206 : .594), '#074880', w * (tall ? .91 : .693));
  text(c, 'ASATSUYU MART'.split('').join(' '), cx, h * (tall ? .803 : .815), h * (tall ? .064 : .147), '#008e94', w * .75, 'Arial, sans-serif', 900);
  if (tall) {
    rect(c, 0, 0, w, h * .041, '#00c6a5'); rect(c, 0, h * .86, w, h * .15, '#0078bb');
    text(c, '24 H   ｜   ATM   ・   酒', w / 2, .93 * h, h * .079, '#fff', w * .9);
  }
}
function cup(c, x, y, k, ink) {
  c.save(); c.translate(x, y); c.scale(k, k);
  c.strokeStyle = ink; c.lineWidth = 6;
  c.beginPath(); c.arc(31, -1, 13, -1.6, 1.85); c.stroke();
  c.fillStyle = ink; c.beginPath(); c.arc(-4, -15, 35, 0, PI); c.fill();
  oval(c, -3, 23, 45, 4, ink);
  c.lineWidth = 3.5;
  for (const i of [-14, 0, 14]) {
    c.beginPath(); c.moveTo(i, -22); c.bezierCurveTo(i + 10, -33, i - 12, -37, i + 3, -51); c.stroke();
  }
  c.restore();
}
function foldedPaper(c, x, y, k) {
  c.save(); c.translate(x, y); c.scale(k, k);
  poly(c, '#ffde95', -57, -14, 56, -38, -20, 4);
  poly(c, '#ce9554', -20, 4, 56, -38, -13, 32);
  poly(c, '#fffbd9', -10, 9, 56, -38, 14, 27);
  rect(c, -52, 16, 23, 3, '#e3c187'); rect(c, -37, 25, 13, 2, '#e3c187');
  c.restore();
}

// Campaign art: rice ball, melon float, citrus and the house blend.
function poster(c, w, h, id) {
  c.scale(w / 320, h / 500);
  const dark = ['#d63420', '#0273ae', '#ec7024', '#69331c'][id];
  const light = ['#ffa348', '#8aefef', '#ffe86a', '#e6a250'][id];
  rect(c, 0, 0, 320, 500, grad(c, 0, 415, dark, dark, light));
  for (let i = 0; i < 32; i++) {
    c.save(); c.translate(160, 244); c.rotate(i * PI / 16);
    poly(c, '#ffffff10', 0, 0, 14, 240, -13, 240); c.restore();
  }
  text(c, ['炊きたての味', '数量限定', 'しぼりたて', '挽きたて'][id], 160, 31, 22, '#fff7bf', 276);
  text(c, ['おにぎり', '夏のソーダ', '甘夏ジュース', '珈琲の時間'][id], 160, 87, 60, 'white', 284);
  haze(c, 156, 260, 180, 162, '#ffffdfde');
  oval(c, 161, 356, 115, 17, '#722e244c');
  const rng = randomSequence(63);
  if (id === 0) {
    c.beginPath(); c.moveTo(124, 161); c.quadraticCurveTo(155, 120, 193, 160);
    c.lineTo(279, 299); c.quadraticCurveTo(306, 351, 244, 354);
    c.lineTo(76, 354); c.quadraticCurveTo(10, 352, 43, 291); c.closePath();
    c.fillStyle = '#fffde6'; c.fill();
    c.save(); c.clip();
    for (let i = 0; i < 700; ++i) oval(c, rng() * 300, 140 + rng() * 215, 3.3, 2, i % 3 ? '#f2e3c9' : '#fff');
    rect(c, 112, 237, 94, 122, grad(c, 235, 120, '#202d31', '#3a4940', '#132029'));
    for (let i = 0; i < 230; i++) rect(c, 113 + rng() * 90, 238 + rng() * 116, 2, 6, '#ffffff16');
    c.restore();
  } else if (id === 3) {
    cup(c, 153, 258, 2.74, '#fff4de'); oval(c, 142, 219, 95, 18, '#fff4de');
    oval(c, 142, 220, 84, 13, '#552e29'); dawn(c, 142, 267, 30);
  } else {
    c.save(); c.translate(157, 247); c.rotate(.15);
    poly(c, '#fff', -68, -96, 68, -96, 51, 112, -51, 112);
    poly(c, grad(c, -90, 192, 'white', light, id === 1 ? '#00acba' : '#ff861a'), -63, -90, 63, -90, 46, 105, -46, 105);
    for (let i = 0; i < 64; i++) { const r = 1 + 4 * rng(); oval(c, 88 * rng() - 44, 183 * rng() - 90, r, r, '#ffffff9c'); }
    rect(c, -43, -76, 8, 156, '#ffffff86'); dawn(c, 0, 16, 37);
    if (id === 1) {
      oval(c, 0, -78, 51, 35, '#fff7ce'); oval(c, 22, -106, 13, 13, '#ed4438');
    } else {
      oval(c, 61, 62, 52, 52, '#fffcdd'); oval(c, 61, 62, 48, 48, '#ffb111');
      for (let i = 0; i < 9; i++) { c.save(); c.translate(61, 62); c.rotate(i * 2 * PI / 9); rect(c, -2, 0, 4, 46, 'white'); c.restore(); }
    }
    c.restore();
  }
  rect(c, 0, 379, 320, 80, '#fff6a6');
  text(c, ['全品  130円', '限定  180円', '果汁  100%', '一杯  120円'][id], 160, 418, 50, '#b72c22', 282);
  text(c, 'あさつゆ   /   ASATSUYU MART', 160, 480, 16, '#fffdf0', 283);
  border(c, 320, 500, 4, '#ffffffbb');
}

// Products are grouped in runs of two to four facings. The shelf bodies,
// end caps, lips and case mullions in front of these strips have real depth.
function stock(c, w, h, rows, seed, cold) {
  const rng = randomSequence(seed), step = h / rows;
  const labels = cold ? ['天然水', '珈琲', 'ソーダ', '緑茶', 'レモン', '桃', '麦茶'] : ['のり', 'チップス', '塩', 'カレー', 'パン', 'ミルク', 'いちご'];
  const inks = cold ? ['#409dc6', '#764e3b', '#1662ad', '#4a9f52', '#efae28', '#ee939f', '#bc7932'] : ['#256754', '#cc482f', '#1c709b', '#b95827', '#d89648', '#489dbf', '#d66572'];
  for (let r = 0; r < rows; r++) {
    const y = r * step, base = y + .85 * step;
    rect(c, 0, y, w, step, grad(c, y, step, cold ? '#507593' : '#735458', cold ? '#c6fbff' : '#fbdec0', '#948987'));
    const n = Math.round(w / (step * (cold ? .31 : .49))), pitch = w / n;
    let left = 0, i = 0, ht = 0;
    for (let j = 0; j < n; j++) {
      if (left-- <= 0) {
        left = 1 + Math.floor(3 * rng()); i = Math.floor(rng() * inks.length);
        ht = step * (.585 + rng() * .19);
      }
      const x = (j + .5) * pitch, a = pitch * .452, top = base - ht, col = inks[i];
      rect(c, x - a, top + ht * .26, a * 2.15, ht * .74, '#47353c58');
      if (cold) {
        const body = i === 3 || i === 6 ? '#abca69' : i === 1 ? '#574134' : '#d9f7f7';
        poly(c, body, x - a, base, x - a, top + ht * .29, x - a * .4, top + 5, x + a * .4, top + 5, x + a, top + ht * .29, x + a, base);
        rect(c, x - a * .52, top, a * 1.04, 6, col);
        rect(c, x - a, top + ht * .35, a * 2, ht * .5, col);
        rect(c, x - a, top + ht * .77, a * 2, 3, '#fff1b1');
      } else {
        poly(c, col, x - a, top, x + a, top, x + a * .88, top + 8, x + a, base, x - a, base, x - a * .9, top + 8);
        rect(c, x - a, top + 3, a * 2, 2, '#ffffff97');
        oval(c, x, top + .69 * ht, a * .73, ht * .19, '#ffe1a4');
        oval(c, x + 2, top + .72 * ht, a * .53, ht * .13, i % 2 ? '#c57939' : '#f4b557');
        rect(c, x - a, base - 5, a * 2, 3, '#fff7d0');
      }
      text(c, labels[i], x, top + ht * (cold ? .56 : .32), ht * .22, 'white', 1.78 * a);
      rect(c, x - a * .84, top + ht * .25, a * .26, ht * .7, '#ffffff55');
      rect(c, x + a * .66, top + ht * .28, a * .34, ht * .71, '#301d313e');
    }
    rect(c, 0, base, w, step * .15, '#ebeef1');
    rect(c, 0, base, w, 3, cold ? '#3e8397' : '#a38267');
    for (let j = 0; j < n; j += 3) {
      const price = Math.floor(10 + rng() * 14) * 10;
      rect(c, j * pitch, base + 3, pitch * 1.63, step * .119, j % 2 ? '#fff9b4' : '#fffdf4');
      text(c, '¥' + price, (j + .8) * pitch, base + step * .076, step * .128, '#ae3122', pitch * 1.5);
    }
  }
}

function library(c, w, h, rows, seed) {
  const rng = randomSequence(seed), step = h / rows;
  const paper = ['#ffe2af', '#ae4d42', '#fdf2d9', '#4a817c', '#43455d', '#d78865', '#dde8d1', '#7395ad', '#e3af58'];
  const titles = ['夕暮れ', '川の詩', '水と星', '夜明け', '文学', '月の舟', '美術史', '小さな森', '花便り'];
  for (let r = 0; r < rows; ++r) {
    const y = step * r;
    rect(c, 0, y, w, step, grad(c, y, step, '#40232a', '#96634c', '#522e30'));
    for (let x = 4; x < w - 9;) {
      const cover = rng() < .083, bw = (cover ? .59 : .072 + .12 * rng()) * step;
      if (x + bw >= w - 2) break;
      const bh = (.60 + .27 * rng()) * step, i = Math.floor(rng() * paper.length);
      const ink = [1, 3, 4].includes(i) ? '#fff4d5' : '#573c41';
      c.save(); c.translate(x, y + step * .929); if (!cover && rng() < .08) c.rotate(-.17);
      rect(c, 0, -bh, bw, bh, paper[i]); rect(c, 1, -bh, 2, bh, '#ffffff53');
      rect(c, 0, -bh + 3, bw, 2, ink); rect(c, 0, -bh * .18, bw, bh * .08, i % 2 ? '#fff5d3' : '#ac544c');
      if (cover) {
        if (i % 3 === 1) {
          // Illustrated botany cover with a gold obi.
          rect(c, bw * .48, -bh * .51, 1.6, bh * .29, '#ffdd92');
          for (let j = -1; j <= 1; j++) oval(c, bw * (.5 + .15 * j), -bh * (.41 - .081 * j), bw * .11, bw * .111, '#fff4be');
        } else if (i % 3 === 2) {
          rect(c, .12 * bw, -.648 * bh, .76 * bw, .436 * bh, '#53658b');
          foldedPaper(c, bw * .5, -bh * .43, bw * .0053);
        } else {
          oval(c, bw * .62, -bh * .5, bw * .211, bw * .211, '#fff7c5');
          poly(c, '#40535b', 0, -bh * .22, bw * .37, -bh * .54, bw * .7, -bh * .32, bw, -bh * .48, bw, -bh * .21);
        }
        text(c, titles[i], bw / 2, -bh * .795, .165 * step, ink, bw * .91, mincho);
      } else {
        [...titles[i]].forEach((v, j) => text(c, v, bw / 2, -bh * .81 + j * bh * .16, .1 * step, ink, bw * .9));
      }
      c.restore(); x += bw + 1.8;
    }
    rect(c, 0, y, w, step * .64, grad(c, y, step * .64, '#ffc36463', '#ffffff00'));
    rect(c, 0, y + step * .82, w, step * .11, grad(c, y + step * .82, step * .11, '#32152a00', '#30172a66'));
    rect(c, 0, y + step * .93, w, step * .07, '#613c34');
  }
}

export function shops(ctx) {
  const group = new T.Group();
  group.name = 'Riverside shops';
  const cube = new T.BoxGeometry(), square = new T.PlaneGeometry(), cylinders = new Map();
  const paints = new Map(), rng = randomSequence(5245);
  function material(key) {
    if (key.isMaterial) return key;
    if (!paints.has(key)) {
      const mat = key[0] === '#' ? new T.MeshLambertMaterial({ color: key })
        : new T.MeshBasicMaterial({ color: '#' + key, toneMapped: false });
      paints.set(key, mat);
    }
    return paints.get(key);
  }
  // A leading # means a surface lit by the street. Other swatches are baked light.
  function paint(w, h, draw, opts = {}) {
    const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
    draw(canvas.getContext('2d'), w, h);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
    return new T.MeshBasicMaterial({ map, toneMapped: false, depthWrite: !opts.transparent, ...opts });
  }
  // Work in (x, y, street distance). A +X plane's right edge points towards larger s.
  function mesh(geo, mat, x, y, s, w, h, d) {
    const m = new T.Mesh(geo, material(mat));
    m.position.set(x, y, -s); m.scale.set(w, h, d); group.add(m);
    return m;
  }
  function box(x, y, s, w, h, d, mat) { return mesh(cube, mat, x, y, s, w, h, d); }
  function post(x, y, s, r, height, mat, taper = 1) {
    if (!cylinders.has(taper)) cylinders.set(taper, new T.CylinderGeometry(1, taper, 1, 10));
    return mesh(cylinders.get(taper), mat, x, y, s, r, height, r);
  }
  function face(x, y, s, w, h, mat, angle = E) {
    const m = mesh(square, mat, x, y, s, w, h, 1); m.rotation.y = angle; return m;
  }
  function flat(x, y, s, w, d, mat) {
    const m = mesh(square, mat, x, y, s, w, d, 1); m.rotation.x = -E; return m;
  }
  function block(x, s, w, d) { ctx.block(x - w / 2, -s - d / 2, x + w / 2, -s + d / 2); }
  function glowTexture(ink) {
    return paint(128, 128, c => haze(c, 64, 64, 64, 64, ink), { transparent: true, blending: T.AdditiveBlending });
  }
  const sunshine = glowTexture('#ff993f7a'), frost = glowTexture('#9bcfff5a');
  const shade = paint(96, 96, c => haze(c, 48, 48, 48, 48, '#180e26ba'), { transparent: true });
  const glass = paint(512, 512, (c, w, h) => {
    rect(c, 0, 0, w, h, grad(c, 0, h, '#39508559', '#97acff26', '#ffbdba14', '#506ba62a', '#ddf5ff47'));
    for (const [x, width] of [[67, 93], [172, 15], [453, 39]]) {
      poly(c, '#daedff12', x, 0, x + width, 0, x - 200 + width, h, x - 200, h);
    }
    for (let x = 0; x < w; x += 43) rect(c, x, 225 + rng() * 41, 44, 77, '#493b740b');
    border(c, w, h, 3, '#31476b42', 6);
  }, { transparent: true });
  // Taper the ends along the shop, but retain light across the curb break.
  function spillMap(cool, road) {
    return paint(128, 512, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, w, 0);
      const color = cool ? '153,191,255' : '255,153,80';
      const stops = road ? [.167, .102, .048, .012, 0] : [.244, .38, .327, .251, .174];
      stops.forEach((a, j) => g.addColorStop(j / 4, `rgba(${color},${a})`));
      rect(c, 0, 0, w, h, g);
      c.globalCompositeOperation = 'destination-in';
      const mask = c.createLinearGradient(0, 0, 0, h);
      for (const v of [0, .19, .81, 1]) mask.addColorStop(v, v === 0 || v === 1 ? 'transparent' : '#fff');
      rect(c, 0, 0, w, h, mask);
    }, { transparent: true, blending: T.AdditiveBlending });
  }
  const coldSpill = [spillMap(true, false), spillMap(true, true)];
  const warmSpill = [spillMap(false, false), spillMap(false, true)];
  function spill(s, length, cool) {
    const mat = cool ? frost : sunshine, [walk, road] = cool ? coldSpill : warmSpill;
    flat(-4.79, .125, s, 2.6, length + 4, walk);
    flat(-1.24, .01, s, 4.2, length + 5, road);
    for (let t = s - length / 2 + 1.25; t < s + length / 2; t += 2.55) flat(-5.12, .126, t, 3.19, 3.88, mat);
  }

  // Folded leaves share a single vertex-coloured mesh per pot.
  const leaves = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, toneMapped: false });
  function pot(x, s, size, warm, base = .126) {
    const r = size * .236;
    flat(x, base + .002, s, r * 4.6, r * 4.2, shade);
    post(x, base + size * .174, s, r, size * .348, warm ? '#b55d3d' : '#876050', .69);
    post(x, base + size * .327, s, r * 1.08, .073 * size, warm ? '#e09261' : '#aa8370');
    post(x, base + size * .365, s, r * .94, .01, '#34292d');
    const pos = [], rgb = [];
    const colors = (warm ? ['#314534', '#475837', '#5d7947', '#8c983e', '#afae5c'] : ['#1f353b', '#285449', '#356b5c', '#57866c', '#85aa75']).map(v => new T.Color(v));
    for (let i = 0; i < 74; ++i) {
      const f = (i + rng()) / 74, a = i * 2.4, u = Math.cos(a), v = Math.sin(a);
      const radius = (.22 + .27 * f) * (.77 + rng() * .29), half = .048 + rng() * .053;
      const mid = .52 - f * .33 + .14 * rng();
      const point = (l, y, off) => [radius * l * u + v * off, y, radius * l * v - u * off];
      const stem = point(.13, 0, 0), tip = point(1, mid * (1.28 - f * .66), 0);
      const l = point(.61, mid, half), m = point(.64, mid + .042, 0), rr = point(.61, mid, -half);
      const n = Math.floor(1.3 - f * 1.2 + rng() * 2.6);
      pos.push(...stem, ...l, ...m, ...l, ...tip, ...m, ...stem, ...m, ...rr, ...m, ...tip, ...rr);
      for (let j = 0; j < 12; ++j) {
        const col = colors[n + (j < 6 ? 0 : 1)]; rgb.push(col.r, col.g, col.b);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
    mesh(g, leaves, x, base + size * .31, s, size, size, size);
    block(x, s, r * 2.2, r * 2.2);
  }
  function sandwich(x, s, art, base = .126) {
    const wood = '#a46b42';
    for (const side of [-1, 1]) {
      for (const d of [-.318, .318]) box(x + side * .119, base + .57, s + d, .053, 1.14, .057, wood).rotation.z = side * .202;
    }
    box(x + .108, base + .621, s, .052, .948, .628, wood).rotation.z = .202;
    face(x + .138, base + .625, s, .559, .87, art).rotation.set(0, E, .202, 'ZYX');
    box(x, base + 1.135, s, .092, .07, .7, '#cb9259');
    flat(x, base + .003, s, 1.05, 1.16, shade); block(x, s, .54, .7);
  }
  function blade(x, y, s, w, h, art, casing, halo) {
    box(x, y, s, w + .062, h + .068, .255, casing);
    for (const side of [-1, 1]) {
      face(x, y, s + .134 * side, w, h, art, side > 0 ? PI : 0);
      face(x, y, s + .145 * side, w * 1.78, h * 1.6, halo, side > 0 ? PI : 0);
    }
  }
  const white = 'effdff', alloy = '#8e9cb5', dark = '#35354a', frame = '737d97';
  const mart = paint(1280, 288, (c, w, h) => martName(c, w, h, false));
  const posters = [0, 1, 2, 3].map(id => paint(320, 500, (c, w, h) => poster(c, w, h, id)));
  const stripe = paint(32, 256, (c, w, h) => {
    rect(c, 0, 0, w, h, grad(c, 0, h, '#b6e9fc', 'white', '#cbf1ff'));
    rect(c, 0, 10, w, 53, grad(c, 10, 53, '#0bdabb', '#00b4a0'));
    rect(c, 0, 159, w, 87, grad(c, 159, 87, '#058ed2', '#046dbb'));
    rect(c, 0, 249, w, 7, '#6d8eb0');
  });
  const lightTile = paint(512, 512, (c, w, h) => {
    rect(c, 0, 0, w, h, grad(c, 0, h, '#aaaec3', '#ebebf0', '#cdcee0', '#faf5ed', '#babbc9'));
    for (let q = 0; q < w; q += 32) {
      rect(c, 0, q, w, 1, '#686b884b'); rect(c, q, 0, 1, h, '#686b884b');
    }
    for (let i = 0; i < 8; i++) haze(c, 465, 32 + 64 * i, 92, 37, '#f8ffffb3');
  });
  const vent = paint(128, 128, (c, w, h) => {
    rect(c, 0, 0, w, h, '#39354c');
    for (let i = 4; i < h; i += 9) rect(c, 0, i, w, 6, grad(c, i, 6, '#9b94a2', '#51485b'));
    border(c, w, h, 3, '#635f70', 6);
  });
  function pylon() {
    const x = -4.8, s = 5.5;
    block(x, s, .4, .4); flat(x, .132, s, 1.23, 1.18, shade);
    post(x, .246, s, .215, .25, dark);
    post(x, 1.571, s, .101, 2.921, alloy);
    post(x, .65, s, .119, .62, '#4e596e');
    for (const y of [.81, .925, 2.86]) post(x, y, s, .125, .056, 'e6b55a');
    box(x, 3.015, s + .056, .91, .107, .234, dark);
    blade(x, 3.923, s + .1, 1.394, 1.692, paint(640, 768, (c, w, h) => martName(c, w, h, true)), alloy, frost);
    box(x + .733, 3.923, s + .1, .012, 1.644, .178, 'aaeafe');
    flat(x, .127, s, 2.57, 3.1, frost);
    flat(x + .135, .13, s + .081, 1.2, .651, shade);
  }

  function martShell() {
    block(-11.25, 10.5, 7.5, 15);
    const apron = paint(256, 1024, (c, w, h) => {
      rect(c, 0, 0, w, h, '#8488a6');
      for (let j = 0; j < 20; j++) {
        for (let i = 0; i < 2; i++) rect(c, 128 * i + 1, 51.2 * j + .7, 127, 50.45, j % 3 ? '#8f94ae' : '#959ab4');
      }
      for (let i = 0; i < 8; i++) haze(c, 52, 64 + 128 * i, 230, 105, '#eaf8ffac');
      for (let i = 0; i < 11000; ++i) rect(c, rng() * w, rng() * h, 1.6, 1, '#37395616');
    });
    box(-6.8, .05, 10.5, 1.4, .14, 15, '#9998aa');
    flat(-6.8, .122, 10.5, 1.4, 15, apron);
    // Extend the porch light over the setback to meet the sidewalk, keeping the sill dark.
    flat(-6.8, .124, 10.5, 1.4, 15, paint(128, 64, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, '#90bfff0a'); g.addColorStop(.38, '#a6ceff61'); g.addColorStop(1, '#99bfff3e');
      rect(c, 0, 0, w, h, g);
    }, { transparent: true, blending: T.AdditiveBlending }));
    box(-11.25, .078, 10.5, 7.5, .195, 15, frame);
    flat(-11.25, .178, 10.5, 7.49, 14.97, lightTile);
    box(-14.885, 1.71, 10.5, .23, 3.17, 15, 'c2c1cb');
    for (const side of [-1, 1]) {
      const end = 10.5 + 7.5 * side, angle = side < 0 ? 0 : PI;
      box(-12.895, 1.7, end - side * .105, 4.21, 3.2, .21, '#acaabc');
      face(-12.875, 1.7, end - side * .216, 4.16, 3.06, 'dfdde1', side < 0 ? PI : 0);
      box(-9.145, .354, end - .067 * side, 3.29, .435, .134, 'ccd9ef');
      face(-9.145, 1.874, end - .056 * side, 3.28, 2.61, glass, angle);
      for (const x of [-10.8, -9.19, -7.56]) box(x, 1.69, end - side * .064, .109, 3.14, .128, alloy);
      box(-9.145, 1.192, end, 3.29, .084, .019, '0086b7');
      box(-9.145, 1.119, end, 3.29, .038, .019, '07c1aa');
      box(-13.68, 1.3, end, 1.04, 2.39, .05, dark);
      face(-13.68, 1.286, end + .032 * side, .94, 2.29, '#797685', angle);
      box(-13.32, 1.13, end + .055 * side, .048, .31, .063, alloy);
      face(-12.12, 2.38, end + .008 * side, .88, .52, vent, angle);
      post(-11.02, 1.72, end + side * .046, .065, 3.21, alloy);
    }
    // The lightbox wraps onto the two returns; its metal cap sits above the glow.
    box(-10.6, 3.762, 10.5, 8.8, .998, 15.08, alloy);
    box(-10.6, 4.283, 10.5, 8.84, .065, 15.13, '#626679');
    box(-10.62, 3.239, 10.5, 8.73, .069, 15.06, 'b7bfd5');
    flat(-10.59, 3.198, 10.5, 8.79, 15.02, lightTile).rotation.x = E;
    face(-6.197, 3.766, 10.5, 15.081, .891, stripe);
    for (const side of [-1, 1]) {
      face(-10.6, 3.766, 10.5 + 7.544 * side, 8.801, .891, stripe, side < 0 ? 0 : PI);
      face(-10.77, 3.766, 10.5 + 7.561 * side, 3.99, .909, mart, side < 0 ? 0 : PI);
    }
    box(-6.115, 3.77, 9.77, .175, 1.084, 4.846, frame);
    face(-6.021, 3.77, 9.77, 4.78, 1.03, mart);
    face(-6.01, 3.73, 9.77, 7.6, 2.48, frost);
    for (let i = 0; i < 8; i++) {
      const s = 3.94 + 1.875 * i;
      box(-6.81, 3.163, s, .227, .071, 1.421, frame);
      box(-6.81, 3.108, s, .151, .044, 1.324, white);
      face(-6.733, 3.093, s, 2.36, .59, frost);
    }
    for (const x of [-8.37, -10.23, -12.24, -14.12]) {
      for (let s = 4.15; s < 17.8; s += 2.53) {
        box(x, 3.154, s, .327, .085, 1.78, 'aeafc1');
        box(x, 3.1, s, .245, .04, 1.68, white);
      }
    }
    box(-13.29, 4.65, 14.2, 1.54, .68, 2.68, '#88899d');
    face(-12.514, 4.65, 14.2, 2.37, .5, vent);
    spill(10.5, 15, true);
    pylon();
  }

  function martInside() {
    const cold = [13, 73, 123].map(n => paint(512, 512, (c, w, h) => stock(c, w, h, 6, n, true)));
    const goods = [91, 711, 45].map(n => paint(512, 384, (c, w, h) => stock(c, w, h, 4, n, false)));
    const headers = ['お弁当  ・  おにぎり', 'サンドイッチ', 'お茶  ・  天然水', '果汁飲料', 'ソーダ  ・  炭酸水', '牛乳  ・  珈琲', 'アイスクリーム'];
    box(-14.32, 1.457, 10.5, .84, 2.55, 14.55, '696b7e');
    const aisleTitles = paint(1792, 42, (c, w, h) => {
      rect(c, 0, 0, w, h, grad(c, 0, h, '#11738a', '#10a3aa'));
      for (const [i, str] of headers.entries()) {
        text(c, str, 256 * i + 128, h / 2, 24, '#fcffff', 231);
        rect(c, 256 * i, 0, 3, h, '#9cabad');
      }
    });
    face(-13.85, 2.566, 10.5, 14.415, .31, aisleTitles);
    for (let i = 0; i < 7; i++) {
      const s = 4.32 + 2.06 * i;
      face(-13.89, 1.375, s, 2.034, 1.986, i < 2 || i === 6 ? goods[i % 3] : cold[i % 3]);
      for (const ds of [-1.017, 0]) {
        box(-13.842, 1.375, s + ds, .14, 2.025, .048, frame);
        box(-13.765, 1.375, s + ds, .014, 1.92, .017, white);
      }
      box(-13.8, .297, s, .34, .218, 2.052, 'aaaec1');
    }
    // Three-dimensional gondolas with printed fronts, sides and stocked endcaps.
    const shelf = (x, s, n) => {
      box(x, .91, s, 3.44, 1.44, .86, '9c8886');
      for (const side of [-1, 1]) {
        for (const dx of [-.852, .852]) face(x + dx, .958, s + side * .436, 1.685, 1.276, goods[(n + (dx > 0 ? 1 : 0)) % 3], side < 0 ? 0 : PI);
        for (const dx of [-1.708, 0, 1.708]) box(x + dx, .924, s + side * .455, .049, 1.384, .066, 'c7b5a6');
      }
      box(x + 1.8, .91, s, .196, 1.44, .944, '99847e');
      face(x + 1.904, .958, s, .918, 1.276, goods[(n + 2) % 3]);
      for (let i = 0; i < 5; i++) box(x + .106, .32 + i * .319, s, 3.707, .037, 1.008, i === 4 ? 'f9e7c7' : 'ded2c2');
      box(x, .226, s, 3.48, .106, .96, '786975');
    };
    [5.26, 7.61, 11.82, 14.04].forEach((s, i) => shelf(-10.777 - (i % 2) * .32, s, i));
    // Register wraps the last window bay; the espresso machine has a lit menu.
    box(-10.63, .669, 15.88, 4.36, .983, .829, 'bd8862');
    box(-10.63, 1.18, 15.88, 4.48, .1, .94, 'ede5dc');
    box(-8.825, .679, 16.69, .75, 1.003, 1.56, 'd7b185');
    box(-8.825, 1.18, 16.69, .886, .1, 1.682, 'f5f2f1');
    for (const x of [-9.36, -10.98]) {
      box(x, 1.394, 15.79, .11, .346, .11, dark);
      box(x, 1.598, 15.76, .446, .282, .077, dark);
      face(x, 1.598, 15.717, .38, .219, '72cfce', 0);
    }
    box(-9.253, 1.58, 17.18, .789, 1.031, .912, dark);
    face(-8.851, 1.76, 17.18, .79, .25, paint(320, 96, (c, w, h) => {
      rect(c, 0, 0, w, h, '#503134'); cup(c, 48, 55, .85, '#fff1bd');
      text(c, 'まちの珈琲', 197, 48, 39, '#ffefbf', 219);
    }));
    for (const s of [16.98, 17.377]) {
      box(-8.84, 1.431, s, .083, .286, .338, '373742');
      box(-8.791, 1.535, s, .053, .037, .249, 'ffc678');
    }
    const register = paint(448, 96, (c, w, h) => {
      rect(c, 0, 0, w, h, '#008e9b'); text(c, 'レジ  ／  お会計', 224, 48, 51, 'white', 397);
    });
    box(-9.427, 2.507, 15.717, 1.739, .38, .052, frame);
    face(-9.427, 2.507, 15.682, 1.714, .357, register, 0);
    for (const x of [-10.122, -8.735]) post(x, 2.93, 15.718, .014, .485, dark);
  }

  function martFront() {
    const auto = paint(512, 98, (c, w, h) => {
      rect(c, 0, 0, w, h, '#f4fdff'); text(c, '◀   自 動 ド ア   ▶', 256, 50, 60, '#175084', 472);
    });
    const vinyl = paint(320, 120, (c, w, h) => {
      rect(c, 0, 0, w, h, '#f9fcff'); dawn(c, 56, 60, 45);
      text(c, '24時間 営業', 207, 39, 34, '#115488', 195); text(c, 'お酒・たばこ・ATM', 205, 86, 22, '#048682', 198);
    });
    const door = 9.77;
    const safety = paint(336, 128, (c, w, h) => {
      rect(c, 0, 0, w, h, '#eceff6');
      for (const [i, label] of ['ATM', '酒', 'たばこ'].entries()) {
        rect(c, i * 111 + 6, 6, 103, h - 12, ['#187d9e', '#b94839', '#227369'][i]);
        text(c, label, i * 111 + 57, h / 2, 45, '#ffffff', 93);
      }
    });
    face(-7.436, 1.754, 11.366, .616, .235, safety);
    const bays = [3.066, 4.91, 6.74, 8.57, 10.97, 12.71, 14.45, 16.19, 17.934];
    for (const s of bays) {
      box(-7.477, 1.68, s, .162, 3.065, .088, frame);
      box(-7.391, 1.68, s + .025, .016, 3.043, .012, 'c8cee6');
    }
    for (let i = 1; i < bays.length; i++) {
      const s = (bays[i] + bays[i - 1]) * .5, width = bays[i] - bays[i - 1] - .087;
      if (i === 4) continue;
      face(-7.488, 1.853, s, width, 2.595, glass);
      box(-7.514, .369, s, .144, .394, width, 'dae5f6');
      box(-7.43, .173, s, .049, .069, width, frame);
      box(-7.482, .569, s, .163, .067, width, frame);
      box(-7.461, 1.19, s, .058, .087, width, '0086b7');
      box(-7.461, 1.118, s, .058, .037, width, '07c1aa');
      if (i === 3) face(-7.428, 1.738, s, .556, .205, vinyl);
    }
    box(-7.478, 3.142, 10.5, .181, .107, 14.948, frame);
    box(-7.5, 2.963, door, .202, .292, 2.332, 'acb5cf');
    box(-7.459, 2.742, door, .22, .148, 2.335, frame);
    box(-7.32, 2.727, door, .092, .073, .212, '1b2231');
    box(-7.269, 2.727, door, .014, .02, .046, '76ffe8');
    box(-7.437, .201, door, .33, .045, 2.344, frame);
    flat(-7.897, .181, door, .749, 2.274, '54617a');
    for (const dir of [-1, 1]) {
      const s = door + dir * .571;
      face(-7.461, 1.431, s, 1.111, 2.358, glass);
      box(-7.402, 1.438, s - dir * .535, .114, 2.457, .067, 'a7b3ca');
      for (const y of [.296, 2.602]) box(-7.415, y, s, .104, .119, 1.146, 'a7b3ca');
      face(-7.413, 1.372, s, .887, .169, auto);
      box(-7.425, 1.118, s, .035, .042, 1.121, '07c1aa');
      box(-7.425, 1.19, s, .035, .085, 1.121, '0086b7');
    }
    for (const [s, id] of [[4.19, 2], [6.178, 0], [12.184, 1], [16.95, 3]]) {
      box(-7.505, 1.987, s, .013, 1.066, .691, 'f3eee7');
      face(-7.49, 1.987, s, .653, 1.019, posters[id]);
    }
    face(-7.474, 2.47, 14.994, 1.156, .428, vinyl);
    // Short bollards leave a full path clear at the sliding doors.
    for (const s of [3.36, 5.18, 6.99, 8.375, 11.173, 13.46, 15.478, 17.654]) {
      const x = -6.357;
      flat(x + .105, .129, s, 1.129, .613, shade);
      post(x, .178, s, .145, .111, dark); post(x, .567, s, .084, .721, alloy);
      post(x, .807, s, .086, .116, 'ffbd49'); post(x, .929, s, .087, .036, 'ced9ea');
      block(x, s, .261, .261);
    }
    pot(-6.906, 3.883, .99, false); pot(-6.834, 14.45, 1.16, false);
    sandwich(-6.496, 7.703, posters[2]);
    for (let i = 0; i < 4; ++i) flat(-7.127 + i * .338, .128, door, .206, 1.577, 'e2e6ee');
  }

  // A faint wash at the window reveals reflected lamplight on the plaster.
  const plaster = paint(512, 256, (c, w, h) => {
    rect(c, 0, 0, w, h, grad(c, 0, h, '#130f29a3', '#32244112', '#f6985508', '#ffe0a007', '#38183562'));
    for (let j = 0; j < 9500; j++) rect(c, rng() * w, rng() * h, 1, 1, j % 3 ? '#ffdfab15' : '#220f2a21');
    for (const x of [53, 256, 455]) haze(c, x, h, 181, 121, '#ffb1542f');
  }, { transparent: true });
  // Recessed domestic windows, shoji pleats, gutters and shallow iron balconies.
  function curtains(lit) {
    return paint(384, 256, (c, w, h) => {
      rect(c, 0, 0, w, h, lit ? grad(c, 0, h, '#9f6554', '#ffcf8e', '#ca8259') : grad(c, 0, h, '#322e4b', '#635c78', '#39374e'));
      for (let i = 0; i < w; i += 13) {
        const g = c.createLinearGradient(i, 0, i + 13, 0);
        g.addColorStop(0, '#26152747'); g.addColorStop(.56, '#fffac626'); g.addColorStop(1, '#4e2f373b');
        rect(c, i, 0, 13, h, g);
      }
      if (lit) haze(c, 214, 99, 206, 161, '#fff2b486');
      else for (let i = 0; i < h; i += 9) rect(c, 0, i, w, 3, '#201f364a');
      border(c, w, h, 6, '#2a1b318d', 12);
    });
  }
  const tawny = curtains(true), dusk = curtains(false);
  function house(s, w, shop) {
    const cafe = shop === 'cafe';
    const brick = cafe ? '#9c5444' : '#b5836b', wall = cafe ? '#b8a291' : '#bca598';
    block(-10.55, s, 8.9, w);
    box(-10.55, 4.985, s, 8.9, 2.98, w, wall);
    box(-10.55, 1.794, s, 8.9, 3.408, w, brick);
    face(-6.091, 4.979, s, w - .01, 2.863, plaster);
    face(-6.091, 1.855, s, w - .01, 3.054, plaster);
    box(-10.55, .202, s, 8.94, .224, w + .015, '#645361');
    box(-10.55, 6.478, s, 9.47, .226, w + .53, dark);
    box(-10.55, 6.616, s, 9.56, .069, w + .618, '#635b6b');
    box(-6.013, 3.547, s, .283, .126, w + .037, '#695464');
    box(-5.883, 6.345, s, .167, .151, w + .32, '#42394a');
    for (const side of [-1, 1]) {
      const end = s + side * w / 2, rot = side < 0 ? 0 : PI;
      const pipeS = end - side * .176;
      for (const y of [1.876, 4.979]) face(-10.55, y, end + side * .009, 8.893, 2.891, plaster, rot);
      post(-5.992, 3.271, pipeS, .062, 6.313, '#605064');
      for (const y of [.51, 3.128, 5.788]) box(-6.018, y, pipeS, .208, .052, .159, dark);
      for (const y of [1.863, 5.077]) {
        box(-10.204, y, end + side * .05, 2.53, 1.46, .141, dark);
        face(-10.204, y, end + side * .129, 2.384, 1.299, y > 4 && !cafe ? tawny : dusk, rot);
        box(-10.204, y, end + side * .164, .064, 1.358, .099, dark);
        box(-10.204, y + .782, end + side * .156, 2.75, .063, .412, dark);
      }
      box(-7.513, 1.652, end + side * .087, .632, .708, .175, '#8a7881');
      post(-7.513, .786, end + side * .062, .042, 1.258, dark);
    }
    for (let i = -1; i <= 1; i++) {
      const center = s + i * w * .313, span = w * .24;
      box(-6.066, 5.036, center, .156, 1.741, span + .152, dark);
      face(-5.977, 5.036, center, span, 1.59, i === (cafe ? 0 : 1) ? tawny : dusk);
      box(-5.953, 5.036, center, .084, 1.64, .063, dark);
      box(-5.886, 5.997, center, .559, .09, span + .426, dark);
      box(-5.946, 4.142, center, .351, .091, span + .286, dark);
      box(-5.775, 4.568, center, .057, .052, span + .226, dark);
      for (let j = 0; j <= 12; j++) box(-5.775, 4.348, center + (j / 12 - .5) * (span + .186), .028, .41, .03, dark);
    }
  }

  const wood = '673b32', trim = '#512e2a', brass = 'dda35c';
  function woodenDoor(s, cafe) {
    const base = cafe ? '69352a' : '533739';
    box(-6.004, 1.452, s, .203, 2.646, 1.458, trim);
    box(-5.888, 1.416, s, .072, 2.542, 1.262, base);
    face(-5.838, 1.72, s, 1.054, 1.683, tawny);
    face(-5.831, 1.72, s, 1.054, 1.683, glass);
    for (const d of [-.255, .255]) box(-5.811, 1.72, s + d, .068, 1.704, .031, base);
    for (const y of [.858, 1.402, 2.076]) box(-5.811, y, s, .068, .042, 1.056, base);
    for (const d of [-.277, .277]) box(-5.83, .506, s + d, .058, .457, .456, '#955944');
    post(-5.681, 1.197, s - .474, .026, .449, brass);
    for (const y of [1.035, 1.368]) box(-5.751, y, s - .474, .16, .036, .04, brass);
    box(-5.739, .162, s, .699, .083, 1.574, '#98837a');
    face(-5.748, 1.736, s, .518, .226, paint(256, 112, (c, w, h) => {
      rect(c, 0, 0, w, h, '#423535'); border(c, w, h, 6, '#efd9a6');
      text(c, cafe ? 'O P E N' : '営 業 中', 128, 58, 48, '#ffe6ac', 221, mincho);
    }));
    block(-5.933, s, .415, 1.476);
  }

  // Visible from both ends of the street: backlit blade, shallow metal brackets.
  function projecting(s, cafe) {
    const art = paint(224, 800, (c, w, h) => {
      rect(c, 0, 0, w, h, cafe ? '#175454' : '#264474');
      border(c, w, h, 7, '#efd49c', 4); border(c, w, h, 14, '#efd49c', 1);
      if (cafe) cup(c, 112, 112, 1.33, '#ffde93'); else foldedPaper(c, 112, 91, 1.19);
      [...(cafe ? '喫茶灯り' : '風箋書店')].forEach((char, i) => text(c, char, 112, 226 + i * 149, 135, '#fff4c9', 178, mincho));
      text(c, cafe ? 'A K A R I' : 'B O O K S', 112, 751, 28, '#ffdf93', 172);
    });
    for (const y of [3.28, 4.877]) box(-5.713, y, s, .89, .068, .082, dark);
    blade(-5.08, 4.073, s, .606, 2.122, art, dark, sunshine);
    box(-4.739, 4.074, s, .013, 2.05, .156, cafe ? '45766b' : '546c87');
  }
  function shopName(s, cafe) {
    const art = paint(1152, 192, (c, w, h) => {
      const palette = cafe ? ['#124747', '#237063', '#16433f'] : ['#1c4343', '#266759', '#17433f'];
      rect(c, 0, 0, w, h, grad(c, 0, h, ...palette));
      border(c, w, h, 7, '#e6c789', 3); border(c, w, h, 13, '#e6c789', 1);
      if (cafe) cup(c, 154, 115, 1.542, '#fff3cd'); else foldedPaper(c, 148, 100, 1.5);
      text(c, cafe ? '喫 茶　灯 り' : '風 箋 書 店', 574, 104, 126, '#fff7d4', 673, mincho);
      text(c, cafe ? '珈琲と洋菓子' : '本と文具', 1005, 79, 33, '#ffdfa4', 202, mincho);
      text(c, cafe ? 'A K A R I' : 'F U S E N', 1005, 128, 26, '#ffdf98', 199, mincho);
      for (const x of [254, 892]) rect(c, x, 48, 2, 96, '#ffe4a4');
      for (const x of [203, 585, 949]) haze(c, x, 0, 245, 163, '#fff2b32c');
    });
    const width = cafe ? 5.812 : 5.627;
    box(-5.945, 3.205, s, .39, .889, width + .172, trim);
    face(-5.741, 3.205, s, width, .789, art);
    for (const d of [-1.95, 0, 1.95]) {
      box(-5.745, 3.83, s + d, .712, .046, .063, dark);
      box(-5.429, 3.777, s + d, .243, .124, .417, dark);
      box(-5.429, 3.699, s + d, .221, .039, .391, 'ffe39a');
      face(-5.398, 3.57, s + d, 1.43, 1.066, sunshine);
    }
  }

  // Back wall of the tearoom, with the counter and lamps in front of the print.
  function tearoom(c, w, h) {
    rect(c, 0, 0, w, h, grad(c, 0, h, '#743f33', '#e69253', '#ffca7d', '#ad5836'));
    for (let x = 0; x < w; x += 10) rect(c, x, 0, 1, h, '#72281612');
    for (let i = 0; i < 2; ++i) {
      const x = 265 + i * 540;
      rect(c, x, 159, 240, 200, '#6c3e32');
      for (let j = 0; j < 3; j++) {
        const y = 217 + 62 * j;
        rect(c, x + 6, y - 54, 228, 54, grad(c, y - 54, 54, '#522c2a', '#b77447'));
        for (let k = 0; k < 8; k++) {
          const u = x + 22 + k * 28, tall = rng() * 16 + 18;
          if (j === 2) cup(c, u, y - 7, .251, '#f7d29c');
          else {
            rect(c, u - 10, y - tall, 20, tall, ['#ad7135', '#402d24', '#95944c', '#efd496'][Math.floor(rng() * 4)]);
            rect(c, u - 9, y - tall - 4, 18, 5, '#372632');
            rect(c, u - 9, y - tall * .72, 18, tall * .46, '#f2d8ad');
            rect(c, u - 6, y - tall * .58, 12, 2, '#975945');
          }
        }
      }
    }
    rect(c, 542, 123, 226, 178, '#784634'); rect(c, 551, 131, 208, 162, '#3a3931');
    text(c, '本日の珈琲', 656, 164, 27, '#ffe8b1', 193, mincho);
    for (const [j, t] of ['ブレンド    450', 'カフェオレ   520', 'チーズケーキ 480'].entries()) text(c, t, 656, 202 + 31 * j, 20, '#fff0cc', 186, mincho, 400);
    rect(c, 0, 369, w, 85, grad(c, 369, 85, '#60392a', '#ae5930', '#5c342b'));
    rect(c, 0, 364, w, 5, '#edb079');
    for (const x of [215, 640, 1065]) haze(c, x, 171, 281, 303, '#ffbc567f');
    for (let i = 0; i < 20; i++) {
      const x = i * 13, u = 1 - i / 20;
      for (const sign of [-1, 1]) {
        c.save(); c.translate(sign < 0 ? w : 0, 0); c.scale(sign, 1);
        const g = c.createLinearGradient(x, 0, x + 13, 0);
        g.addColorStop(0, '#bc633e'); g.addColorStop(.6, '#ffe8a9'); g.addColorStop(1, '#fec879');
        c.globalAlpha = .49 + u * .5; rect(c, x, 0, 13.1, h); c.restore();
      }
    }
    rect(c, 0, 0, w, 78, grad(c, 0, 78, '#532635c9', '#763c1c00'));
  }
  function canopy(s) {
    const cloth = paint(256, 1024, (c, w, h) => {
      for (let i = 0; i < 32; i++) {
        rect(c, 0, i * 32, w, 32, i % 2 ? '#f1dfb6' : '#236859');
        rect(c, 0, i * 32, w, 1.4, '#43363662');
        rect(c, 0, i * 32 + 2, w, 1, '#ffffdf46');
      }
      const g = c.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, '#35283e92'); g.addColorStop(.61, '#ffe8b718'); g.addColorStop(1, '#3f253142');
      rect(c, 0, 0, w, h, g);
    });
    const hem = paint(1536, 64, (c, w, h) => {
      for (let i = 0; i < 32; i++) {
        const x = i * 48, color = i % 2 ? '#e0ba8a' : '#16483e';
        rect(c, x, 0, 48, 43, color); oval(c, x + 24, 42, 24, 18, color);
        rect(c, x, 3, 48, 2, '#fff4c255');
      }
    }, { alphaTest: .42, side: T.DoubleSide });
    const tilt = -.318;
    box(-5.304, 2.577, s, 1.504, .052, 6.408, '#615149').rotation.z = tilt;
    flat(-5.29, 2.61, s, 1.519, 6.41, cloth).rotation.set(-E, 0, tilt, 'ZXY');
    flat(-5.317, 2.545, s, 1.519, 6.41, cloth).rotation.set(E, 0, tilt, 'ZXY');
    face(-4.573, 2.259, s, 6.41, .245, hem);
    for (const d of [-3.17, 0, 3.17]) {
      box(-5.304, 2.504, s + d, 1.514, .043, .043, dark).rotation.z = tilt;
      box(-5.287, 2.233, s + d, 1.42, .038, .038, dark).rotation.z = .061;
    }
  }
  function cafe() {
    house(31, 10, 'cafe');
    const s = 29.31, width = 4.602;
    box(-6.038, 1.456, s, .171, 2.427, width + .24, trim);
    face(-5.944, 1.628, s, width, 1.882, paint(1280, 512, tearoom));
    for (const d of [-1.517, 0, 1.517]) {
      const t = s + d;
      post(-5.869, 2.406, t, .014, .43, trim);
      post(-5.869, 2.191, t, .083, .142, 'b75b2c', 2.406);
      post(-5.869, 2.108, t, .156, .061, 'fff2ba', .72);
      face(-5.684, 2.074, t, 1.16, 1.226, sunshine);
      box(-5.862, .96, t, .44, .087, 1.503, wood);
      for (const z of [-.42, .309]) {
        post(-5.828, 1.022, t + z, .097, .025, 'dbc194');
        post(-5.828, 1.094, t + z, .065, .121, 'ffeecc', .76);
        post(-5.828, 1.156, t + z, .055, .006, '57332b');
      }
      face(-5.637, 1.631, t, 1.5, 1.851, glass);
    }
    for (let j = -6; j <= 6; j++) {
      const major = (j + 2) % 4 === 0;
      box(-5.613, 1.646, s + j * .37925, major ? .106 : .045, 1.936, major ? .071 : .021, major ? wood : '824531');
    }
    for (const y of [.725, 1.346, 1.946, 2.475]) box(-5.593, y, s, .077, y === 1.346 ? .063 : .034, width, wood);
    box(-5.794, .693, s, .593, .094, width + .12, trim);
    box(-5.829, .38, s, .494, .532, width, '703a30');
    flat(-5.524, .13, s, .747, width + .75, shade);
    for (const side of [-1, 1]) box(-5.816, 1.633, s + side * (width / 2 + .012), .478, 1.892, .058, trim);
    for (let i = -8; i <= 8; i++) box(-5.571, .393, s + i * .262, .024, .504, .02, wood);
    block(-5.805, s, .608, width + .126);
    woodenDoor(32.461, true);
    box(-6.031, 1.589, 34.695, .211, 1.636, 1.706, trim);
    face(-5.913, 1.589, 34.695, 1.536, 1.482, dusk);
    box(-5.874, 1.589, 34.695, .08, 1.526, .057, dark);
    canopy(30.117); shopName(30.117, true); projecting(33.506, true);
    pot(-5.523, 26.592, 1.11, true); pot(-5.37, 33.772, 1.07, true); pot(-5.468, 34.691, .81, true);
    sandwich(-5.027, 30.988, paint(384, 576, (c, w, h) => {
      rect(c, 0, 0, w, h, grad(c, 0, h, '#40352e', '#263838')); border(c, w, h, 11, '#dfbd80', 4);
      text(c, '喫茶　灯り', 192, 68, 55, '#fff0bb', 311, mincho);
      text(c, '—  COFFEE & CAKE  —', 192, 125, 24, '#e6bd85', 326, mincho);
      cup(c, 192, 257, 1.902, '#fff0c2');
      ['自家焙煎　 450円', '厚切トースト 380円', '昭和プリン　420円'].forEach((v, i) => text(c, v, 192, 354 + i * 54, 34, '#ffedc2', 307, mincho));
      text(c, '8 : 00 – 20 : 00', 192, 527, 26, '#efc17f', 260, mincho);
    }));
    spill(30.15, 7.14, false);
  }

  function vending(s) {
    const x = -5.657;
    box(x, 1.096, s, .755, 1.817, 1.163, 'afb2ca');
    const sideAd = paint(256, 576, (c, w, h) => {
      rect(c, 0, 0, w, h, grad(c, 0, h, '#abb3ca', '#bdd7e9', '#95b8d6', '#2a83b0'));
      oval(c, 128, 302, 94, 94, '#ebfaff');
      poly(c, '#5686b8', 34, 306, 110, 249, 178, 316, 226, 282, 226, 327, 34, 327);
      poly(c, '#217fa1', 26, 287, 120, 324, 225, 309, 225, 363, 26, 350);
      rect(c, 0, 0, w, 59, '#204b7a'); text(c, 'MIZU SORA', w / 2, 32, 35, '#d6efff', 226, mincho);
      text(c, '天然水', w / 2, 153, 54, '#153869', 216, mincho);
      text(c, '澄 ん だ ひ と 時', w / 2, 446, 23, '#ddf6ff', 219);
      for (let i = 0; i < 4; i++) rect(c, 46, 506 + i * 11, 164, 4, '#23416b');
    });
    for (const side of [-1, 1]) face(x, 1.096, s + .589 * side, .707, 1.759, sideAd, side < 0 ? 0 : PI);
    box(x + .395, 1.096, s, .097, 1.813, 1.146, 'f5f8ff');
    box(x + .449, 1.492, s, .039, .949, 1.068, 'a6dbef');
    face(x + .478, 1.496, s, 1.009, .901, paint(480, 448, (c, w, h) => {
      stock(c, w, h, 3, 192, true);
      for (let j = 1; j <= 3; ++j) for (let i = 0; i < 10; i++) {
        const y = j * h / 3 - 9;
        oval(c, 24 + i * 48, y, 11, 7, '#13538e'); oval(c, 24 + i * 48, y, 7, 4, '#50ffff');
      }
    }));
    face(x + .454, .807, s - .164, .745, .255, paint(416, 144, (c, w, h) => {
      rect(c, 0, 0, w, h, grad(c, 0, h, '#158ed0', '#1555a2'));
      text(c, 'MIZU  SORA', 208, 65, 53, 'white', 396, mincho);
      text(c, '澄 ん だ 天 然 水', 208, 116, 21, '#a7f7ff', 395);
    }));
    box(x + .466, .785, s + .368, .079, .369, .265, dark);
    face(x + .509, .879, s + .37, .197, .089, '6ff9f1');
    face(x + .509, .77, s + .37, .179, .03, 'ffb450');
    box(x + .446, .439, s, .056, .242, .795, frame); face(x + .478, .445, s, .723, .178, '34344d');
    for (const d of [-.436, .436]) box(x, .168, s + d, .669, .096, .124, dark);
    face(x + .471, 1.442, s, 2.007, 2.07, frost);
    flat(x + .52, .128, s, 2.371, 2.018, frost); block(x, s, .968, 1.181);
  }
  function bookshop() {
    house(50.5, 9, 'books');
    const s = 50.027, bay = 1.591;
    const books = [47, 883, 619].map(n => paint(512, 640, (c, w, h) => library(c, w, h, 6, n)));
    box(-6.059, 1.504, s, .204, 2.333, 4.963, trim);
    for (let i = -1; i <= 1; ++i) {
      const t = s + i * bay;
      face(-5.945, 1.533, t, bay - .018, 2.048, books[i + 1]);
      for (let j = 0; j <= 6; ++j) {
        const y = .511 + j * 2.048 / 6;
        box(-5.832, y, t, .275, .035, bay, wood);
        if (j > 0) box(-5.757, y - .024, t, .056, .012, 1.544, 'ffdc99');
      }
      face(-5.679, 1.533, t, bay - .02, 2.048, glass);
    }
    for (const j of [-1.5, -.5, .5, 1.5]) box(-5.779, 1.465, s + j * bay, .309, 2.267, .073, trim);
    box(-5.78, .355, s, .478, .469, 4.951, trim);
    block(-5.827, s, .593, 4.956);
    woodenDoor(53.302, false);
    shopName(50.682, false); projecting(54.316, false);
    box(-5.596, 2.659, 50.633, 1.147, .114, 7.203, '#59414b');
    face(-5.017, 2.648, 50.633, 7.202, .138, paint(1024, 32, (c, w, h) => {
      rect(c, 0, 0, w, h, grad(c, 0, h, '#8f7b6f', '#4d4348', '#332634'));
      for (let x = 0; x < w; x += 21) { rect(c, x, 0, 3, h, '#382d34'); rect(c, x + 3, 0, 2, h, '#968078'); }
    }));
    for (const t of [48.62, 50.613, 52.663]) {
      box(-5.337, 2.577, t, .148, .044, 1.488, 'fff0c5');
      face(-5.254, 2.542, t, 2.239, .617, sunshine);
    }
    // Outdoor bargain shelves and a pair of hand-lettered price cards.
    const cart = 50.307;
    box(-5.351, .589, cart, .484, .851, 3.338, '6d4034');
    for (const d of [-.81, .81]) {
      face(-5.098, .587, cart + d, 1.59, .708, paint(512, 224, (c, w, h) => library(c, w, h, 2, d < 0 ? 98 : 448)));
    }
    for (const y of [.228, .582, .958]) box(-5.318, y, cart, .553, .036, 3.296, wood);
    for (const d of [-1.651, 0, 1.651]) box(-5.318, .577, cart + d, .552, .827, .048, trim);
    const sale = paint(320, 96, (c, w, h) => {
      rect(c, 0, 0, w, h, '#fff3c8'); border(c, w, h, 4, '#bb4935');
      text(c, '古本   一冊  100円', 160, 51, 37, '#b33927', 295, mincho);
    });
    for (const d of [-.823, .823]) face(-5.032, .965, cart + d, .492, .143, sale);
    flat(-5.322, .129, cart, 1.65, 4.874, shade); block(-5.311, cart, .591, 3.345);
    vending(46.916); pot(-5.559, 54.426, 1.025, true);
    spill(50.636, 7.659, false);
  }

  martShell(); martInside(); martFront();
  cafe(); bookshop();
  ctx.scene.add(group);
}
