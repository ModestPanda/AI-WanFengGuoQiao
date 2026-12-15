import * as T from 'three';

const PI = Math.PI, HALF = PI / 2;
const UP = new T.Vector3(0, 1, 0);
const sides = [-1, 1];
const poles = [-7, 14, 32, 51, 70, 89];
const lamps = [-11, 10, 30, 50, 70, 90];
const poleX = -3.85, lampX = 6.65;

// s is used only for placement along the street. Components use local XYZ,
// with +Z the front face of a sign, seat or signal head.
export function street(ctx) {
  const root = new T.Group();
  root.name = 'Street furniture';
  const cube = new T.BoxGeometry(), plane = new T.PlaneGeometry();
  const cylinders = new Map();
  const lit = color => new T.MeshLambertMaterial({ color });
  const flat = color => new T.MeshBasicMaterial({ color });
  const iron = lit(0x353449), ink = lit(0x202035), enamel = lit(0x504e61);
  const zinc = lit(0x848397), silver = lit(0xbab6bc), concrete = lit(0x96909a);
  const cable = lit(0x17172a), porcelain = lit(0x91a6ab);
  const amber = flat(0xedb55a), lens = flat(0xffefd2), core = flat(0xfffdf3);
  const ochre = lit(0xd78a50), cedar = lit(0xb76842), endGrain = lit(0x8e4f39);
  let seed = 7081;
  const rand = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;

  function place(parent, object, x, y, z, yaw = 0) {
    object.position.set(x, y, z);
    object.rotation.y = yaw;
    parent.add(object);
    return object;
  }
  function prop(name, x, s, width, depth, yaw = 0) {
    const group = place(root, new T.Group(), x, 0, -s, yaw);
    group.name = `${name} ${s}`;
    if (width) ctx.block(x - width / 2, -s - depth / 2, x + width / 2, -s + depth / 2);
    return group;
  }
  function box(g, m, x, y, z, w, h, d) {
    const obj = place(g, new T.Mesh(cube, m), x, y, z);
    obj.scale.set(w, h, d);
    return obj;
  }
  function cyl(g, m, x, y, z, r, h, bottom = r, n = 10) {
    const key = `${r}/${bottom}/${n}`;
    if (!cylinders.has(key)) cylinders.set(key, new T.CylinderGeometry(r, bottom, 1, n));
    const obj = place(g, new T.Mesh(cylinders.get(key), m), x, y, z);
    obj.scale.y = h;
    return obj;
  }
  function bar(g, m, a, b, width, depth = width) {
    const start = new T.Vector3(...a), dir = new T.Vector3(...b).sub(start);
    const mid = start.addScaledVector(dir, .5);
    const obj = box(g, m, mid.x, mid.y, mid.z, width, dir.length(), depth);
    obj.quaternion.setFromUnitVectors(UP, dir.normalize());
    return obj;
  }
  function curve(g, m, path, radius, steps, faces = 5) {
    g.add(new T.Mesh(new T.TubeGeometry(path, steps, radius, faces, false), m));
  }
  function span(g, a, b, sag, radius, steps = 12, drift = 0) {
    const start = new T.Vector3(...a), end = new T.Vector3(...b);
    const mid = start.clone().lerp(end, .5);
    mid.y -= 2 * sag;
    mid.x += 2 * drift;
    curve(g, cable, new T.QuadraticBezierCurve3(start, mid, end), radius, steps);
  }
  function bend(g, m, points, radius, steps = 10) {
    curve(g, m, new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p))), radius, steps, 6);
  }
  function texture(w, h, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    draw(canvas.getContext('2d'), w, h);
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }
  function print(w, h, draw) {
    return new T.MeshBasicMaterial({ map: texture(w, h, draw) });
  }
  function text(c, value, x, y, size, color, width) {
    c.font = `bold ${size}px "Yu Gothic", Meiryo, "Microsoft YaHei", sans-serif`;
    c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(value, x, y, width);
  }
  function label(g, m, x, y, z, w, h, yaw = 0) {
    const obj = place(g, new T.Mesh(plane, m), x, y, z, yaw);
    obj.scale.set(w, h, 1);
    return obj;
  }

  const glowMap = texture(128, 128, c => {
    const gradient = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [t, a] of [[0, 1], [.12, .74], [.28, .35], [.55, .11], [.82, .022], [1, 0]]) {
      gradient.addColorStop(t, `rgba(255,255,255,${a})`);
    }
    c.fillStyle = gradient; c.fillRect(0, 0, 128, 128);
  });
  function halo(g, x, y, z, w, h, color, opacity) {
    const sprite = new T.Sprite(new T.SpriteMaterial({
      map: glowMap, color, opacity, blending: T.AdditiveBlending,
      transparent: true, depthWrite: false, toneMapped: false
    }));
    sprite.scale.set(w, h, 1);
    return place(g, sprite, x, y, z);
  }

  // Shared cast LED housing. The lens stands proud of the lip so it reads
  // from street level, even before the underside comes into view.
  function luminaire(parent, x, y, scale, small = false) {
    const g = place(parent, new T.Group(), x, y, 0);
    g.scale.setScalar(scale);
    box(g, iron, 0, 0, 0, .94, .125, .46);
    box(g, enamel, 0, .078, 0, .83, .055, .405);
    for (let i = -2; i <= 2; i++) box(g, iron, i * .12, .116, 0, .032, .033, .36);
    box(g, zinc, 0, -.064, 0, .89, .03, .424);
    box(g, small ? core : lens, 0, -.094, 0, .815, .061, .375);
    box(g, core, 0, -.128, 0, .73, .012, .31);
    halo(g, 0, -.2, 0, 2.8, 2.45, small ? 0xc3e6ff : 0xffcb8e, .56);
  }
  function riverLight(s) {
    const g = prop('Promenade light', lampX, s, .39, .39);
    box(g, iron, 0, .16, 0, .39, .08, .39);
    for (const x of sides) for (const z of sides) cyl(g, zinc, .144 * x, .216, .144 * z, .022, .034, .022, 6);
    cyl(g, iron, 0, .565, 0, .118, .74, .165, 12);
    cyl(g, enamel, 0, 1, 0, .093, .15, .134, 12);
    cyl(g, iron, 0, 3.05, 0, .069, 4.1, .095, 12);
    box(g, enamel, -.139, .515, 0, .018, .335, .123).rotation.z = -.06;
    for (const y of [.32, .91, 1.09, 4.96]) cyl(g, enamel, 0, y, 0, y < 1 ? .161 : .104, .055);
    cyl(g, silver, 0, 1.38, 0, .098, .105);
    bend(g, iron, [[0, 5, 0], [-.025, 5.32, 0], [-.17, 5.55, 0], [-.42, 5.64, 0], [-.9, 5.64, 0]], .073, 12);
    bar(g, iron, [-.01, 5.04, 0], [-.64, 5.64, 0], .061, .085);
    box(g, enamel, -.78, 5.64, 0, .2, .17, .18);
    luminaire(g, -1.31, 5.62, 1);
  }

  const stripes = print(512, 512, (c, w, h) => {
    c.fillStyle = '#252336'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#efb842'; c.transform(1, 0, -.55, 1, 0, 0);
    for (let i = 0; i < 7; i++) c.fillRect(128 * i, 0, 60, h);
  });
  function transformer(g, direction) {
    const x = direction * .405;
    box(g, iron, x * .65, 7.02, 0, .83, .094, .43);
    bar(g, iron, [0, 6.71, 0], [x, 7.02, 0], .055);
    cyl(g, zinc, x, 7.52, 0, .249, .87, .249, 14);
    for (const y of [7.13, 7.82, 7.94]) cyl(g, enamel, x, y, 0, .272, .045, .272, 14);
    cyl(g, silver, x, 7.987, 0, .215, .057, .27, 14);
    box(g, enamel, x, 7.55, .25, .214, .14, .019);
    for (const side of sides) {
      const z = .125 * side;
      cyl(g, porcelain, x, 8.09, z, .047, .17);
      cyl(g, enamel, x, 8.12, z, .067, .038);
      bend(g, cable, [[x, 8.18, z], [x * 1.36, 8.38, z * 2], [x * 1.79, 8.69, 0]], .016, 7);
    }
    bend(g, cable, [[x, 7.08, .1], [x, 6.65, .34], [.04, 6.4, .24], [.04, 6.17, 0]], .024);
  }
  // Crossarm height, pin offset and line radius are shared by both the
  // hardware and the spans, including the partial spans beyond the end poles.
  const arms = [[9.77, [-1.2, -.24, 1.2]], [8.51, [-.75, .75]], [6.39, [-.6, .54]]];
  function utilityPole(s, i) {
    const g = prop('Distribution pole', poleX, s, .4, .4);
    cyl(g, concrete, 0, 5.22, 0, .103, 10.2, .181, 12);
    cyl(g, enamel, 0, .345, 0, .183, .45, .2, 12);
    cyl(g, stripes, 0, .949, 0, .189, .766, .19, 16);
    for (const y of [.58, 1.33]) cyl(g, ink, 0, y, 0, .196, .04, .196, 16);
    cyl(g, amber, 0, 1.42, 0, .18, .116, .18, 12);
    for (const y of [1.98, 2.65, 4.3, 5.61, 6.19, 7.37, 8.45, 9.69]) {
      cyl(g, enamel, 0, y, 0, .198 - y * .007, .057);
    }
    const tag = print(96, 256, (c, w, h) => {
      c.fillStyle = '#31586a'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#dfded3'; c.fillRect(6, 6, 84, 134);
      text(c, '嵐', 48, 47, 57, '#244152', 74); text(c, '川', 48, 105, 57, '#244152', 74);
      text(c, `${31 + i}`, 48, 185, 58, '#efebe2', 76);
      c.fillStyle = '#8ab1af'; c.fillRect(16, 223, 64, 9);
    });
    label(g, tag, .131, 2.24, .121, .144, .384, .825);
    box(g, enamel, -.158, 4.02, 0, .032, 4.62, .048);
    for (let j = 0; j < 7; j++) box(g, zinc, 0, 3.35 + .355 * j, (j % 2 ? 1 : -1) * .197, .04, .035, .158);
    for (const [y, pins] of arms) {
      const length = Math.max(...pins.map(Math.abs)) + .1;
      box(g, iron, 0, y, 0, 2 * length, .096, .118);
      for (const side of sides) bar(g, enamel, [0, y - .48, 0], [side * length * .78, y, 0], .042);
      for (const x of pins) {
        cyl(g, enamel, x, y + .122, 0, .034, .223, .034, 6);
        for (const dy of [.122, .182]) cyl(g, porcelain, x, y + dy, 0, .052, .043, .075, 8);
      }
    }
    if (i !== 1 && i !== 4) transformer(g, i % 2 ? -1 : 1);
    box(g, ink, -.276, 6, 0, .308, .415, .25);
    box(g, iron, .22, 5.81, 0, .175, .21, .65);
    bend(g, cable, [[.2, 5.9, -.56], [.21, 5.39, -.24], [.22, 5.31, .21], [.22, 5.86, .48]], .029);
    bend(g, cable, [[-.27, 6.07, .09], [-.48, 5.74, .39], [-.48, 5.55, -.07], [-.32, 6.02, -.3]], .022);
    if (i === 1 || i === 3 || i === 5) {
      bar(g, zinc, [.08, 5.67, 0], [1.08, 5.88, 0], .084);
      bar(g, enamel, [.1, 5.3, 0], [.84, 5.82, 0], .052);
      luminaire(g, 1.31, 5.88, .71, true);
    }
    // Recessed shopfronts sit farther back than the sidewalk edge. Keep
    // both drops on actual facades, clear of the gaps between buildings.
    const [front, from, to] = [[-7.21, -11, -8], [-7.5, 11.35, 17.41], [-6.1, 29.36, 35.41],
      [-6.1, 48.36, 54.41], [-7.49, 67.36, 73.41], [-7.33, 91.5, 94.2]][i];
    span(g, [-.29, 6, 0], [front - poleX - .09, 4.04, s - from], .43, .021, 8);
    span(g, [-.35, 6.1, 0], [front - poleX - .09, 4.08, s - to], .59, .015, 8);
  }
  function distribution() {
    poles.forEach(utilityPole);
    // Fade the two end spans out beyond the playable street.
    const ends = [-42, ...poles, 125];
    const lines = arms.flatMap(([y, pins], tier) => pins.map((x, j) =>
      [x, y + .232, .42 + .13 * tier + j * .078, tier === 2 ? .022 : .014]));
    lines.push([-.29, 6, .87, .037], [-.38, 6.12, .72, .019], [.22, 5.86, .73, .034], [.24, 5.76, .76, .016]);
    for (let i = 1; i < ends.length; i++) {
      const a = ends[i - 1], b = ends[i];
      // Between the terminal poles, two bundled runs go under the rail
      // viaduct at s=84 rather than crossing the moving train at roof level.
      if (a === 70) {
        for (const dx of [-.29, .22]) {
          const x = poleX + dx;
          span(root, [x, 5.86, -a], [x, 5.19, -82.18], .49, .039);
          span(root, [x, 5.19, -82.18], [x, 5.19, -85.82], .054, .039, 6);
          span(root, [x, 5.19, -85.82], [x, 5.86, -b], .135, .039, 6);
        }
        for (const z of [-82.18, -85.82]) {
          box(root, iron, poleX, 5.13, z, .91, .066, .089);
          for (const side of sides) box(root, zinc, poleX + side * .407, 5.35, z, .044, .44, .052);
        }
        continue;
      }
      for (const [dx, y, sag, r] of lines) {
        const x = poleX + dx;
        span(root, [x, y, -a], [x, y, -b], sag * Math.min(1.35, ((b - a) / 19) ** 2), r, 14, dx * .075);
      }
    }
    for (const i of [2, 4]) {
      span(root, [poleX + .54, 6.62, -poles[i]], [lampX, 5.27, -lamps[i]], .46, .015);
    }
  }

  function railing() {
    const g = prop('River rail', 7.25, -18);
    for (let i = 0; i <= 48; i++) {
      const z = -2.5 * i;
      if (i % 4 === 0) {
        box(g, enamel, 0, .215, z, .29, .19, .34);
        box(g, concrete, 0, .697, z, .24, .845, .285);
        box(g, zinc, 0, 1.102, z, .28, .086, .34);
        box(g, iron, 0, 1.16, z, .19, .052, .22);
        box(g, enamel, -.122, .864, z, .014, .116, .177);
        box(g, amber, -.132, .864, z, .007, .043, .111);
      } else {
        box(g, iron, 0, .163, z, .18, .086, .18);
        box(g, enamel, 0, .27, z, .122, .14, .123);
        box(g, iron, 0, .706, z, .084, .939, .088);
        box(g, enamel, 0, 1.109, z, .11, .092, .129);
      }
      if (i % 4 === 0 && i < 48) {
        for (const y of [.38, .643, .906]) box(g, iron, 0, y, z - 5, .052, .046, 9.74);
        box(g, iron, 0, 1.199, z - 5, .141, .1, 10);
        box(g, enamel, 0, 1.256, z - 5, .115, .022, 10);
      }
    }
  }

  function bench(s) {
    const g = prop('Riverside bench', 6.3, s, .76, 1.94, HALF);
    const tilt = -.205;
    for (let i = 0; i < 5; i++) {
      const z = .232 - .109 * i;
      box(g, i % 2 ? cedar : ochre, 0, .549, z, 1.94, .06, .098);
      box(g, endGrain, 0, .538, z + .049, 1.936, .018, .003);
    }
    const back = place(g, new T.Group(), 0, .588, -.228);
    back.rotation.x = tilt;
    for (let i = 0; i < 3; i++) {
      const y = .157 + .146 * i;
      box(back, i === 1 ? cedar : ochre, 0, y, 0, 1.94, .132, .055);
      box(back, endGrain, 0, y - .054, -.028, 1.934, .012, .004);
      for (const side of sides) {
        cyl(back, zinc, side * .77, y, .033, .015, .013, .015, 8).rotation.x = HALF;
      }
    }
    box(g, iron, 0, .388, -.117, 1.584, .071, .065);
    for (const side of sides) {
      const x = side * .77;
      for (const end of sides) {
        box(g, ink, x, .144, .215 * end, .15, .048, .134);
        bar(g, iron, [x, .16, .216 * end], [x, .49, .155 * end], .091, .083);
      }
      box(g, iron, x, .48, 0, .092, .084, .55);
      box(back, iron, x, .201, -.06, .079, .625, .07);
      bar(g, iron, [x, .48, -.15], [x, .589, -.296], .078);
      bend(g, enamel, [[x, .516, .19], [x, .733, .19], [x, .786, .14], [x, .786, -.277]], .031);
      box(g, endGrain, x, .815, -.035, .087, .034, .33);
    }
  }

  const clay = lit(0x995c52), trim = lit(0xc99172), soil = lit(0x3a2733);
  const shrubs = [0x284541, 0x38634d, 0x48744d, 0x51724b].map(lit);
  const bush = new T.DodecahedronGeometry(1);
  const foliage = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  const greens = [0x3c6950, 0x57814c, 0x839858, 0x80a56b, 0x4e8c66].map(n => new T.Color(n));
  const petals = [0xffd352, 0xffec9c, 0xfff3d8, 0xff96a8, 0xe87081, 0xc4a8fc].map(n => new T.Color(n));
  const pollen = new T.Color(0xf9a737);
  // Folded leaves and cupped five-petal flowers share one buffer per planter.
  function flowers(g, palette) {
    const positions = [], colors = [];
    function tri(a, b, c, color) {
      positions.push(...a, ...b, ...c);
      for (let i = 0; i < 3; i++) colors.push(color.r, color.g, color.b);
    }
    for (let i = 0; i < 181; i++) {
      const angle = rand() * 2 * PI, r = Math.sqrt(rand());
      const x = Math.cos(angle) * .298 * r, z = Math.sin(angle) * .75 * r;
      const y = .891 - r * .128 + .132 * rand();
      const a = angle + rand() - .5, dx = Math.cos(a), dz = Math.sin(a);
      const w = .037 + .034 * rand(), len = .14 + .096 * rand();
      const base = [x, y - .127, z], end = [x + dx * len, y + .13 - r * .162, z + dz * len];
      const mid = [x + dx * len * .46, y - .016, z + dz * len * .46];
      for (const side of sides) {
        const edge = [mid[0] - side * dz * w, mid[1] + .026, mid[2] + side * dx * w];
        const green = greens[Math.floor(rand() * greens.length)];
        tri(base, mid, edge, green); tri(mid, end, edge, green);
      }
    }
    for (let i = 0; i < 69; i++) {
      const z = (rand() - .5) * 1.39, x = (rand() - .5) * .57;
      const y = .966 + .165 * rand() - .34 * Math.abs(x) + Math.sin(z * 10) * .046;
      const center = [x, y, z], size = .037 + .031 * rand(), phase = rand() * 2 * PI;
      const color = petals[palette[Math.floor(rand() * palette.length)]];
      const tilt = (x < 0 ? 1 : -1) * (.39 + rand() * .84);
      tri([x - .011, y - .205, z - .044], [x + .01, y - .205, z - .029], center, greens[2]);
      function point(a, r, h) {
        const v = Math.cos(a) * r;
        return [x + v * Math.cos(tilt) - h * Math.sin(tilt), y + h * Math.cos(tilt) + v * Math.sin(tilt), z + Math.sin(a) * r];
      }
      for (let j = 0; j < 5; j++) {
        const a = phase + j * 2 * PI / 5;
        const l = point(a - .52, size * .81, .013), r = point(a + .52, size * .81, .013);
        tri(center, l, r, color); tri(l, point(a, size, .024), r, color);
        tri(point(0, 0, .012), point(a, size * .37, .007), point(a + 2 * PI / 5, size * .37, .007), pollen);
      }
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    g.add(new T.Mesh(geometry, foliage));
  }
  function planter(s, i) {
    const g = prop('Flower box', 6.4, s, .74, 1.56);
    for (const side of sides) {
      box(g, soil, 0, .165, side * .541, .544, .09, .157);
      box(g, trim, .341 * side, .577, 0, .058, .101, 1.532);
      box(g, trim, 0, .577, .75 * side, .742, .101, .06);
    }
    box(g, clay, 0, .375, 0, .665, .362, 1.463);
    box(g, trim, 0, .247, 0, .682, .055, 1.489);
    box(g, soil, 0, .561, 0, .637, .042, 1.448);
    for (let j = -2; j <= 2; j++) box(g, trim, -.335, .4, j * .283, .013, .187, .232);
    for (let j = 0; j < 12; j++) {
      const obj = place(g, new T.Mesh(bush, shrubs[j % 4]), (j % 2 ? 1 : -1) * .147, .658, -.63 + .246 * (j >> 1));
      obj.scale.set(.193 + rand() * .05, .162 + rand() * .069, .219);
      obj.rotation.set(rand(), rand(), rand());
    }
    flowers(g, [[0, 1, 0, 2], [2, 3, 4], [5, 2, 5], [1, 0, 3], [3, 4, 2]][i]);
  }

  function postbox() {
    const g = prop('Round postbox', -4.4, 7, .59, .62, .58);
    const red = lit(0xeb3c29), wine = lit(0x98202a), lacquer = lit(0xff5a3d);
    cyl(g, concrete, 0, .194, 0, .271, .148, .295, 16);
    cyl(g, iron, 0, .307, 0, .148, .087, .208, 12);
    cyl(g, iron, 0, .467, 0, .099, .27, .127, 12);
    cyl(g, wine, 0, .635, 0, .243, .106, .171, 16);
    cyl(g, red, 0, 1.076, 0, .237, .814, .237, 24);
    for (const y of [.7, 1.406, 1.482]) cyl(g, wine, 0, y, 0, .248, .035, .248, 24);
    cyl(g, lacquer, 0, 1.51, 0, .248, .05, .27, 24);
    cyl(g, red, 0, 1.57, 0, .098, .079, .25, 24);
    cyl(g, lacquer, 0, 1.618, 0, .071, .024, .114, 16);
    box(g, wine, 0, 1.304, .213, .374, .169, .106);
    box(g, ink, 0, 1.313, .27, .296, .071, .019);
    box(g, red, 0, 1.394, .251, .412, .043, .173).rotation.x = .13;
    for (const side of sides) {
      box(g, red, .179 * side, 1.318, .268, .041, .137, .113);
      cyl(g, wine, -.17, .927 + side * .101, .182, .021, .075);
    }
    const face = print(256, 512, (c, w, h) => {
      c.fillStyle = '#c93325'; c.fillRect(0, 0, w, h);
      text(c, '〒', 128, 75, 133, '#fff3dc', 182);
      text(c, 'P O S T', 128, 168, 45, '#fff3dc', 207);
      c.fillStyle = '#f7e8d3'; c.fillRect(22, 222, 212, 232);
      text(c, '郵便物の取集時刻', 128, 252, 23, '#632d36', 200);
      for (let i = 0; i < 3; i++) {
        c.fillStyle = '#c1947b'; c.fillRect(33, 280 + i * 54, 190, 3);
        text(c, ['平日　10:20', '　　　15:45', '休日　11:30'][i], 128, 308 + i * 54, 24, '#4b3a43', 182);
      }
    });
    box(g, wine, 0, .985, .217, .247, .458, .05);
    label(g, face, 0, .985, .244, .226, .438);
    const side = place(g, new T.Group(), 0, 1.07, 0, HALF);
    for (const y of [0, .067]) box(side, lens, 0, y, .233, .141, .021, .009);
    box(side, lens, 0, -.053, .238, .022, .11, .008);
  }
  function cones() {
    const orange = lit(0xff5a33), band = lit(0xffeed4);
    for (const s of [17.47, 18.41, 37.85]) {
      const g = prop('Safety cone', -3.93, s, .41, .41, rand() * .32);
      box(g, ink, 0, .146, 0, .395, .052, .395);
      box(g, orange, 0, .188, 0, .348, .038, .348);
      cyl(g, orange, 0, .482, 0, .027, .559, .159, 12);
      for (const y of [.452, .593]) {
        const r = .161 - .236 * (y - .203);
        cyl(g, band, 0, y, 0, r - .009, .078, r + .009, 12);
      }
      cyl(g, ink, 0, .765, 0, .017, .006);
    }
  }

  function crossing() {
    const name = print(768, 240, (c, w, h) => {
      c.fillStyle = '#344153'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#f3f3e7'; c.fillRect(6, 6, w - 12, h - 12);
      text(c, '嵐川橋西', 384, 91, 149, '#29394c', 704);
      text(c, 'Arashikawabashi-nishi', 384, 195, 51, '#40516a', 702);
    });
    const pedestrian = [false, true].map(walking => print(96, 128, (c, w, h) => {
      c.fillStyle = '#191b2c'; c.fillRect(0, 0, w, h);
      c.strokeStyle = c.fillStyle = walking ? '#68ffe3' : '#ff675b';
      c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 9;
      c.beginPath(); c.arc(walking ? 56 : 48, 20, 10, 0, PI * 2); c.fill();
      const line = (...p) => {
        c.beginPath();
        for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
        c.stroke();
      };
      if (walking) {
        line(18, 64, 26, 44, 50, 39, 64, 58, 80, 65);
        line(17, 111, 35, 90, 43, 69, 62, 86, 72, 112);
        c.lineWidth = 16; line(50, 40, 43, 69);
      } else {
        line(28, 72, 28, 42, 48, 38, 68, 42, 68, 72);
        line(39, 112, 39, 72, 57, 72, 57, 112);
        c.lineWidth = 23; line(48, 44, 48, 69);
      }
    }));
    const on = [0x30ffe0, 0xffc332, 0xff493e].map(flat);
    const off = [0x213d46, 0x433638, 0x442436].map(lit);
    const signals = [], people = [];
    const visor = new T.CylinderGeometry(.166, .182, .22, 14, 1, true, -HALF, PI);
    const hood = new T.MeshLambertMaterial({ color: 0x252536, side: T.DoubleSide });
    // Both masts stand just outside the mouth of the side street, not in
    // the crossing. Local +X always points into the carriageway.
    for (const side of sides) {
      const g = prop('Crossing mast', -3.75 * side, 42 + 3.32 * side, .354, .354, side === 1 ? 0 : PI);
      cyl(g, iron, 0, 2.76, 0, .082, 5.28, .112, 12);
      cyl(g, enamel, 0, .45, 0, .127, .66, .175, 12);
      for (const y of [.81, 1.61, 3.85, 4.49, 5.18]) cyl(g, zinc, 0, y, 0, .119, .066);
      box(g, amber, 0, 1.32, .127, .19, .325, .108);
      cyl(g, ink, 0, 1.324, .19, .064, .038).rotation.x = HALF;
      cyl(g, on[2], 0, 1.324, .212, .04, .018).rotation.x = HALF;
      bar(g, enamel, [0, 4.49, 0], [2.94, 4.49, 0], .112);
      bar(g, enamel, [0, 5.18, 0], [2.17, 4.49, 0], .051);
      box(g, iron, .854, 3.844, 0, 1.54, .526, .164);
      label(g, name, .854, 3.844, .085, 1.498, .479);
      for (const x of [.29, 1.401]) {
        box(g, zinc, x, 3.849, -.094, .046, .457, .04);
        box(g, iron, x, 4.238, 0, .05, .33, .051);
      }
      box(g, enamel, 2.283, 4.49, .126, 1.521, .55, .228);
      box(g, iron, 2.283, 4.49, .241, 1.476, .498, .035);
      for (const x of [1.812, 2.283, 2.754]) {
        box(g, iron, x, 4.49, .008, .41, .391, .045);
        box(g, enamel, x, 4.49, -.022, .355, .333, .041);
      }
      for (let i = 0; i < 3; i++) {
        const x = 1.812 + i * .471;
        cyl(g, ink, x, 4.49, .27, .196, .062, .196, 20).rotation.x = HALF;
        const light = cyl(g, off[i], x, 4.49, .307, .151, .021, .151, 20);
        light.rotation.x = HALF;
        light.userData.dynamic = true;
        place(g, new T.Mesh(visor, hood), x, 4.49, .398).rotation.x = -HALF;
        const glow = halo(g, x, 4.49, .359, .97, .97, on[i].color, .53);
        glow.userData.dynamic = true;
        signals.push({ light, glow, i });
      }
      const ped = place(g, new T.Group(), .159, 2.655, .095, HALF - .53);
      box(ped, ink, 0, 0, 0, .352, .701, .202);
      for (let i = 0; i < 2; i++) {
        const y = i ? -.16 : .16;
        box(ped, iron, 0, y + .153, .163, .337, .028, .15);
        const person = label(ped, pedestrian[i], 0, y, .103, .247, .298);
        person.userData.dynamic = true;
        people.push({ person, i });
      }
    }
    // Two all-red intervals; the walking figure flashes before clearance.
    function update(t) {
      const phase = t % 34;
      const active = phase < 16 ? 0 : phase < 19 ? 1 : 2;
      const walkPhase = phase >= 20 && phase < 32;
      for (const { light, glow, i } of signals) {
        light.material = i === active ? on[i] : off[i];
        glow.visible = i === active;
      }
      for (const { person, i } of people) {
        person.visible = i ? walkPhase && (phase < 29 || phase * 2 % 1 < .55) : !walkPhase;
      }
    }
    update(0);
    ctx.tick(update);
  }

  function tower() {
    const g = prop('Lattice pylon', 5.6, 63);
    // Independent footings leave the view open beneath the lowest truss.
    const levels = [[.54, 1.21, .9], [3.5, .99, .79], [6.55, .796, .652],
      [9.39, .647, .54], [12.07, .555, .478], [14.71, .48, .406],
      [16.48, .453, .392], [18.22, .424, .38], [20.03, .398, .35],
      [21.73, .37, .32], [23.23, .315, .29], [25.24, .084, .085]];
    for (const dx of sides) for (const dz of sides) {
      const x = dx * 1.21, z = dz * .9;
      box(g, concrete, x, .356, z, .463, .472, .463);
      box(g, iron, x, .608, z, .362, .056, .362);
      ctx.block(5.6 + x - .232, z - 63.232, 5.6 + x + .232, z - 62.768);
      for (let j = 1; j < levels.length; j++) {
        const [lo, a, b] = levels[j - 1], [hi, c, d] = levels[j];
        const corner = [a * dx, lo, b * dz];
        bar(g, iron, corner, [c * dx, hi, d * dz], j < 5 ? .097 : .072);
        // No waist-height struts across the walkable gap between the feet.
        if (j === 1) {
          const knee = [1.064 * dx, 2.46, .829 * dz];
          bar(g, iron, knee, [0, hi, d * dz], .061);
          bar(g, iron, knee, [c * dx, hi, 0], .061);
          continue;
        }
        bar(g, enamel, corner, [-c * dx, hi, d * dz], .04);
        bar(g, enamel, corner, [c * dx, hi, -d * dz], .04);
        bar(g, iron, corner, dx === dz ? [-a * dx, lo, b * dz] : [a * dx, lo, -b * dz], .052);
        if (j <= 5) {
          const mid = [(a + c) / 2 * dx, (lo + hi) / 2, (b + d) / 2 * dz];
          bar(g, enamel, mid, dx === dz ? [-mid[0], mid[1], mid[2]] : [mid[0], mid[1], -mid[2]], .035);
        }
      }
    }
    for (const [tier, reach] of [[5, 3.68], [7, 3.17], [9, 2.71]]) {
      const [y, w, d] = levels[tier];
      for (const side of sides) {
        const x = reach * side;
        for (const face of sides) {
          const a = [side * w, y, d * face], b = [x, y, .143 * face];
          bar(g, iron, a, b, .08);
          bar(g, iron, [side * w, y + 1.25, d * face], b, .066);
          let last = a;
          for (let i = 1; i <= 4; i++) {
            const u = i * .25;
            const next = [side * (w + u * (reach - w)), y + (i % 2) * (1 - u) * 1.25, face * (d + u * (.143 - d))];
            bar(g, enamel, last, next, .038);
            last = next;
          }
        }
        box(g, iron, x, y, 0, .135, .101, .376);
        cyl(g, iron, x, y - .459, 0, .032, .91, .032, 6);
        for (let j = 1; j <= 7; j++) cyl(g, porcelain, x, y - .109 * j, 0, .072, .067, .107, 8);
        box(g, iron, x, y - .91, 0, .102, .107, .402);
        conductors(x, y - .91, .019);
      }
    }
    conductors(0, levels[levels.length - 1][0], .016);
    function conductors(x, y, radius) {
      // The far span climbs beyond the bridge; keep it above the catenary.
      span(g, [x, y, 0], [x + 21, y + 5.4, -112], 2.65, radius, 30);
      span(g, [x, y, 0], [x - 21, y, 112], 3.18, radius, 30);
    }
  }

  distribution();
  postbox();
  cones();
  crossing();
  railing();
  lamps.forEach(riverLight);
  [14, 33, 58, 79].forEach(bench);
  [7, 22, 39, 61, 85].forEach(planter);
  tower();
  ctx.scene.add(root);
}
