import * as THREE from 'three';

// A disused nursery. All dimensions in metres.
export default async function greenhouse({ renderer, scene, camera }) {
  let seed = 814;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const R = (a, b) => a + (b - a) * rand(),
    pick = (a) => a[Math.floor(rand() * a.length)];
  const V = (...a) => new THREE.Vector3(...a),
    C = (c) => new THREE.Color(c);
  const { sin, cos, PI } = Math;
  camera.position.set(0.13, 1.34, 4.27);
  camera.lookAt(-0.21, 1.48, -4);
  camera.fov = 55;
  camera.updateProjectionMatrix();
  scene.background = C(0xe4f1fc).multiplyScalar(2.4);
  scene.fog = new THREE.FogExp2(0xf7eccb, 0.065);
  renderer.toneMappingExposure = 0.91;
  const sun = new THREE.DirectionalLight(0xffe9c3, 6.75);
  sun.position.set(6, 9, -4);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { top: 5, bottom: -5, left: -5, right: 5, near: 1, far: 25 });
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.normalBias = 0.002;
  sun.shadow.bias = -0.00015;
  sun.shadow.radius = 2;
  scene.add(sun, new THREE.HemisphereLight(0xd4e7ff, 0xffeacf, 1.43));
  const bounce = new THREE.PointLight(0xffdfbc, 1.25, 4);
  bounce.position.set(0, 0.84, 2.1);
  scene.add(bounce);

  function painted(kind) {
    const make = (n) => {
      const c = document.createElement('canvas');
      c.width = c.height = n;
      return c.getContext('2d');
    };
    const g = make(512);
    g.fillStyle = '#eee';
    g.fillRect(0, 0, 512, 512);
    for (let n = 4; n <= 512; n *= 2) {
      const t = make(n),
        img = t.createImageData(n, n);
      for (let i = 0; i < img.data.length; i += 4) {
        img.data[i] = img.data[i + 1] = img.data[i + 2] = rand() * 255;
        img.data[i + 3] = 255;
      }
      t.putImageData(img, 0, 0);
      g.globalAlpha = kind === 'glass' ? 0.1 : 0.22;
      g.drawImage(t.canvas, 0, 0, n, kind === 'wood' ? n / 12 : n, 0, 0, 512, 512);
    }
    g.globalAlpha = 1;
    if (kind === 'glass') {
      g.globalCompositeOperation = 'multiply';
      for (let i = 0; i < 1300; i++) {
        const x = R(0, 512),
          y = R(0, 512);
        g.fillStyle = 'rgba(88,80,61,.19)';
        g.fillRect(x, y, R(0.3, 3), R(3, 180));
      }
      for (const x of [0, 512]) {
        let grad = g.createLinearGradient(x, 0, x ? 450 : 62, 0);
        grad.addColorStop(0, '#614b23');
        grad.addColorStop(1, '#fff');
        g.fillStyle = grad;
        g.fillRect(x ? 450 : 0, 0, 62, 512);
      }
    }
    if (kind === 'clay') {
      for (let i = 0; i < 12000; i++) {
        const x = R(0, 512),
          y = rand() < 0.76 ? R(105, 119) + 23 * sin(0.019 * x) + R(-0.3, 0.3) ** 2 * 2400 : R(0, 512);
        g.fillStyle = rand() < 0.7 ? 'rgba(255,244,211,.44)' : 'rgba(72,37,22,.24)';
        g.fillRect(x, y, R(0.2, 4), R(0.8, 7));
      }
    }
    if (kind === 'leaf') {
      const l = g.createLinearGradient(0, 0, 0, 512);
      l.addColorStop(0, '#74933944');
      l.addColorStop(1, '#08170099');
      g.fillStyle = l;
      g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 18; i++)
        for (const s of [-1, 1]) {
          const y = i * 34;
          g.beginPath();
          g.moveTo(256, y);
          g.quadraticCurveTo(256 + s * 204, y - 49, 256 + s * 261, y - 126);
          g.strokeStyle = '#e7e7874a';
          g.lineWidth = 2;
          g.stroke();
        }
      g.fillStyle = '#d2d88aaa';
      g.fillRect(252, 0, 8, 512);
    }
    if (kind === 'ao') {
      let l = g.createRadialGradient(256, 256, 2, 256, 256, 256);
      l.addColorStop(0, '#000e');
      l.addColorStop(0.52, '#000a');
      l.addColorStop(1, '#0000');
      g.clearRect(0, 0, 512, 512);
      g.fillStyle = l;
      g.fillRect(0, 0, 512, 512);
    }
    const tx = new THREE.CanvasTexture(g.canvas);
    tx.anisotropy = 4;
    return tx;
  }
  function surface(kind, amount = 0.003) {
    const map = painted(kind);
    return new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: amount, roughness: 0.88 });
  }
  const clay = surface('clay', 0.005),
    wood = surface('wood', 0.009),
    stone = surface('stone', 0.009),
    iron = surface('metal');
  const blade = surface('leaf', 0.001);
  blade.side = THREE.DoubleSide;
  blade.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float backlit = pow(max(dot(normalize(vViewPosition),-directionalLights[0].direction),0.),3.);
      outgoingLight += diffuseColor.rgb * vec3(1.6,1.,.35) * (.09+backlit*1.52);
      #include <opaque_fragment>`,
    );
  };
  const glass = new THREE.MeshBasicMaterial({
    map: painted('glass'),
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.57,
    depthWrite: false,
  });
  const ao = new THREE.MeshBasicMaterial({ map: painted('ao'), transparent: true, depthWrite: false });
  const cube = new THREE.BoxGeometry(),
    pole = new THREE.CylinderGeometry(1, 1, 1, 9),
    plane = new THREE.PlaneGeometry();
  const ball = new THREE.SphereGeometry(1, 8, 6);
  const groups = new Map(),
    dummy = new THREE.Object3D();
  function set(geo, mat, c, x, y, z, w, h, d, rot = 0, rx = 0) {
    const key = geo.id + ':' + mat.id;
    if (!groups.has(key)) groups.set(key, { geo, mat, items: [] });
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, d);
    if (typeof rot === 'number') dummy.rotation.set(rx, rot, 0, 'YXZ');
    else dummy.quaternion.copy(rot);
    dummy.updateMatrix();
    groups.get(key).items.push([dummy.matrix.clone(), C(c)]);
  }
  const box = (...args) => set(cube, ...args);
  function bar(a, b, r, color = 0x5d5540, mat = iron, square = false) {
    const mid = a.clone().lerp(b, 0.5),
      v = b.clone().sub(a);
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), v.clone().normalize());
    set(square ? cube : pole, mat, color, ...mid.toArray(), r, v.length(), r, q);
  }
  const shade = (x, y, z, w, d = w) => set(plane, ao, 0xffffff, x, y + 0.002, z, w, d, 1, 0, -PI / 2);

  // Whitewashed frame and dusty panes, with a blurred garden beyond.
  const enamel = 0x9d987f,
    dark = 0x443425;
  for (let i = 0; i < 420; i++) {
    const s = pick([-1, 1]),
      h = R(0.23, 0.94);
    set(
      ball,
      stone,
      pick([0x475323, 0x90973c, 0x313a22, 0x93a45e]),
      s * R(3.5, 6),
      R(-0.3, 1.46),
      R(-6, 6),
      h,
      h,
      h,
    );
  }
  for (const s of [-1, 1]) {
    for (let z = -5; z <= 5; z += 0.8) {
      const a = V(s * 1.92, 2.38, z),
        b = V(0, 3.55, z);
      bar(V(s * 1.92, 0, z), a, 0.062, enamel, iron, true);
      bar(a, b, 0.072, enamel, iron, true);
      bar(V(s * 1.88, 1.96, z), V(s * 1.31, 2.7, z), 0.014);
      set(plane, glass, 0xb3b6a5, s * 1.92, 1.19, z + 0.4, 0.8, 2.38, 1, PI / 2);
      set(plane, glass, 0x739ab0, s * 0.96, 2.965, z + 0.4, 0.8, 2.25, 1, (s * PI) / 2, -1.024);
      set(ball, iron, dark, s * 1.87, 1.96, z, 0.024, 0.024, 0.024);
    }
    for (const y of [0.39, 1.35, 2.39]) box(iron, enamel, s * 1.92, y, 0, 0.088, 0.08, 10.6);
    box(iron, enamel, s * 0.96, 2.95, 0, 0.045, 0.045, 10.6);
    box(stone, 0x695344, s * 1.92, 0.2, 0, 0.2, 0.4, 10.6);
    for (let z = -5; z < 5; z += 2.4) bar(V(s * 1.9, 2.35, z), V(0, 2.35, z), 0.025);
    for (let i = 0; i < 4; i++) {
      const x = s * (0.5 + 0.47 * i),
        h = 3.55 - 0.61 * x * s;
      box(iron, enamel, x, h / 2, -5, 0.066, h, 0.08);
      set(plane, glass, 0xe5e8ce, x - s * 0.235, h / 2, -5.015, 0.47, h, 1);
    }
    for (const y of [0.3, 1, 2.22]) box(iron, enamel, s * 1.19, y, -5, 1.4, 0.08, 0.08);
  }
  box(iron, enamel, 0, 3.55, 0, 0.12, 0.15, 10.6);
  box(wood, dark, 0, 0.4, -5, 1, 0.8, 0.1);
  box(iron, enamel, 0, 2.22, -5, 1, 0.11, 0.08);
  box(iron, enamel, 0, 1.5, -5, 0.04, 1.4, 0.08);
  set(plane, glass, 0xeae3d5, 0, 1.77, -5.015, 0.53, 3.54, 1);
  box(stone, 0x423829, 0, -0.045, 0, 4, 0.07, 11);
  for (let j = 0; j < 37; j++)
    for (let i = -5; i <= 5; i++)
      box(
        stone,
        C(pick([0x826550, 0x897763, 0x745a42])).multiplyScalar(R(0.65, 1.3)),
        i * 0.37 + (j % 2) * 0.18,
        -0.03 + R(-0.006, 0),
        -5 + j * 0.29,
        0.362,
        0.06,
        0.281,
        R(-0.017, 0.017),
      );
  for (let i = 0; i < 2000; i++) {
    const r = R(0.003, 0.018);
    set(
      ball,
      stone,
      pick([0x44331b, 0x977644, 0x877051]),
      R(-1.6, 1.6),
      0.001,
      R(-4, 4),
      r,
      r * 0.28,
      r * 0.66,
    );
  }
  const profile = [
    [0.01, 0],
    [0.64, 0],
    [0.69, 0.035],
    [0.86, 1.13],
    [0.97, 1.15],
    [1, 1.19],
    [1, 1.41],
    [0.97, 1.44],
    [0.87, 1.44],
    [0.84, 1.4],
    [0.81, 1.15],
    [0.59, 0.15],
    [0, 0.15],
  ];
  const potGeo = new THREE.LatheGeometry(
    profile.map((p) => new THREE.Vector2(...p)),
    48,
  );
  const petalGeo = new THREE.SphereGeometry(1, 5, 3);
  const leaves = [];
  for (let k = 0; k < 8; k++) {
    const g = new THREE.PlaneGeometry(1, 1, 6, 12),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let t = 0.5 - p.getY(i),
        u = p.getX(i);
      const w = Math.pow(Math.max(0.0005, sin(t * PI)), k % 2 ? 0.69 : 0.48);
      p.setXYZ(
        i,
        u * w * (1 + 0.085 * sin(39 * t)),
        sin(t * PI) * (0.12 + 0.037 * k) -
          t * t * (k % 3) * 0.13 +
          w * (u * u * 0.46 + 0.19 * sin(11 * t) * u),
        t,
      );
    }
    g.computeVertexNormals();
    leaves.push(g);
  }
  const foot = new THREE.TorusGeometry(0.972, 0.013, 6, 40);
  function plant(x, y, z, r, type) {
    set(foot, clay, 0xc2835a, x, y + r * 1.427, z, r, r, r, 0, PI / 2);
    shade(x, y, z, 4.25 * r);
    set(
      potGeo,
      clay,
      C(pick([0x995132, 0xb36845, 0xa25432, 0xb07856])).multiplyScalar(R(0.7, 1.4)),
      x,
      y,
      z,
      r,
      r,
      r,
      R(0, 6),
    );
    y += r * 1.29;
    set(pole, stone, 0x241709, x, y, z, 0.82 * r, 0.06 * r, 0.82 * r);
    if (type < 0) return;
    shade(x, y, z, 2.1 * r);
    const n = [9, 26, 10, 7][type];
    for (let i = 0; i < n; i++) {
      const a = 2.4 * i + R(-0.2, 0.2),
        h = R(0.5, 1) * r * [4.6, 1.7, 3.5, 2.1][type],
        l = r * R(0.25, 1.6);
      const start = V(x, y, z),
        end = V(x + sin(a) * l, y + h, z + cos(a) * l);
      const count = [7, 1, 5, 4][type];
      if (type !== 1) bar(start, end, 0.004, 0x566024);
      for (let j = 0; j < count; j++) {
        const q = j / count;
        const base = type === 1 ? start : start.clone().lerp(end, 0.17 + 0.94 * q);
        const len = r * R(0.8, 1.3) * [1.4, 2.9, 0.94, 1.25][type] * (1 - 0.45 * q);
        const col = C(pick([0x527136, 0x2d5535, 0x8eab46, 0x3c7440, 0x94b54b])).multiplyScalar(
          0.42 + q * 0.77 + rand() * 0.32,
        );
        set(
          pick(leaves),
          blade,
          col,
          ...base.toArray(),
          len * [0.42, 0.155, 0.67, 0.95][type],
          len,
          len,
          a + j * 2.39,
          type === 1 ? R(-1.44, 0.14) : R(-0.5, 0.51) - q * 0.48,
        );
      }
      if (type === 3) {
        for (let j = 0; j < 15; j++) {
          const d = r * 0.32,
            c = pick([0xe24327, 0xba3123, 0xe3542a]);
          const cx = end.x + R(-d, d),
            cy = end.y + R(-0.4, 0.5) * d,
            cz = end.z + R(-d, d);
          for (let petal = 0; petal < 5; petal++) {
            const angle = petal * 1.257 + cx,
              size = d * (0.26 + 0.2 * sin(petal * 2 + cy));
            set(
              petalGeo,
              blade,
              c,
              cx + sin(angle) * size * 0.63,
              cy,
              cz + cos(angle) * size * 0.63,
              size * 0.7,
              size * 0.19,
              size,
              angle,
              -0.55 + 0.47 * sin(cx * cz * petal),
            );
          }
          set(ball, clay, 0xffb524, cx, cy + 0.11 * d, cz, d * 0.13, d * 0.19, d * 0.13);
        }
      }
    }
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++)
      box(wood, pick([0x886546, 0x795940, 0x917455]), s * (0.78 + i * 0.185), 0.78, 0, 0.174, 0.05, 10);
    for (const x of [0.8, 1.69]) {
      box(wood, 0x59432f, s * x, 0.69, 0, 0.08, 0.14, 10);
      shade(s * x, 0, 0, 1.45, 17);
      for (let z = -4.6; z < 5; z += 1.38) {
        box(wood, 0x654e37, s * x, 0.36, z, 0.09, 0.72, 0.09);
        shade(s * x, 0, z, 0.51);
        set(ball, iron, dark, s * (x - 0.042), 0.68, z, 0.009, 0.014, 0.014);
      }
    }
    for (let row = 0; row < 2; row++)
      for (let z = -4.62; z < 4.4; z += R(0.44, 0.67)) {
        const r = R(0.13, 0.221);
        plant(
          s * (0.966 + 0.54 * row + R(-0.045, 0.045)),
          0.805,
          z,
          r,
          row ? pick([0, 2, 0, 1]) : pick([-1, 0, 1, 2, 2, 3, 3]),
        );
      }
    for (let z = -4.7; z < 4; z += R(0.51, 1.68))
      plant(s * R(0.81, 1.48), 0.002, z, R(0.12, 0.22), pick([-1, -1, 1, 2]));
  }
  // Ivy hanging from old wire baskets.
  for (const [x, y, z] of [
    [-1.08, 1.93, 2.61],
    [1.3, 1.89, 1.07],
    [-1.42, 1.83, -1.82],
    [1.24, 2.03, -3.39],
  ]) {
    const r = 0.173;
    plant(x, y, z, r, -1);
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094;
      bar(V(x + r * sin(a), y + r * 1.26, z + r * cos(a)), V(x, 2.95, z), 0.004, 0x362e1e);
    }
    for (let i = 0; i < 21; i++) {
      const a = i * 2.4,
        length = R(0.15, 0.83);
      let tip = V(x, y + r * 1.33, z);
      for (let j = 0; j < length * 18; j++) {
        const w = Math.min(j * 0.062, 0.23) + 0.026 * sin(j + i);
        const node = V(
          x + w * sin(a),
          y + 0.21 + sin(Math.min(PI, j * 0.51)) * 0.082 - Math.max(j - 4, 0) * 0.057,
          z + w * cos(a),
        );
        bar(tip, node, 0.002, 0x554725);
        const size = R(0.058, 0.136);
        set(
          pick(leaves),
          blade,
          pick([0x507f36, 0x879a2f, 0x4a793b, 0x668746]),
          ...node.toArray(),
          size * 0.79,
          size,
          size,
          a + R(-1, 1),
          R(-0.62, 0.65) + j * 0.086,
        );
        tip = node;
      }
    }
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 10; j++) {
      const z = R(-4, 3.8);
      for (let k = 0; k < 8; k++) {
        const p = V(s * R(0.87, 1.12), 0.806, z + R(-0.17, 0.17));
        const size = R(0.036, 0.103);
        set(
          pick(leaves),
          blade,
          pick([0x7d5222, 0xce912e, 0x504421]),
          ...p.toArray(),
          size * 0.59,
          size * 0.34,
          size,
          R(0, 6.28),
          -0.05,
        );
      }
    }
    // Long irrigation pipes and collars under the worktops.
    for (const y of [0.48, 0.56]) {
      bar(V(s * 0.93, y, -5), V(s * 0.93, y, 5), 0.024, 0x6a4830);
      for (let z = -4.6; z < 5; z += 1.38) bar(V(s * 0.93, y, z), V(s * 0.93, y, z + 0.08), 0.031, 0x34261b);
    }
    for (let z = -5; z < 5; z += 0.8) {
      bar(V(0, 3.51, z), V(0, 3.3, z), 0.012);
      bar(V(s * 1.91, 2.34, z), V(s * 1.83, 2.34, z), 0.012);
      for (let j = 0; j < 5; j++) {
        const t = 0.1 + 0.19 * j;
        set(ball, iron, dark, s * 1.92 * t, 3.505 - 1.17 * t, z, 0.012, 0.014, 0.012);
      }
    }
  }
  // Metal latch and panels on the far timber door.
  for (let i = 0; i < 8; i++)
    box(wood, C(0x503d2c).multiplyScalar(R(0.65, 1.24)), -0.42 + 0.12 * i, 0.4, -4.943, 0.112, 0.72, 0.034);
  box(iron, dark, 0.415, 1.1, -4.94, 0.062, 0.17, 0.09);
  bar(V(0.415, 1.12, -4.84), V(0.28, 1.12, -4.84), 0.018, 0x96673f);
  for (const s of [-1, 1]) {
    for (let z = -4.6; z < 5; z += 1.38) {
      for (let j = 0; j < 6; j++)
        set(ball, iron, dark, s * (0.78 + j * 0.185), 0.805, z, 0.008, 0.003, 0.008);
    }
    for (let i = 0; i < 240; i++) {
      const dz = R(-4, 4),
        x = s * R(0.719, 0.935);
      box(wood, pick([0x53361f, 0x876349, 0x966b44]), x, 0.8051, dz, R(0.001, 0.004), 0.0004, R(0.06, 0.43));
    }
  }
  // Dry particles suspended in the aisle.
  const particles = [];
  for (let i = 0; i < 620; i++) particles.push(R(-1.85, 1.85), R(0.25, 3.3), R(-4, 4));
  const dust = new THREE.BufferGeometry();
  dust.setAttribute('position', new THREE.Float32BufferAttribute(particles, 3));
  scene.add(
    new THREE.Points(
      dust,
      new THREE.PointsMaterial({
        color: 0xffe3af,
        size: 0.004,
        opacity: 0.46,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    ),
  );
  for (const { geo, mat, items } of groups.values()) {
    const mesh = new THREE.InstancedMesh(geo, mat, items.length);
    items.forEach(([m, c], i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c);
    });
    mesh.castShadow = mesh.receiveShadow = mat !== glass && mat !== ao;
    scene.add(mesh);
  }

  // The view is fixed, so the two depth buffers for the haze can be baked once.
  const lightCamera = new THREE.OrthographicCamera(-6, 6, 6, -6, 0.1, 25);
  lightCamera.position.copy(sun.position);
  lightCamera.lookAt(0, 0, 0);
  function depth(cam, w, h) {
    const target = new THREE.WebGLRenderTarget(w, h, { depthTexture: new THREE.DepthTexture(w, h) });
    renderer.setRenderTarget(target);
    renderer.render(scene, cam);
    renderer.setRenderTarget(null);
    return target.depthTexture;
  }
  scene.traverse((o) => {
    if (o.material?.transparent) o.visible = false;
  });
  const shadows = renderer.shadowMap.enabled;
  renderer.shadowMap.enabled = false;
  scene.overrideMaterial = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  const dim = renderer.getDrawingBufferSize(new THREE.Vector2());
  const map = depth(lightCamera, 1024, 1024);
  const front = depth(camera, dim.x, dim.y);
  scene.overrideMaterial = null;
  renderer.shadowMap.enabled = shadows;
  scene.traverse((o) => {
    if (o.material?.transparent) o.visible = true;
  });
  const projection = lightCamera.projectionMatrix.clone().multiply(lightCamera.matrixWorldInverse);
  const volume = new THREE.Mesh(
    plane,
    new THREE.ShaderMaterial({
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        blocks: { value: map },
        front: { value: front },
        proj: { value: projection },
        undo: { value: camera.matrixWorld.clone().multiply(camera.projectionMatrixInverse) },
      },
      vertexShader: `
      varying vec2 vUV;
      void main(){vUV=uv;gl_Position=vec4(position.xy*2.,0.,1.);}
    `,
      fragmentShader: `
      uniform sampler2D blocks, front;
      uniform mat4 proj, undo;
      varying vec2 vUV;
      void main(){
        float z=texture2D(front,vUV).x;
        vec4 end=undo*vec4(vUV*2.-1.,z*2.-1.,1.);
        vec3 ray=end.xyz/end.w-cameraPosition;
        float len=min(10.,length(ray));
        float rnd=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
        vec3 stepRay=normalize(ray)*len/48.;
        vec3 pos=cameraPosition+stepRay*rnd;
        float glow=0.;
        for(int i=0;i<48;i++){
          vec3 q=(proj*vec4(pos,1.)).xyz*.5+.5;
          float lit=step(q.z,texture2D(blocks,q.xy).x);
          glow+=lit*exp(-abs(pos.y-1.6)*.65);
          pos+=stepRay;
        }
        gl_FragColor=vec4(vec3(1.,.82,.48)*(rnd*.018+glow*len*.00065),1.);
      }
    `,
    }),
  );
  volume.frustumCulled = false;
  volume.renderOrder = 99;
  scene.add(volume);
}
