import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export default async function atacama({ renderer, scene, camera }) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const pi = Math.PI,
    tau = 2 * pi,
    cos = Math.cos,
    sin = Math.sin;
  let seed = 80971;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const noiseTable = Float32Array.from({ length: 65536 }, random);
  function noise(x, z) {
    const i = Math.floor(x),
      j = Math.floor(z);
    let u = x - i,
      v = z - j;
    u = u * u * (3 - 2 * u);
    v = v * v * (3 - 2 * v);
    const n = (a, b) => noiseTable[(a & 255) + 256 * (b & 255)];
    return (
      (n(i, j) * (1 - u) + n(i + 1, j) * u) * (1 - v) + (n(i, j + 1) * (1 - u) + n(i + 1, j + 1) * u) * v
    );
  }
  const mat = (color, roughness = 0.76, metalness = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const white = mat(0xe4e6e1),
    light = mat(0xf4f5ef),
    gray = mat(0x909699),
    iron = mat(0x485059, 0.6, 0.3),
    black = mat(0x20272c),
    steel = mat(0x808689, 0.38, 0.55),
    concrete = mat(0xaca394),
    red = mat(0xc13619),
    yellow = mat(0xf2ab27);
  camera.position.set(0, 2.54, 22);
  camera.fov = 41;
  camera.near = 0.15;
  camera.far = 750;
  camera.lookAt(0, 6.23, 0);
  camera.updateProjectionMatrix();
  renderer.toneMappingExposure = 0.92;
  const sun = new THREE.DirectionalLight(0xffefd6, 3.8);
  sun.position.set(-8, 32, 24);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -24, right: 25, top: 25, bottom: -23, near: 1, far: 69 });
  sun.shadow.mapSize.set(3072, 3072);
  sun.shadow.bias = -0.00013;
  sun.shadow.normalBias = 0.017;
  scene.add(sun, new THREE.HemisphereLight(0xa5ccff, 0xd5a47f, 1.24));
  scene.fog = new THREE.FogExp2(0xacc7e0, 0.0042);
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(550, 48, 32),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 dir;
    void main(){dir=position-cameraPosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 dir;
    float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
    float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
      return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
    void main(){
      vec3 d=normalize(dir);float h=max(0.,d.y);
      vec3 col=mix(vec3(.48,.73,.96),vec3(.008,.066,.247),1.-exp(-5.4*h));
      vec2 p=vec2(d.x+1.6*d.y,d.y)*vec2(7.,48.);
      float w=0.,a=.5;
      for(int i=0;i<6;i++){w+=a*noise(p);p=p*2.08+5.;a*=.5;}
      col+=.22*smoothstep(.57,.85,w)*(1.-smoothstep(.1,.48,h));
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
    }),
  );
  scene.add(sky);

  // The drive and the dish are rigid assemblies with separate elevation and azimuth axes.
  function assembly(build) {
    const batches = new Map(),
      up = V(0, 1, 0);
    function add(g, m, p, q) {
      if (g.index) g = g.toNonIndexed();
      if (q) g.applyQuaternion(q);
      if (p) g.translate(...p);
      if (!batches.has(m)) batches.set(m, []);
      batches.get(m).push(g);
    }
    const box = (p, x, y, z, m) => add(new THREE.BoxGeometry(x, y, z), m, p);
    const cyl = (p, r, h, m, r2 = r, n = 36) => add(new THREE.CylinderGeometry(r2, r, h, n), m, p);
    function rod(a, b, r, m, n = 7) {
      const d = b.clone().sub(a);
      add(
        new THREE.CylinderGeometry(r, r, d.length(), n),
        m,
        a.clone().lerp(b, 0.5),
        new THREE.Quaternion().setFromUnitVectors(up, d.normalize()),
      );
    }
    const loop = (h, r, t, m) => add(new THREE.TorusGeometry(r, t, 6, 96).rotateX(pi / 2), m, V(0, h, 0));
    build({ add, box, cyl, rod, loop });
    const group = new THREE.Group();
    for (const [m, gs] of batches) {
      const o = new THREE.Mesh(mergeGeometries(gs), m);
      o.castShadow = o.receiveShadow = true;
      group.add(o);
      gs.forEach((g) => g.dispose());
    }
    return group;
  }
  const polar = (r, a, h) => V(r * cos(a), h, r * sin(a));
  const pier = assembly(({ box, cyl, rod, loop }) => {
    cyl(V(0, 0.14, 0), 3.25, 0.34, concrete, 3.2, 12);
    cyl(V(0, 0.42, 0), 2.17, 0.23, gray);
    cyl(V(0, 1.18, 0), 1.85, 1.35, white, 1.6);
    for (let i = 0; i < 36; i++) {
      const a = (i * tau) / 36;
      cyl(polar(2.03, a, 0.6), 0.055, 0.16, iron, 0.055, 6);
      rod(polar(1.95, a, 0.54), polar(1.62, a, 1.75), 0.03, gray);
    }
    for (const [h, r, m] of [
      [1.87, 1.73, iron],
      [2, 1.76, white],
      [2.12, 1.7, black],
      [2.22, 1.84, gray],
    ])
      cyl(V(0, h, 0), r, 0.12, m);
    box(V(0, 2.77, 0), 3.05, 1, 5.25, white);
    for (const s of [-1, 1]) {
      const z = 2.24 * s;
      for (let j = 0; j < 2; j++) {
        const side = j ? 1 : -1;
        const x = 1.34 * side;
        box(V(x, 4.22, z), 0.045, 2.77, 0.65, gray);
        box(V(x + 0.023 * side, 4.22, z), 0.049, 2.72, 0.6, white);
        box(V(x + 0.055 * side, 3.98, z), 0.047, 0.17, 0.27, black);
        box(V(x + 0.084 * side, 3.98, z), 0.047, 0.135, 0.21, yellow);
        for (let k = 0; k < 11; k++) box(V(x + 0.05 * side, 5 + k * 0.039, z), 0.05, 0.016, 0.42, iron);
        for (const t of [-1, 1]) {
          rod(
            V(x + 0.094 * side, 2.92, z + t * 0.245),
            V(x + 0.094 * side, 5.55, z + t * 0.245),
            0.029,
            gray,
          );
        }
      }
      for (let j = 0; j < 12; j++) {
        const a = (tau * j) / 12;
        rod(
          V(0.725 * cos(a), 7.23 + 0.725 * sin(a), z + s * 0.505),
          V(0.725 * cos(a), 7.23 + 0.725 * sin(a), z + s * 0.555),
          0.039,
          iron,
        );
      }
      for (const x of [-0.89, 0.51]) {
        rod(V(x, 5.6, z + s * 0.38), V(x, 6.97, z + s * 0.38), 0.044, gray);
      }
      box(V(-0.2, 5.66, z + s * 0.38), 1.53, 0.1, 0.049, gray);
      box(V(-0.2, 5.41, z + s * 0.38), 0.42, 0.155, 0.05, iron);
      box(V(-0.2, 5.41, z + s * 0.41), 0.41, 0.054, 0.04, red);
      box(V(0, 4.2, z), 2.64, 3.3, 0.74, white);
      box(V(-0.22, 6, z), 1.75, 2.8, 0.72, white);
      rod(V(0, 7.23, z - 0.46), V(0, 7.23, z + 0.46), 1.02, white, 48);
      rod(V(0, 7.23, z + s * 0.46), V(0, 7.23, z + s * 0.52), 0.78, gray, 48);
      rod(V(0, 7.23, z + s * 0.52), V(0, 7.23, z + s * 0.55), 0.66, light, 48);
      rod(V(0, 7.23, z), V(0, 7.23, 0), 0.55, iron, 32);
      for (let i = 0; i < 10; i++) box(V(0.15, 4.3 + 0.065 * i, z + s * 0.38), 1.15, 0.027, 0.05, iron);
      box(V(-0.29, 3.42, z + s * 0.39), 1.65, 0.78, 0.07, gray);
      box(V(-0.29, 3.42, z + s * 0.44), 1.59, 0.73, 0.06, white);
      box(V(0.34, 3.42, z + s * 0.49), 0.04, 0.24, 0.08, black);
      box(V(0.04, 2.58, z + s * 0.56), 3.6, 0.15, 1.2, steel);
      for (let j = 0; j <= 4; j++)
        rod(V(-1.75 + j * 0.88, 2.6, z + s * 1.1), V(-1.75 + j * 0.88, 3.68, z + s * 1.1), 0.027, white);
      for (const h of [3.15, 3.68]) rod(V(-1.75, h, z + s * 1.1), V(1.77, h, z + s * 1.1), 0.027, white);
      for (let i = 0; i < 4; i++) {
        const x = -1.38 - 0.061 * i;
        rod(V(x, 2.7, z), V(x, 5.16, z), 0.029, black);
        rod(V(x, 5.16, z), V(-0.98, 5.86, z), 0.029, black);
      }
    }
    for (let i = 0; i < 12; i++) {
      box(V(0.98 + i * 0.245, 2.46 - i * 0.206, 2.86), 0.27, 0.065, 0.93, steel);
      if (i % 3 === 0)
        rod(
          V(0.98 + i * 0.245, 2.46 - i * 0.206, 3.31),
          V(0.98 + i * 0.245, 3.48 - i * 0.206, 3.31),
          0.03,
          white,
        );
    }
    for (const z of [2.41, 3.31]) {
      for (const h of [0, 0.5, 1.03])
        rod(V(0.98, 2.46 + h, z), V(3.9, 0.01 + h, z), h ? 0.029 : 0.09, h ? white : gray);
      rod(V(3.9, 0, z), V(3.9, 1.04, z), 0.03, white);
    }
  });
  const panels = [0xe9eceb, 0xf2f2ef, 0xe6e8e7, 0xf8f8f6].map((c) => mat(c, 0.51, 0.07));
  const bowl = assembly(({ box, cyl, rod, loop, add }) => {
    const f = (r) => 0.99 + 0.038 * r * r;
    cyl(V(0, 0.35, 0), 1.5, 1.53, white, 1.2);
    cyl(V(0, 1.13, 0), 0.67, 0.24, iron, 0.43);
    for (let k = 0; k < 6; k++) {
      const count = [12, 24, 32, 48, 48, 64][k],
        r0 = 0.6 + k,
        r1 = r0 + 0.991;
      loop(f(r1) - 0.054, r1, 0.063, gray);
      loop(f(r1) - 0.15, r1, 0.042, light);
      for (let i = 0; i < count; i++) {
        const a = (tau * i) / count,
          b = (tau * (i + 1)) / count - 0.008 / r1;
        const g = new THREE.PlaneGeometry(1, 1, 4, 3);
        for (let j = 0; j < 20; j++) {
          const r = r0 + ((r1 - r0) * Math.floor(j / 5)) / 3,
            t = b - ((b - a) * (j % 5)) / 4;
          g.attributes.position.setXYZ(j, ...polar(r, t, f(r)));
        }
        g.computeVertexNormals();
        const m = panels[Math.floor(random() * 4)];
        m.side = THREE.DoubleSide;
        add(g, m);
        rod(polar(r0, a, f(r0) - 0.083), polar(r1, a, f(r1) - 0.083), 0.039, white);
      }
    }
    for (let i = 0; i < 32; i++) {
      const a = (i * tau) / 32;
      for (let j = 0; j < 5; j++) {
        const r = 1.5 + j,
          low = (t) => f(t) - 0.18 - (1.11 * (6.5 - t)) / 5;
        const p = polar(r, a, low(r)),
          q = polar(r + 1, a, low(r + 1)),
          top = polar(r, a, f(r) - 0.09);
        rod(p, q, 0.064, white);
        rod(p, top, 0.033, gray);
        rod(q, top, 0.032, white);
        rod(p, polar(r, a + tau / 32, low(r)), 0.036, white);
        rod(p, polar(r + 1, a + tau / 32, low(r + 1)), 0.021, gray);
      }
    }
    for (let i = 0; i < 4; i++) {
      const a = (tau * (i + 0.5)) / 4;
      for (const s of [-1, 1]) {
        const p = polar(5.96, a + s * 0.105, f(5.96)),
          q = polar(0.47, a, 6.49);
        rod(p, q, 0.055, iron);
        rod(p, polar(5.96, a + s * 0.105, f(5.96) + 0.19), 0.116, gray);
      }
    }
    cyl(V(0, 6.46, 0), 0.66, 0.25, white, 0.43);
    cyl(V(0, 6.29, 0), 0.57, 0.14, iron, 0.66);
    cyl(V(0, 6.69, 0), 0.24, 0.2, gray);
    cyl(V(0, 6.84, 0), 0.07, 0.14, red);
  });
  const disk = new THREE.PlaneGeometry(13, 13).rotateX(-pi / 2);
  const data = new Uint8Array(128 * 128 * 4);
  for (let i = 0; i < 128 * 128; i++) {
    const r = Math.hypot((i % 128) - 64, (i >> 7) - 64) / 64;
    data[4 * i + 3] = 185 * (1 - THREE.MathUtils.smoothstep(r, 0.37, 0.87));
  }
  const ao = new THREE.DataTexture(data, 128, 128);
  ao.magFilter = THREE.LinearFilter;
  ao.needsUpdate = true;
  const aoMat = new THREE.MeshBasicMaterial({ map: ao, transparent: true, depthWrite: false });
  function antenna(x, z, azimuth, elevation, scale = 1) {
    const unit = new THREE.Group(),
      reflector = bowl.clone();
    reflector.position.y = 7.23;
    reflector.rotation.z = elevation - pi / 2;
    unit.add(pier.clone(), reflector);
    unit.rotation.y = -azimuth;
    unit.scale.setScalar(scale);
    unit.position.set(x, 0, z);
    scene.add(unit);
    const contact = new THREE.Mesh(disk, aoMat);
    contact.position.set(x, 0.012, z);
    scene.add(contact);
  }
  antenna(-4.8, 0, 0.66, 0.68);
  antenna(19, -75, 2.82, 0.97);
  antenna(39, -47, 3.05, 0.81);
  antenna(41, -91, 2.69, 1.14);

  antenna(-49, -74, 0.36, 0.91);
  // Wind-eroded volcanic ridges. Fine radial gullies follow each cone's fall line.
  const ranges = new THREE.PlaneGeometry(390, 146, 810, 290).rotateX(-pi / 2);
  const pos = ranges.attributes.position,
    colors = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i) - 173;
    const r = Math.hypot(x - 65, z + 182),
      angle = Math.atan2(z + 182, x - 65);
    const ridge =
      noise(x * 0.041, z * 0.06) * 4 +
      noise(x * 0.147, z * 0.14) * 1.6 +
      noise(x * 0.44, z * 0.39) * 0.84 +
      random() * 0.45;
    const gully =
      noise(angle * 21, r * 0.044) * 4 + noise(angle * 64, r * 0.09) * 2 + noise(angle * 145, r * 0.21);
    const cone =
      41 * Math.exp(-Math.max(0, r - 4) * 0.034) +
      gully * Math.min(1, r * 0.14) +
      noise(x * 0.043, z * 0.047) * 3.1 +
      noise(x * 0.126, z * 0.127) * 1.3;
    const h =
      (Math.max(cone, noise(x * 0.017, z * 0.017) * 19) + ridge) * Math.min(1, (-z - 100) * 0.018) - 1;
    pos.setXYZ(i, x, h, z);
    const c = new THREE.Color(h > 36 + gully * 1.21 + random() * 4 ? 0xe4f0fa : 0x89553f);
    c.multiplyScalar(0.34 + ridge * 0.097 + gully * 0.088);
    colors.push(...c);
  }
  ranges.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  ranges.computeVertexNormals();
  const mountain = new THREE.Mesh(
    ranges,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  );
  scene.add(mountain);
  const pixels = new Uint8Array(1024 * 1024 * 4);
  for (let i = 0; i < 1024 * 1024; i++) {
    const x = i % 1024,
      z = i >> 10;
    const grain =
      random() ** 3 * 0.47 +
      noise(x * 0.09, z * 0.09) * 0.26 +
      noise(x * 0.013, z * 0.012) * 0.27 +
      noise(x * 0.004, z * 0.004) * 0.23;
    const t = 0.51 + grain;
    pixels.set([Math.min(255, 157 * t), Math.min(255, 114 * t), Math.min(255, 80 * t), 255], i * 4);
  }
  const tex = new THREE.DataTexture(pixels, 1024, 1024);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(28, 28);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  const sand = new THREE.MeshStandardMaterial({ map: tex, roughness: 1 });
  const plain = new THREE.Mesh(new THREE.PlaneGeometry(350, 350).rotateX(-pi / 2), sand);
  plain.position.z = -70;
  plain.receiveShadow = true;
  scene.add(plain);
  const stones = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1), mat(0xffffff), 15000);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < stones.count; i++) {
    const x = random() * 35 - 17,
      z = random() * 38 - 21;
    const size =
      (0.009 + random() ** 6 * 0.148 * (0.4 + noise(x * 0.58, z * 0.54))) *
      THREE.MathUtils.smoothstep(z, -21, -3);
    dummy.position.set(x, 0, z);
    dummy.scale.set(size, size * 0.52, size * 0.76);
    dummy.rotation.set(random(), random() * tau, random() * 0.64);
    dummy.updateMatrix();
    stones.setMatrixAt(i, dummy.matrix);
    stones.setColorAt(i, new THREE.Color(0x996c50).multiplyScalar(0.2 + random() * 1.32));
  }
  stones.castShadow = stones.receiveShadow = true;
  scene.add(stones);
}
