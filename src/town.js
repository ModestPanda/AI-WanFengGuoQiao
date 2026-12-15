import * as T from 'three';

function random(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}

// One atlas for the whole district. Each 256px cell has its own mip guard.
function townAtlas() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048; canvas.height = 1024;
  const c = canvas.getContext('2d'), rnd = random(1908);
  function rect(x, y, w, h, color) {
    c.fillStyle = color; c.fillRect(x, y, w, h);
  }
  function dot(x, y, r, color) {
    c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 2 * Math.PI); c.fill();
  }
  function gradient(...colors) {
    const g = c.createLinearGradient(0, 0, 0, 256);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function cell(i, draw) {
    c.save(); c.translate(i % 8 * 256, Math.floor(i / 8) * 256);
    c.beginPath(); c.rect(0, 0, 256, 256); c.clip(); draw(); c.restore();
  }
  function grain(count, size) {
    for (let i = 0; i < count; i++)
      rect(rnd() * 256, rnd() * 256, size, size, rnd() < .5 ? '#100f3430' : '#fff2d22a');
  }
  // Sliding windows: blue reflections, roller blinds, folded curtains, lit rooms.
  [ ['#262439', '#534e68', '#302f46'], ['#313045', '#696780', '#3d3955'],
    ['#1e2034', '#45465c', '#29283c'], ['#383247', '#80627a', '#443e58'],
    ['#945b51', '#ffdc9a', '#e7975c'], ['#8f5950', '#ffebc6', '#f6b974'],
    ['#606888', '#eaf6ff', '#a1bdda'], ['#93595d', '#ffdfa0', '#ef9860']
  ].forEach((stops, i) => cell(i, () => {
    rect(0, 0, 256, 256, gradient(...stops));
    if (i === 2 || i === 6) {
      for (let y = 5; y < (i === 2 ? 256 : 145); y += 7) {
        rect(0, y, 256, 2, '#15163066'); rect(0, y + 2, 256, 1, '#fffaf156');
      }
      for (const x of [39, 217]) rect(x, 0, 2, 145, '#17173466');
    } else {
      for (let x = 1; x < 256; x += 7 + rnd() * 6) {
        if ((i === 7 || i === 3) && x > 58 && x < 197) continue;
        rect(x, 0, 5, 256, '#231a3426'); rect(x + 6, 0, 2, 256, '#fff5cd24');
      }
    }
    if (i === 7 || i === 6) {
      rect(144, 206, 112, 50, '#42283799'); rect(167, 183, 20, 24, '#5d3642cd');
      for (let j = 0; j < 32; j++) dot(177 + rnd() * 34 - 17, 172 + rnd() * 15, 4, '#362c4094');
      if (i === 7) {
        rect(94, 0, 2, 61, '#382139'); dot(95, 64, 14, '#fffddb');
        rect(73, 50, 44, 15, '#934a38');
      }
    }
    rect(0, 0, 256, 256, gradient('#150d2b88', '#27183300', '#25132a00', '#17112342'));
    rect(4, 4, 248, 6, '#221e31'); rect(4, 245, 248, 7, '#26243c');
    for (const x of [4, 125, 246]) {
      rect(x, 6, 6, 244, '#252336'); rect(x + 5, 7, 1, 237, '#9b8190');
    }
    rect(11, 12, 112, 228, '#49375817');
  }));
  cell(8, () => { // outdoor condenser, concentric wire grille
    rect(0, 0, 256, 256, '#d8d3ca');
    c.save(); c.translate(99, 129); c.scale(.72, 1); dot(0, 0, 111, '#343244');
    for (let i = 0; i < 3; i++) {
      c.rotate(Math.PI * 2 / 3); dot(42, 17, 42, '#5b5b66');
    }
    dot(0, 0, 25, '#aaa7a7'); c.strokeStyle = '#bab9bc'; c.lineWidth = 2;
    for (let r = 29; r <= 111; r += 7) { c.beginPath(); c.arc(0, 0, r, 0, 2 * Math.PI); c.stroke(); }
    for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); rect(0, -1, 110, 2, '#aeafb6'); }
    c.restore(); rect(190, 0, 2, 256, '#85848e'); rect(200, 23, 41, 12, '#506c8d');
    for (let y = 134; y < 226; y += 6) rect(202, y, 36, 2, '#716b72');
  });
  cell(9, () => {
    rect(0, 0, 256, 256, gradient('#372234', '#795047', '#513142'));
    for (let x = 10; x < 250; x += 19) {
      rect(x, 0, 3, 256, '#2a1a2b90'); rect(x + 3, 0, 2, 256, '#ac766997');
    }
    rect(28, 15, 31, 213, '#282235'); rect(33, 18, 21, 207, gradient('#805052', '#ffcc86', '#ac6456'));
    for (let y = 42; y < 225; y += 23) rect(32, y, 26, 2, '#644750');
    rect(178, 143, 34, 10, '#19182a'); rect(178, 142, 34, 3, '#c7aa91');
    dot(132, 91, 5, '#252137'); dot(132, 90, 2, '#b8aa96');
  });
  // Fine ceramic cladding and rendered plaster. Cornice/contact shade is baked in.
  for (const i of [10, 11]) cell(i, () => {
    rect(0, 0, 256, 256, gradient('#8c869a', '#eee6e2', '#fffaf4', '#e3dbe1', '#ada5b3'));
    if (i === 10) for (let y = 0; y < 256; y += 10) {
      rect(0, y, 256, 1, '#47445a62');
      for (let x = (y % 20) - 20; x < 256; x += 20) {
        rect(x, y, 1, 10, '#4c3e5b45'); if (rnd() < .3) rect(x, y, 20, 10, '#302f440f');
      }
    }
    grain(5400, 1.3);
  });
  // Riverfront businesses. Upper transoms and pendants remain readable across water.
  [['#ffcf88', '#ce7155'], ['#d2f0ff', '#5986a1'], ['#ffe8cb', '#bc7765'], ['#bbeae7', '#528586']]
    .forEach(([light, low], i) => cell(12 + i, () => {
      rect(0, 0, 256, 256, gradient(low, light, light, low));
      for (let x = 10; x < 256; x += 57) {
        rect(x, 0, 1, 69, '#312c3a'); dot(x, 70, 5, '#fffdee');
        rect(x - 7, 63, 14, 6, '#592e3a');
      }
      for (let x = 0; x < 256; x += 4) {
        const h = 8 + rnd() * 43; rect(x, 188 - h, 3, h, rnd() < .5 ? '#694457a0' : '#3929408a');
      }
      rect(0, 187, 256, 62, '#39243987'); rect(0, 191, 256, 6, '#301d35bb');
      for (let x = 6; x < 256; x += 40) rect(x, 0, 3, 256, '#2b2336');
      for (const y of [6, 44, 240]) rect(0, y, 256, 5, '#362638');
    }));
  const signs = ['洋菓子  灯', 'みずいろ薬局', '川辺食堂', '花 と 葉', '喫茶  茜', 'こよい湯'];
  const dyes = ['#804047', '#3e6683', '#633843', '#286363', '#534156', '#3c476c'];
  signs.forEach((label, i) => cell(16 + i, () => {
    rect(0, 0, 256, 256, dyes[i]);
    for (const y of [23, 230]) rect(11, y, 234, 5, '#ffd6aa');
    c.fillStyle = '#ffefd4'; c.font = 'bold 151px "Yu Gothic",Meiryo,"Microsoft YaHei",sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, 128, 133, 207);
  }));
  cell(22, () => {
    for (let x = 8; x < 256; x += 12) rect(x, 0, 2, 256, '#28243a');
    for (const y of [7, 226]) rect(0, y, 256, 10, '#231f31');
  });
  cell(23, () => {
    rect(0, 0, 256, 256, gradient('#746a78', '#ada0a1', '#908592', '#554f69', '#403e50'));
    for (let y = 4; y < 256; y += 41) {
      rect(0, y, 256, 2, '#1e203778');
      for (let x = y % 2 * 25; x < 256; x += 50) {
        rect(x, y, 1, 41, '#1e203782');
        if (rnd() < .4) rect(x, y, 50, 41, '#35253c2a');
      }
    }
    grain(4100, 2);
  });
  cell(24, () => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 121);
    g.addColorStop(0, 'rgba(255,255,255,.62)'); g.addColorStop(.36, 'rgba(255,255,255,.28)');
    g.addColorStop(1, 'rgba(255,255,255,0)'); rect(0, 0, 256, 256, g);
  });
  cell(26, () => { // only dappled shade; the trees belong to the street module
    for (let i = 0; i < 45; i++) {
      const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 87;
      const x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r;
      dot(x, y, 25, '#ffffff17');
      for (let j = 0; j < 38; j++) dot(x + rnd() * 42 - 21, y + rnd() * 42 - 21, 1 + rnd() * 5, '#ffffff38');
    }
  });
  cell(27, () => rect(0, 0, 256, 256, '#ffffff'));
  // A whole row of distant flats costs one quad, not a box for every sash.
  for (let i = 28; i < 32; i++) cell(i, () => {
    rect(0, 0, 256, 256, gradient('#373449', '#655e78', '#55526e'));
    rect(0, 4, 256, 14, '#8e8191');
    for (let x = 16; x < 250; x += 48) {
      const occupied = ((x - 16) / 48 + i * 2) % 5 === 0 || rnd() < .1;
      const glass = occupied ? (rnd() < .6 ? '#ffdaac' : '#cde9ff') : '#43435d';
      rect(x - 2, 48, 33, 117, '#302e45'); rect(x, 53, 29, 106, glass);
      rect(x + 14, 53, 1.4, 106, '#36334a'); rect(x, 53, 14, 106, '#32244133');
      rect(x - 3, 165, 35, 7, '#a0959e');
    }
    if (i % 2) {
      rect(0, 141, 256, 7, '#302b42'); rect(0, 172, 256, 56, '#777084');
      for (let x = 30; x < 256; x += 48) rect(x, 145, 2, 34, '#302b42');
    }
  });
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace; texture.anisotropy = 4;
  return texture;
}

