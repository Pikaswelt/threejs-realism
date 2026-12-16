import * as T from 'three';

const noise = `
float hash(vec2 p) {
  vec3 p3=fract(p.xyx*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise2(vec2 p) {
  vec2 i=floor(p),u=fract(p);
  u=u*u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
             mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
}
float fbm(vec2 p) {
  float n=0.,a=.5;
  for(int i=0;i<6;i++) {
    n+=a*noise2(p);
    p=mat2(1.63,1.19,-1.19,1.63)*p+13.;
    a*=.5;
  }
  return n;
}`;

export default function alley({ scene, renderer, camera, width, height, name }) {
  const day = name === 'morning';
  let seed = 907;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const v = (x, y, z) => new T.Vector3(x, y, z);
  const color = (c, k = 1) => new T.Color(c).multiplyScalar(k);
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  camera.fov = 56;
  camera.position.set(-0.37, 1.47, 6.1);
  camera.lookAt(0.15, 1.87, -7);
  camera.updateProjectionMatrix();
  scene.fog = new T.FogExp2(day ? 0xffdab1 : 0xb497a9, day ? 0.027 : 0.021);
  renderer.toneMappingExposure = day ? 1.01 : 0.94;
  scene.add(new T.HemisphereLight(day ? 0xd9eaff : 0x9abbff, 0xa68375, day ? 1.32 : 0.67));
  const sun = new T.DirectionalLight(day ? 0xffd49a : 0xffa07c, day ? 4.7 : 1.05);
  sun.position.set(day ? 9 : -12, day ? 7 : 5, -22);
  sun.target.position.set(0, 0, -6);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 0.1, far: 60 });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0002;
  sun.shadow.normalBias = 0.018;
  sun.castShadow = true;
  scene.add(sun, sun.target);

  const vertexShader = `
    varying vec3 pos;
    void main() {
      pos=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
    }`;
  const sky = new T.Mesh(
    new T.SphereGeometry(160, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader,
      uniforms: { morning: { value: day } },
      fragmentShader: `
      varying vec3 pos;
      uniform bool morning;
      ${noise}
      void main(){
        vec3 d=normalize(pos-cameraPosition);
        float h=clamp(d.y,0.,1.);
        vec3 low=morning?vec3(3.,1.68,.74):vec3(2.,.61,.3);
        vec3 high=morning?vec3(.29,.64,1.3):vec3(.048,.104,.32);
        vec3 sky=mix(low,high,smoothstep(.03,.46,h));
        vec2 uv=d.xz/(h+.13)*1.45;
        float n=fbm(uv+fbm(uv*1.6));
        vec3 cloud=mix(low*1.55,high*.82,smoothstep(.36,.72,n+.22*h));
        sky=mix(sky,cloud,smoothstep(.39,.55,n));
        float glare=length(d-normalize(vec3(.12,.17,-1.)));
        sky+=low*(morning?3.:.56)*exp(-9.*glare);
        gl_FragColor=vec4(sky,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
  );
  scene.add(sky);

  // Batch repeated architectural parts. Surface variation stays in world space.
  const surfaces = new T.MeshStandardMaterial({ roughness: 0.82, side: T.DoubleSide });
  surfaces.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 worldPos;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
      worldPos = (modelMatrix * instanceMatrix * vec4(transformed,1.)).xyz;`,
      );
    shader.fragmentShader =
      noise +
      '\nvarying vec3 worldPos;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      vec2 uv = vec2(worldPos.x+worldPos.z,worldPos.y);
      float streak = noise2(uv*vec2(18.,1.3));
      float age = noise2(uv*5.)+.6*noise2(uv*32.);
      diffuseColor.rgb*= (.61+.28*age+.24*streak)*(.47+.53*smoothstep(-.1,.68,worldPos.y));
      diffuseColor.rgb*=.87+.2*hash(floor(uv*165.));`,
      );
  };
  const emissive = new T.MeshBasicMaterial({ toneMapped: true });
  // Subtle variations behind the panes of the wooden window frames.
  const glass = new T.MeshBasicMaterial();
  glass.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 pane;\n' +
      shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\npane=position;');
    shader.fragmentShader =
      'varying vec3 pane;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      float shade = .61 + .48*pane.y + .17*cos(pane.z*13.);
      diffuseColor.rgb *= shade + .04*sin(pane.z*92.);`,
      );
  };
  const boxGeo = new T.BoxGeometry();
  const rodGeo = new T.CylinderGeometry(1, 1, 1, 9);
  const leafGeo = new T.OctahedronGeometry(1);
  const potGeo = new T.CylinderGeometry(1, 0.7, 1, 14);
  const batches = new Map();
  const temp = new T.Object3D();
  const up = v(0, 1, 0);
  function put(geo, mat, c, x, y, z, w, h, d, r) {
    temp.position.set(x, y, z);
    temp.scale.set(w, h, d);
    if (r?.isQuaternion) temp.quaternion.copy(r);
    else temp.rotation.set(...(r || [0, 0, 0]));
    temp.updateMatrix();
    if (!batches.has(geo)) batches.set(geo, new Map());
    const batch = batches.get(geo);
    if (!batch.has(mat)) batch.set(mat, []);
    batch.get(mat).push([temp.matrix.clone(), new T.Color(c)]);
  }
  function box(c, x, y, z, w, h, d, r, mat = surfaces) {
    put(boxGeo, mat, c, x, y, z, w, h, d, r);
  }
  function beam(a, b, r, c) {
    const mid = a.clone().lerp(b, 0.5),
      diff = b.clone().sub(a);
    put(
      rodGeo,
      surfaces,
      c,
      mid.x,
      mid.y,
      mid.z,
      r,
      diff.length(),
      r,
      new T.Quaternion().setFromUnitVectors(up, diff.normalize()),
    );
  }
  function light(x, y, z, p, dist) {
    const l = new T.PointLight(0xffa459, p * (day ? 0.3 : 1), dist);
    l.position.set(x, y, z);
    scene.add(l);
  }
  // Radial falloff is attached to each luminous fitting.
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [t, a] of [
    [0, 1],
    [0.09, 0.52],
    [0.24, 0.19],
    [0.62, 0.038],
    [1, 0],
  ])
    g.addColorStop(t, 'rgba(255,255,255,' + a + ')');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const glowMap = new T.CanvasTexture(canvas);
  function glow(x, y, z, size) {
    const s = new T.Sprite(
      new T.SpriteMaterial({
        map: glowMap,
        color: 0xff9740,
        opacity: day ? 0.26 : 0.64,
        blending: T.AdditiveBlending,
        depthWrite: false,
        transparent: true,
      }),
    );
    s.position.set(x, y, z);
    s.scale.setScalar(size);
    scene.add(s);
  }

  const timber = 0x392824,
    roof = 0x313039,
    metal = 0x434047;
  function plant(x, z, r) {
    const h = r * 1.63,
      c = pick([0x954733, 0x684636, 0xbe7346, 0x958873]);
    put(potGeo, surfaces, c, x, h * 0.5, z, r, h, r);
    put(rodGeo, surfaces, c, x, h * 0.96, z, r * 1.1, r * 0.28, r * 1.1);
    put(rodGeo, surfaces, 0x261c19, x, h * 1.05, z, r, 0.02, r);
    for (let i = 0; i < 25; i++) {
      const a = i * 2.4,
        tilt = 0.25 + rand(),
        len = r * (0.65 + rand() * 0.84);
      const dir = v(Math.sin(a) * Math.sin(tilt), Math.cos(tilt), Math.cos(a) * Math.sin(tilt));
      put(
        leafGeo,
        surfaces,
        pick([0x405923, 0x617731, 0x20462b, 0x77983a]),
        x + dir.x * len,
        h + dir.y * len,
        z + dir.z * len,
        r * 0.31,
        len,
        r * 0.1,
        new T.Quaternion().setFromUnitVectors(up, dir),
      );
    }
  }
  function tree(x, z, h, size) {
    const top = v(x, h, z);
    beam(v(x, 0, z), top, 0.12, timber);
    for (let b = 0; b < 26; b++) {
      const a = b * 2.4,
        r = rand() * size;
      const end = top.clone().add(v(r * Math.sin(a), (0.48 - r / size) * size + rand(), r * Math.cos(a)));
      beam(v(x, h - 2.1, z), end, 0.041, timber);
      for (let j = 0; j < 90; j++) {
        const t = rand() * 6.28,
          u = rand() * 2 - 1;
        const rad = size * 0.48 * Math.sqrt(1 - u * u) * Math.sqrt(rand());
        const l = size * (0.032 + rand() * 0.051);
        put(
          leafGeo,
          surfaces,
          color(pick([0x203c22, 0x364921, 0x496125, 0x1d3221]), 1 + u * 0.44),
          end.x + rad * Math.sin(t),
          end.y + size * 0.33 * u,
          end.z + rad * Math.cos(t),
          l * 1.7,
          l * 0.59,
          l,
          [rand(), t, u],
        );
      }
    }
  }

  function house(s, z, len, i) {
    const x = s * (3.28 + rand() * 0.68),
      tall = 5.6 + rand() * 0.86;
    const c = pick([0xcab59c, 0x998473, 0xb6aea6, 0x997861, 0xddd4c4]);
    const front = (offset) => x - s * offset;
    box(c, x + s * 2.7, tall / 2, z, 5.4, tall, len);
    for (const y of [0.23, 2.85, tall - 0.15]) box(timber, x, y, z, 0.22, 0.15, len + 0.11);
    for (let k = 0; k <= 4; k++) box(timber, x, tall / 2, z + len * (k / 4 - 0.5), 0.21, tall, 0.115);
    for (let j = 0; j < len / 0.15; j++) {
      box(
        color(0x714431, 0.56 + rand() * 0.55),
        front(0.062),
        0.73,
        z - len / 2 + j * 0.15,
        0.065,
        1.38,
        0.142,
      );
    }
    // Straight rows of roof tile crowns, deep eaves and zinc gutters.
    for (const y of [2.91, tall]) {
      const w = y === tall ? 3.7 : 1.04;
      const tilt = y === tall ? 0.36 : 0.18;
      const y0 = y + w * tilt * 0.5;
      box(roof, front(0.8 - w * 0.5), y0, z, w, 0.135, len + 0.48, [0, 0, s * tilt]);
      for (let k = 0; k < (len + 0.38) / 0.21; k++) {
        const zz = z - len / 2 - 0.16 + 0.21 * k;
        beam(v(front(0.8), y + 0.08, zz), v(front(0.8 - w), y + 0.08 + w * tilt, zz), 0.064, 0x4c494d);
        box(0x483126, front(0.36), y - 0.07, zz, 0.78, 0.109, 0.083, [0, 0, s * tilt]);
      }
      beam(v(front(0.82), y, z - len / 2 - 0.24), v(front(0.82), y, z + len / 2 + 0.24), 0.076, metal);
    }
    box(roof, x + s * 4.46, tall + 0.67, z, 3.8, 0.18, len + 0.48, [0, 0, -s * 0.36]);
    const down = z + len / 2 - 0.18;
    beam(v(front(0.24), 0, down), v(front(0.24), tall - 0.52, down), 0.059, metal);
    beam(v(front(0.24), tall - 0.52, down), v(front(0.82), tall, down), 0.063, metal);
    for (const y of [0.6, 2.3, 4]) box(0x73655e, front(0.17), y, down, 0.3, 0.052, 0.17);
    for (const floor of [0, 1])
      for (const k of [-1, 1]) {
        const zz = z + k * len * 0.25,
          y = floor ? 4.35 : 1.77,
          w = len * 0.35;
        const warm = (!floor && i === 0) || rand() < 0.44;
        const windowColor = warm
          ? color(0xffae5e, (day ? 0.72 : 1.52) * (0.65 + rand()))
          : color(0x374460, day ? 1.1 : 0.51);
        box(timber, front(0.124), y, zz, 0.14, 1.55, w + 0.18);
        const lit = warm && !(day && floor);
        box(
          lit ? windowColor : color(0x465269, day ? 0.93 : 0.29),
          front(0.202),
          y,
          zz,
          0.032,
          1.38,
          w,
          null,
          glass,
        );
        for (let j = 0; j <= 8; j++)
          box(timber, front(0.239), y, zz + w * (j / 8 - 0.5), 0.056, 1.45, j % 4 ? 0.025 : 0.075);
        for (const j of [-0.4, 0.29]) box(timber, front(0.244), y + j, zz, 0.055, 0.036, w);
        box(timber, front(0.26), y - 0.78, zz, 0.31, 0.095, w + 0.33);
        if (warm && !floor && i < 3) light(front(0.66), y, zz, 5.2, 4.2);
        if (floor && i % 2 === 0) {
          box(metal, front(0.47), 3.49, zz, 0.99, 0.14, w + 0.55);
          box(metal, front(0.91), 4.19, zz, 0.09, 0.078, w + 0.5);
          for (let b = 0; b < 15; b++)
            box(metal, front(0.91), 3.85, zz + (b / 14 - 0.5) * (w + 0.45), 0.039, 0.68, 0.039);
        }
      }
    // Garden boundary, gate and concrete block joints.
    const wallX = s * 2.63;
    const n = Math.floor(len / 0.46);
    const rows = i % 2 ? 6 : 3;
    for (let j = 0; j < n - 3; j++) {
      const zz = z - len / 2 + (j + 0.5) * 0.46;
      for (let k = 0; k < rows; k++)
        box(color(0x928981, 0.62 + rand() * 0.4), wallX, 0.105 + k * 0.205, zz, 0.215, 0.198, 0.452);
      box(0x605854, wallX, rows * 0.205, zz, 0.265, 0.075, 0.456);
      if (rows === 3)
        for (let m = -1; m <= 1; m++)
          box(color(0x684332, 0.61 + rand() * 0.38), wallX, 0.95, zz + m * 0.153, 0.092, 0.77, 0.14);
    }
    const gateZ = z - len * 0.5 + (n - 3) * 0.46;
    for (const zz of [gateZ, gateZ + 1.26]) {
      box(0x898079, wallX, 0.76, zz, 0.34, 1.52, 0.32);
      box(0x454345, wallX, 1.53, zz, 0.4, 0.086, 0.4);
    }
    box(0x2d2927, wallX - s * 0.18, 1.17, gateZ, 0.027, 0.29, 0.187);
    for (let j = 0; j < 12; j++)
      box(timber, wallX + s * 0.07, 0.57, gateZ + 0.21 + j * 0.078, 0.095, 1.09, 0.068);
    for (let j = 0; j < 5; j++)
      plant(s * (2.18 + rand() * 0.2), gateZ - 0.32 - j * 0.47, 0.11 + rand() * 0.106);
    if (i % 2 === 0) {
      const zz = z - len * 0.5 + 0.71;
      box(0xa6a198, s * 2.32, 0.42, zz, 0.43, 0.65, 0.97);
      for (let j = 0; j < 18; j++) box(0x3c3938, s * 2.099, 0.185 + j * 0.027, zz + 0.12, 0.025, 0.012, 0.59);
      for (let j = 0; j < 3; j++) box(0xa6a198, s * 2.08, 0.41, zz + j * 0.174 - 0.07, 0.023, 0.47, 0.018);
      for (const k of [-1, 1]) box(metal, s * 2.32, 0.05, zz + 0.34 * k, 0.39, 0.11, 0.08);
    }
  }
  for (const s of [-1, 1]) {
    let z = s < 0 ? 6.9 : 8.7;
    for (let i = 0; i < 7; i++) {
      const len = 6.1 + rand() * 2.2;
      house(s, z - len / 2, len, i);
      if (i === 1 || i === 3 || i === 5) tree(s * 3.48, z - len - 0.9, 5 + rand() * 2, 2.1 + rand());
      z -= len + 1.3;
    }
  }
  function wire(a, b, sag, r = 0.013) {
    let prev = a;
    for (let i = 1; i <= 20; i++) {
      const t = i / 20,
        p = a.clone().lerp(b, t);
      p.y -= 4 * t * (1 - t) * sag;
      beam(prev, p, r, 0x15151a);
      prev = p;
    }
  }
  for (const s of [-1, 1]) {
    let prev;
    for (let i = 0; i < 5; i++) {
      const z = 8 - i * 16 + (s < 0 ? 4 : -3),
        x = 2.06 * s;
      beam(v(x, 0, z), v(x, 9, z), 0.12, 0x8c857c);
      for (const h of [2.4, 4.1, 5.25, 5.36, 6.6, 8.35])
        put(rodGeo, surfaces, metal, x, h, z, 0.143, 0.092, 0.143);
      for (const h of [6.8, 8.38]) box(metal, x, h, z, 2.1, 0.093, 0.091);
      for (let j = 0; j < 9; j++) {
        const dx = ((j % 3) - 1) * 0.86,
          h = 8.55 - Math.floor(j / 3) * 1.44;
        if (prev) wire(v(x + dx, h, z), v(x + dx, h, prev), 0.35 + rand() * 0.61, j >= 6 ? 0.024 : 0.013);
        if (j < 6) put(rodGeo, surfaces, 0xaba8a6, x + dx, h - 0.05, z, 0.056, 0.22, 0.056);
      }
      wire(v(x, 5.36, z), v(-s * 3.48, 5.4, z - 6), 0.54);
      wire(v(x, 5.23, z), v(s * 3.48, 4.85, z - 4), 0.45);
      prev = z;
      if (i === 0 && s === 1) continue;
      beam(v(x, 4.1, z), v(x - s * 0.72, 4.1, z), 0.048, metal);
      beam(v(x, 3.7, z), v(x - s * 0.56, 4.1, z), 0.036, metal);
      const lx = x - s * 0.72;
      put(potGeo, surfaces, metal, lx, 4.03, z, 0.235, 0.17, 0.235, [Math.PI, 0, 0]);
      put(rodGeo, emissive, color(0xffbb67, day ? 2 : 5), lx, 3.91, z, 0.16, 0.13, 0.16);
      light(lx, 3.63, z, 19, 7.8);
      glow(lx, 3.88, z, 2.5);
    }
    for (let j = 0; j < 80; j++) {
      const z = 7 - j * 0.8;
      box(color(0x736d6b, 0.58 + rand() * 0.32), s * 2.35, 0.028, z, 0.78, 0.055, 0.792);
      box(0x656165, s * 1.89, 0.015, z, 0.12, 0.028, 0.79);
      if (j % 5 === 0)
        for (let k = 0; k < 11; k++) box(0x26252c, s * 2, 0.058, z + k * 0.044, 0.24, 0.009, 0.022);
    }
  }
  box(0x28303a, 0.42, 0.49, -32, 1.67, 0.62, 3.2);
  box(0x2a2a3a, 0.42, 1, -32.2, 1.4, 0.51, 1.85);
  for (const s of [-1, 1]) {
    const x = 0.42 + s * 0.57;
    box(color(0xffcf86, 8), x, 0.61, -30.37, 0.32, 0.16, 0.07, null, emissive);
    glow(x, 0.61, -30.29, 3.2);
    light(x, 0.61, -29.97, 4, 4);
  }
  tree(-1, -51, 6, 4.2);
  tree(2, -56, 8, 4);
  for (const [geo, group] of batches)
    for (const [mat, items] of group) {
      const mesh = new T.InstancedMesh(geo, mat, items.length);
      items.forEach(([matrix, c], i) => {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, c);
      });
      mesh.castShadow = mesh.receiveShadow = mat === surfaces;
      scene.add(mesh);
    }
  // Reflect the view about y=0, then vary the blur and displacement by wetness.
  const mirror = camera.clone();
  mirror.position.y *= -1;
  mirror.lookAt(0.15, -1.87, -7);
  const target = new T.WebGLRenderTarget(width, height, { type: T.HalfFloatType });
  renderer.setRenderTarget(target);
  renderer.render(scene, mirror);
  renderer.setRenderTarget(null);
  const road = new T.Mesh(
    new T.PlaneGeometry(14, 86),
    new T.ShaderMaterial({
      vertexShader,
      uniforms: {
        image: { value: target.texture },
        resolution: { value: new T.Vector2(width, height) },
        ambient: { value: day ? 0.092 : 0.024 },
      },
      fragmentShader: `
      varying vec3 pos;
      uniform sampler2D image;
      uniform vec2 resolution;
      uniform float ambient;
      ${noise}
      void main(){
        vec2 p=pos.xz;
        vec2 uv=gl_FragCoord.xy/resolution;
        uv.y=1.-uv.y;
        float grain=hash(floor(p*215.));
        float n=fbm(p*vec2(.94,1.5));
        float pond=smoothstep(.505,.582,n+.024*grain);
        float roughness=mix(.88,.045,pond);
        float grit=grain-.5;
        uv+=vec2(.005,.031)*roughness*(grit+noise2(p*27.)-.5);
        vec3 reflection=vec3(0.);
        for(int i=-6;i<=6;i++){
          float q=float(i)/6.;
          reflection+=texture2D(image,uv+vec2(.003*sin(q*29.),q*.073)*roughness).rgb;
        }
        reflection/=13.;
        float f=1.-normalize(cameraPosition-pos).y;
        float fresnel=.14+.85*pow(f,4.);
        float textureValue=.51+.6*grain+.36*noise2(p*25.);
        vec3 asphalt=vec3(.84,.9,1.)*ambient*textureValue;
        float edge=1.-smoothstep(1.43,2.06,abs(p.x));
        vec3 col=asphalt*(1.-.6*pond)+reflection*fresnel*mix(.38,1.,pond);
        gl_FragColor=vec4(col*(.34+.66*edge),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
  );
  road.rotation.x = -Math.PI / 2;
  road.position.z = -30;
  scene.add(road);
}