// Work in metres / positive chainage s throughout. Only the buffer writer and
// collision registration convert s to world z. Faces have separate vertices for
// hard normals; each material gets a single indexed mesh, including all trim.
export function town(ctx) {
  const map = townAtlas(), rnd = random(36571);
  const lit = new T.MeshLambertMaterial({ map, vertexColors: true });
  const glass = new T.MeshBasicMaterial({ map, vertexColors: true });
  const grate = new T.MeshLambertMaterial({ map, vertexColors: true, alphaTest: .36, side: T.DoubleSide });
  const shade = new T.MeshBasicMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, opacity: .72 });
  const glow = new T.MeshBasicMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
  const batches = new Map(), color = new T.Color();
  const white = 0xffffff, ink = 0x302d42, trim = 0x474256, ridge = 0x383449;
  const walls = [0xbbaaa6, 0xb9afac, 0xa99494, 0xb3a5a8, 0xb1a19a, 0x9491a0];
  const bases = [0x9b6d61, 0x937b77, 0xbba299, 0x8f8285, 0x926457, 0x938c93];
  function quad(a, b, d, e, paint, tile = 27, mat = lit) {
    if (!batches.has(mat)) batches.set(mat, { pos: [], uv: [], rgb: [], index: [] });
    const { pos, uv, rgb, index } = batches.get(mat), n = pos.length / 3;
    const u = (tile % 8 + .02) / 8, v = 1 - (Math.floor(tile / 8) + .98) / 4;
    const w = .96 / 8, h = .96 / 4;
    color.setHex(paint);
    for (const p of e ? [a, b, d, e] : [a, b, d]) {
      pos.push(p[0], p[1], -p[2]); rgb.push(color.r, color.g, color.b);
    }
    index.push(n, n + 1, n + 2); uv.push(u, v, u + w, v, u + w, v + h);
    if (e) { index.push(n, n + 2, n + 3); uv.push(u, v + h); }
  }
  // Face codes: +/-1 look along +/-X; +/-2 look along +/-world Z.
  function panel(x, y, s, width, height, facing, ...surface) {
    const dx = Math.abs(facing) === 2 ? facing * width / 4 : 0;
    const ds = Math.abs(facing) === 1 ? facing * width / 2 : 0;
    const l = y - height / 2, h = y + height / 2;
    quad([x-dx,l,s-ds], [x+dx,l,s+ds], [x+dx,h,s+ds], [x-dx,h,s-ds], ...surface);
  }
  function top(x, y, s, dx, ds, ...surface) {
    const a = x - dx / 2, b = x + dx / 2, l = s - ds / 2, h = s + ds / 2;
    quad([a,y,l], [b,y,l], [b,y,h], [a,y,h], ...surface);
  }
  function box(x, y, s, dx, dy, ds, paint, tile = 27) {
    for (const side of [-1, 1]) {
      panel(x + side * dx / 2, y, s, ds, dy, side, paint, tile);
      panel(x, y, s - side * ds / 2, dx, dy, 2 * side, paint, tile);
    }
    top(x, y + dy / 2, s, dx, ds, paint);
    top(x, y - dy / 2, s, -dx, ds, paint);
  }
  function block(x0, x1, begin, end) { ctx.block(x0, -end, x1, -begin); }
  function pickPane(chance) {
    return (rnd() < chance ? 4 : 0) + Math.floor(rnd() * 4);
  }
  function sash(x, y, s, w, h, facing, tile, detail) {
    const sign = Math.sign(facing), front = Math.abs(facing) === 1;
    const dx = front ? sign : 0, ds = front ? 0 : -sign;
    const frame = (out, yc, width, height, depth, paint) =>
      box(x + dx * out, yc, s + ds * out, front ? depth : width, height, front ? width : depth, paint);
    if (detail) {
      frame(.036, y, w + .12, h + .11, .095, ink);
      frame(.094, y - h / 2 - .04, w + .2, .065, .21, trim);
      frame(.097, y, .042, h, .055, ink);
    }
    const offset = detail ? .087 : .032;
    panel(x + dx * offset, y, s + ds * offset, w, h, facing, white, tile, glass);
    if (detail && tile >= 4) {
      panel(x + dx * .14, y, s + ds * .14, w * 1.65, h * 1.7, facing,
        tile === 6 ? 0x565570 : 0x86502b, 24, glow);
    }
  }
  function condenser(x, y, s) {
    box(x + .19, y, s, .36, .57, .88, 0xcac6c2);
    panel(x + .375, y, s, .86, .53, 1, 0xb5aeb3, 8);
    for (const side of [-.3, .3]) box(x + .2, y - .32, s + side, .41, .08, .085, trim);
    box(x + .08, y + .25, s + .52, .075, .86, .075, 0xc0ada1);
  }
  function porch(x, s, accent) {
    box(x + .19, .193, s, .64, .145, 1.73, 0x95868b);
    box(x + .042, 1.35, s, .12, 2.24, 1.29, ink);
    panel(x + .108, 1.35, s, 1.13, 2.12, 1, white, 9, glass);
    box(x + .16, 1.26, s + .42, .078, .44, .036, 0xdfbb93);
    box(x + .39, 2.56, s, .9, .13, 1.97, trim);
    box(x + .39, 2.485, s, .8, .035, 1.86, accent);
    box(x + .18, 2.448, s, .2, .044, .48, 0xffe8b4, 27);
    panel(x + .14, 2.37, s, .41, .08, 1, 0xffedbd, 27, glass);
    panel(x + .17, 1.85, s, 3.45, 2.7, 1, 0xff9957, 24, glow);
    top(x + .85, .134, s, 2.45, 2.9, 0xe3874c, 24, glow);
    box(x + .079, 1.54, s - .85, .16, .36, .21, trim);
    panel(x + .161, 1.59, s - .85, .15, .13, 1, 0xbdb3a6);
    box(x + .098, 1.1, s - .87, .2, .27, .43, accent);
    panel(x + .202, 1.17, s - .87, .33, .05, 1, ink);
  }
  function balcony(x, y, s, w, solid, paint) {
    const depth = solid ? 1.03 : .61, edge = x + depth;
    box(x + depth / 2, y, s, depth, .16, w, paint);
    box(x + depth / 2, y - .086, s, depth, .035, w, trim);
    if (solid) box(edge - .06, y + .43, s, .135, .78, w, paint, 10);
    else panel(edge, y + .57, s, w, .99, 1, white, 22, grate);
    box(edge, y + 1.07, s, .09, .076, w + .08, ink);
    for (const side of [-1, 1]) {
      const p = s + side * (w / 2 - .04);
      if (solid) box(x + depth / 2, y + .45, p, depth, .78, .09, paint);
      else panel(x + depth / 2, y + .57, p, depth, .99, 2 * side, white, 22, grate);
      box(x + depth / 2, y + 1.07, p, depth, .07, .07, ink);
    }
    for (let i = 0, count = Math.ceil(w / 2.6); i <= count; i++) {
      box(edge, y + .57, s + (i / count - .5) * (w - .09), .061, .98, .061, ink);
    }
  }
  function pitchedRoof(x, y, s, depth, width, rise, paint) {
    // The gable triangles show on the side facing an approaching pedestrian.
    for (const side of [-1, 1]) {
      const a = x - depth / 2 * side, b = x + depth / 2 * side, end = s - side * width / 2;
      quad([a,y,end], [b,y,end], [x,y+rise,end], null, paint);
      const outer = b + side * .38, p = s - side * (width / 2 + .32), q = 2 * s - p;
      const low = y - rise * .76 / depth, high = y + rise;
      quad([x,high,p], [outer,low,p], [outer,low,q], [x,high,q], ridge);
      quad([x,high-.14,q], [outer,low-.14,q], [outer,low-.14,p], [x,high-.14,p], ink);
      for (const z of [p, q]) {
        const l = z === p ? x : outer, r = z === p ? outer : x;
        const ly = z === p ? high : low, ry = z === p ? low : high;
        quad([l,ly-.145,z], [r,ry-.145,z], [r,ry,z], [l,ly,z], ink);
      }
      box(outer, low - .07, s, .14, .17, width + .68, ink);
    }
    box(x, y + rise + .025, s, .21, .17, width + .75, trim);
  }
  function aerial(x, y, s) {
    box(x, y + .83, s, .032, 1.8, .032, ink);
    box(x, y + 1.67, s, 1.32, .031, .032, ink);
    for (let j = 0; j < 5; j++) box(x + j * .285 - .57, y + 1.68, s, .029, .03, .9 - j * .105, trim);
  }
  function home(begin, end, front, floors, style, gable = false, rear = -15.85) {
    const s = (begin + end) / 2, width = end - begin;
    const depth = front - rear, x = (front + rear) / 2, tall = floors > 2;
    const base = bases[style], paint = walls[style], slim = width < 3;
    const height = 3.05, roof = .12 + floors * height;
    const bays = Math.max(1, Math.round(width / 3.3)), step = (width - .48) / bays;
    const door = style % 2 ? 0 : bays - 1, doorS = begin + .24 + step * (door + .5);
    block(rear, front + .14, begin, end);
    block(front + .14, front + .51, doorS - .88, doorS + .88);
    for (let k = 0; k < floors; k++) {
      const y = .12 + height * k, wall = k ? paint : base;
      box(x, y + height / 2, s, depth, height, width, wall, tall ? 10 : 11);
      const terrace = k > 0 && !slim;
      if (k === 0) {
        box(x, .265, s, depth + .08, .29, width + .08, 0x645d67);
        porch(front, doorS, 0x855047);
      }
      for (let j = 0; j < bays; j++) {
        const p = begin + .24 + (j + .5) * step;
        if (!k && j === door) continue;
        const eveningRoom = (k === 1 && j === 0 && style % 2) || (!k && front < -9.6);
        const tile = eveningRoom ? (style === 2 ? 4 : 7) : pickPane(.23);
        const w = Math.min(step * .7, 2.4);
        sash(front, y + (terrace ? 1.28 : 1.55), p, w, terrace ? 2.02 : 1.45, 1, tile, true);
        if (!tall) box(front + .23, y + 2.48, p, .55, .086, w + .39, ridge);
      }
      if (terrace) balcony(front, y + .11, s, width - .75, tall || style % 2 === 0, wall);
      for (const side of [-1, 1]) {
        const edge = s - side * width / 2, count = depth > 7 ? 3 : 2;
        for (let i = 0; i < count; i++) {
          if (i === 0 && (style + k) % 2 === 0) continue;
          const px = rear + depth * (.5 + i) / count;
          sash(px, y + 1.6, edge, i === 0 ? .7 : 1.64, i === 0 ? .83 : 1.32, side * 2, pickPane(.2), true);
        }
      }
      if (tall) box(x, y + 2.98, s, depth + .13, .13, width + .12, 0x736d7c);
    }
    const pipeS = end - .165;
    box(front + .12, (roof + .12) / 2, pipeS, .096, roof - .12, .096, 0x716375);
    for (let y = .58; y < roof; y += 1.92) box(front + .096, y, pipeS, .19, .059, .137, trim);
    box(front + .21, roof - .2, pipeS, .32, .096, .096, trim);
    if (!slim) {
      const where = door === 0 ? end - 1.11 : begin + .99;
      condenser(front, .54, where);
      block(front + .14, front + .41, where - .55, where + .56);
      if (tall) condenser(front, 3.71, where);
    }
    if (gable) pitchedRoof(x, roof, s, depth, width, 1.05 + style * .11, paint);
    else {
      box(x, roof + .12, s, depth + .64, .28, width + .56, ridge);
      box(x, roof + .31, s, depth + .34, .14, width + .39, paint);
      if (tall) {
        box(x - 1, roof + 1.18, s + 1.1, 3, 1.68, 3, paint, 10);
        box(x - 1, roof + 2.07, s + 1.1, 3.25, .14, 3.22, trim);
      }
    }
    if (!slim && style % 2) aerial(x, roof + (gable ? 1.55 : .38), s - 1.7);
  }

  for (const [lo, hi] of [[-25, 3], [18, 26], [36, 39], [55, 100]]) {
    top(-11.05, .12, (lo + hi) / 2, 9.9, hi - lo, 0x888197);
    for (let s = lo + 2; s < hi; s += 2) top(-11.05, .124, s, 9.9, .016, 0x625c6e);
  }
  home(-24.6, -15, -7.32, 3, 2);
  home(-14.12, -6.5, -7.21, 2, 3, true);
  home(-5.85, 2.54, -7.4, 2, 0);
  home(18.48, 25.52, -9.62, 2, 1, true);
  home(36.36, 38.63, -7.18, 2, 4);
  home(55.47, 63.47, -9.65, 2, 2);
  home(64.25, 75.83, -7.49, 4, 5);
  home(76.53, 78.64, -7.48, 2, 3);
  home(90.22, 99.57, -7.33, 3, 1, true);
  for (const s of [19, 25, 56, 63]) top(-7.55, .128, s, 2.79, .074, 0xe9e0d7);

  // Embankment: stone courses below the cap, an iron guard, and paving behind it.
  const bankStart = -90, bankEnd = 166;
  top(78.59, .12, 38, 98.82, 256, 0x918693);
  for (let s = bankStart; s < bankEnd; s += 4) {
    panel(28.8, -1.05, s + 2, 4, 1.9, -1, 0xa299a9, 23);
    top(31.65, .124, s, 4.9, .035, 0x574e66);
    box(29.06, .68, s, .105, 1.13, .105, ink);
    box(29.06, .27, s, .18, .3, .18, trim);
  }
  for (const y of [.41, .79, 1.19]) box(29.06, y, 38, .073, .072, 256, ink);
  box(28.99, .01, 38, .38, .22, 256, 0xb9a9ac);
  panel(28.795, -.17, 38, 256, .075, -1, 0x49445c);
  for (let s = -82; s < 160; s += 11) {
    top(31.7, .13, s, 5.68, 8.7, 0x292138, 26, shade);
    panel(28.787, -.61, s, 8, 1.43, -1, 0x201a31, 26, shade);
  }
  for (let s = -76; s < 158; s += 11) {
    if (Math.abs(s - 84) < 5) continue;
    box(29.55, 2.03, s, .094, 3.82, .094, ink);
    box(29.55, .42, s, .19, .6, .19, trim);
    box(29.88, 3.98, s, .83, .095, .13, ink);
    box(30.24, 3.93, s, .54, .16, .39, ridge);
    for (const face of [-1, 2, -2]) {
      panel(face === -1 ? 29.958 : 30.24, 3.84, s - (face === -1 ? 0 : face * .103),
        face === -1 ? .39 : .51, .125, face, 0xffedd1, 27, glass);
    }
    top(30.24, 3.838, s, -.55, .41, 0xffedc9, 27, glass);
    panel(29.94, 3.84, s, 2.5, 2.42, -1, 0xffac70, 24, glow);
    top(31.65, .141, s, 5.53, 7.48, 0xf19c64, 24, glow);
    panel(28.786, -.61, s, 4.7, 1.44, -1, 0xb6754d, 24, glow);
  }
  function storefront(x, s, w, kind) {
    const accent = [0xb95a45, 0x468198, 0xb66941, 0x467672, 0x803749, 0x495a7d][kind];
    panel(x - .055, 1.37, s, w - .25, 2.35, -1, white, 12 + kind % 4, glass);
    box(x - .23, 2.89, s, .57, .6, w, accent);
    panel(x - .53, 2.89, s, Math.min(w - .12, 3.8), .58, -1, white, 16 + kind, glass);
    for (const side of [-1, 1]) box(x - .09, 1.38, s + side * (w / 2 - .084), .22, 2.52, .165, trim);
    const stripes = kind % 2 ? 15 : 1;
    for (let i = 0; i < stripes; i++) {
      const l = s - w / 2 + i * w / stripes, r = l + w / stripes;
      const color = i % 2 ? 0xffe7c9 : accent;
      quad([x-.88,2.29,l], [x-.88,2.29,r], [x-.08,2.64,r], [x-.08,2.64,l], color);
      panel(x - .88, 2.222, (l + r) / 2, r - l, .14, -1, color);
    }
    top(x - 1.32, .144, s, 5.45, w * 1.42, kind % 2 ? 0x87a1b6 : 0xff9351, 24, glow);
    panel(x - .9, 1.35, s, w * 1.62, 4.48, -1, 0x8e6247, 24, glow);
  }
  // A varied first row: narrow family businesses in among wider balcony blocks.
  function riverside(begin, end, floors, style, shop, setback) {
    const x = 34.7 + setback, s = (begin + end) / 2, w = end - begin;
    const depth = 9 + style * .56, paint = walls[style], roof = .32 + 3 * floors;
    const bays = Math.round(w / 3.3), gap = (w - .66) / bays;
    box(x + depth / 2, roof / 2, s, depth, roof, w, paint, 11);
    box(x + depth / 2, roof + .13, s, depth + .8, .3, w + .53, trim);
    box(x + depth / 2, roof + .38, s, depth + .35, .24, w + .28, paint);
    if (floors > 3) {
      const cx = x + depth * .57, cs = s + (style % 2 ? 1 : -1) * w * .2;
      box(cx, roof + 1.46, cs, 3.8, 2, 3.96, paint);
      box(cx, roof + 2.48, cs, 4.07, .12, 4.27, ridge);
      if (style % 2) aerial(cx, roof + 2.53, cs);
    }
    if (shop) {
      const n = Math.max(1, Math.round(w / 6)), span = (w - .52) / n;
      for (let j = 0; j < n; j++) storefront(x, begin + .26 + (j + .5) * span, span, (style + j) % 6);
    }
    for (let k = 0; k < floors; k++) {
      const y = .32 + k * 3, rail = k > 0 && style !== 4;
      for (const side of [-1, 1]) {
        for (let j = 0; j < 3; j++) {
          sash(x + depth * (.16 + j * .33), y + 1.51, s - side * w / 2, 1.67, 1.33, side * 2, pickPane(.2), false);
        }
      }
      if (k === 0 && shop) continue;
      for (let j = 0; j < bays; j++) {
        const p = begin + .33 + gap * (j + .5);
        sash(x, y + 1.47, p, gap * .71, rail ? 2.14 : 1.56, -1, pickPane(.32), false);
      }
      if (rail) {
        box(x - .54, y + .025, s, 1.1, .16, w - .4, trim);
        box(x - 1.03, y + .46, s, .15, .74, w - .42, paint);
        box(x - 1.04, y + 1.06, s, .092, .075, w - .37, ink);
        for (let j = 0; j <= bays; j++) {
          const p = begin + .33 + j * gap;
          box(x - .52, y + .62, p, 1.07, 1.03, .094, paint);
        }
      } else box(x - .2, y + .07, s, .42, .11, w, trim);
    }
    if (floors > 2) {
      for (const side of [-1, 1]) box(x - .14, roof / 2, s + side * (w / 2 - .15), .38, roof, .32, paint);
    }
    for (let p = begin + 2; p < end; p += 9) {
      panel(x - 1.16, 2.3, p, 7, 6.1, -1, 0x20192e, 26, shade);
    }
  }
  // start, end, floors, facade, retail, extra distance back from the walk
  for (const lot of [
    [-79,-65,3,3,true,1], [-63,-51,4,1,false,4], [-48,-37,2,0,true,0],
    [-35,-21,4,2,false,1], [-18,-7,3,3,true,0], [-6,5,3,4,true,1.4],
    [6,17.5,2,1,true,.25], [19,33,5,5,true,2.8], [36,46,2,3,true,.4],
    [47,62,4,2,false,2.2], [64,76,3,0,true,.7], [91,103,3,1,true,1.8],
    [105,117,4,3,false,3], [119,132,2,5,true,0], [135,153,3,0,false,2.5]
  ]) riverside(...lot);

  // Background cards wrap three sides of solid buildings. Cool tints, reduced
  // contrast and lower light density separate the rows even before scene fog.
  function distant(front, begin, end, floors, backRow = false, depth = 12) {
    const dir = front < 0 ? 1 : -1, x = front - dir * depth / 2;
    const w = end - begin, s = (begin + end) / 2, h = 3 * floors + .4;
    const paint = backRow ? 0x85829b : walls[Math.floor(rnd() * walls.length)];
    box(x, h / 2, s, depth, h, w, paint);
    box(x, h + .14, s, depth + .44, .3, w + .49, trim);
    if (floors > 3) {
      box(x + .5, h + 1.1, s - w * .14, 4.1, 1.85, w * .27, paint);
      if (!backRow && rnd() > .6) aerial(x, h + 2, s - w * .15);
    }
    for (let k = 0; k < floors; k++) {
      const y = k * 3 + 1.88;
      const tint = backRow ? 0xbeb5d0 : 0xf0e2ee;
      panel(front + dir * .055, y, s, w - .68, 2.78, dir, tint, 28 + Math.floor(rnd() * 4), glass);
      for (const side of [-1, 1]) {
        panel(x, y, s - side * (w / 2 + .055), depth - 1, 2.74, side * 2, tint, 28 + Math.floor(rnd() * 4), glass);
      }
    }
    if (dir > 0) block(front - depth, front, begin, end);
  }
  // Keep the railway corridor traversable in both directions.
  function district(x, begin, end, min, max, deep, depth = 12) {
    for (let p = begin; p < end - 8;) {
      const w = Math.min(end - p, 10 + rnd() * 10);
      distant(x + Math.sign(x) * rnd() * 3, p, p + w, min + Math.floor(rnd() * (max - min + 1)), deep, depth);
      p += w + 1.8 + rnd() * 4;
    }
  }
  for (const [lo, hi] of [[-86, 77], [91, 168]]) {
    district(52, lo, hi, 4, 7, false);
    district(74, lo < 0 ? lo - 8 : lo, hi, 5, 9, true);
    district(-43, lo, hi, 4, 8, true);
  }
  for (const [lo, hi] of [[-77, 38.53], [45.47, 77], [91, 151]]) district(-19.7, lo, hi, 2, 4, false);
  // Keep the cross street clear to its T junction; the end house faces +X.
  home(36.75, 46.9, -35.6, 2, 1, true, -42);
  top(-34.65, .12, 41.825, 2.2, 10.15, 0x837a86);
  for (const [x, lo, hi] of [[-7.8,-78,-26], [-8.3,101,157]]) {
    district(x, lo, hi, 2, 4, true, 8);
  }
  top(-42, -.04, 32, 52, 270, 0x776e81);
  for (const [lo, hi] of [[-85, -25], [100, 167]]) top(-11.05, .12, (lo + hi) / 2, 9.9, hi - lo, 0x77717f);
  for (const s of [-60, 142]) {
    // Just the low termination of the street below the sunset, not the water.
    box(-.25, 3.2, s, 14, 6.5, 9, 0x847c95);
    for (const dir of [-1, 1]) {
      for (let k = 0; k < 2; k++) panel(-.25, 1.6 + k * 3, s - dir * 4.55, 13, 2.82, dir * 2, 0xc1b3c9, 29 + k, glass);
    }
    block(-7.25, 6.75, s - 4.5, s + 4.5);
  }
  for (const [material, data] of batches) {
    const geo = new T.BufferGeometry();
    geo.setIndex(data.index);
    geo.setAttribute('position', new T.Float32BufferAttribute(data.pos, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(data.rgb, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(data.uv, 2));
    geo.computeVertexNormals();
    const mesh = new T.Mesh(geo, material);
    mesh.name = 'town/' + (material === lit ? 'masonry' : material === glass ? 'interiors' :
      material === grate ? 'ironwork' : material === shade ? 'shade' : 'lamplight');
    if (material === glow) mesh.renderOrder = 2;
    ctx.scene.add(mesh);
  }
}
