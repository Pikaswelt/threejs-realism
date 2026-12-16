import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// A watchmaker's bench, in units of one case radius. Dial normal is +Z.
export default async function watch({ renderer, scene, camera }) {
  const tau = Math.PI * 2,
    V = THREE.Vector3;
  let seed = 312;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  scene.background = new THREE.Color(0);
  camera.position.set(4.4, -5.1, 10);
  camera.up.set(0, 1, 0);
  camera.lookAt(0, 0, 0);
  camera.rotateZ(-0.49);
  camera.fov = 11.3;
  camera.near = 0.1;
  camera.far = 50;
  camera.updateProjectionMatrix();

  // An HDR studio with long diffusion panels and black flags between them.
  const w = 1024,
    h = w / 2,
    data = new Float32Array(w * h * 4);
  const panels = [
    [-0.64, 0.72, 0.35, 0.67, 0.42, 4, 0],
    [-0.67, 0.31, 0.72, 0.84, 0.042, 6, 0],
    [-0.34, 0.73, 0.6, 0.45, 0.061, 6, 0.45],
    [0.41, 0.72, 0.68, 0.18, 0.91, 4, 0.2],
    [-1, -0.28, 0.28, 0.13, 0.8, 4, 0],
    [0.86, -0.52, 0.38, 0.28, 0.74, 2.1, -0.1],
    [0.84, 0.19, -0.3, 0.085, 1.8, 8, 0],
    [-0.6, 0.6, -0.8, 1.3, 0.2, 6, 0],
    [0.33, -0.85, -0.56, 0.9, 0.085, 8, 0],
    [-0.63, -0.43, -0.7, 0.58, 0.21, 1, 0.1],
  ].map(([x, y, z, s, t, l, a]) => {
    const n = new V(x, y, z).normalize();
    const u = new V()
      .crossVectors(n, new V(0, 1, 0))
      .normalize()
      .applyAxisAngle(n, a);
    return { n, u, v: new V().crossVectors(u, n), s, t, l };
  });
  const dir = new V();
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const a = tau * (i / w - 0.5),
        b = Math.PI * (j / h - 0.5);
      dir.set(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b));
      let p = 0.012;
      for (const { n, u, v, s, t, l } of panels) {
        const d = n.dot(dir);
        if (d < 0.15) continue;
        const x = u.dot(dir) / (s * d),
          y = v.dot(dir) / (t * d);
        if (Math.abs(x) < 1 && Math.abs(y) < 1) p += l * (0.62 + 0.38 * x) * (0.7 - 0.3 * y);
      }
      data[k++] = p;
      data[k++] = p * 1.03;
      data[k++] = p * 1.08;
      data[k++] = 1;
    }
  const env = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.FloatType);
  env.mapping = THREE.EquirectangularReflectionMapping;
  env.needsUpdate = true;
  scene.environment = env;
  scene.environmentIntensity = 0.58;
  const metal = (color, roughness, metalness = 1, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  function brush() {
    const n = 1024,
      d = new Uint8Array(n * n * 4);
    for (let i = 0; i < n; i++) {
      const shade = rand() * 120;
      for (let j = 0; j < n; j++) {
        const k = (i * n + j) * 4;
        d[k] = d[k + 1] = d[k + 2] = 104 + shade + rand() * 25;
        d[k + 3] = 255;
      }
    }
    const tex = new THREE.DataTexture(d, n, n);
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.anisotropy = 8;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
  }
  const grain = brush();
  const brushedFace = grain.clone();
  brushedFace.repeat.y = 0.44;
  brushedFace.needsUpdate = true;
  const band = metal(0xb7b9ba, 0.3, 1, { map: brushedFace, bumpMap: brushedFace, bumpScale: 0.00125 });
  const bandPolish = metal(0x969da4, 0.16);
  // Contact darkening at the recessed shoulder and between the links.
  for (const mat of [band, bandPolish]) {
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying vec3 worldPos; varying vec2 linkUV;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          '#include <project_vertex>\n worldPos=(modelMatrix*vec4(transformed,1.)).xyz;linkUV=uv;',
        );
      shader.fragmentShader =
        'varying vec3 worldPos; varying vec2 linkUV;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
          float distanceToBezel=length(worldPos.xy)-.98;
          float occlusion=.12+.88*smoothstep(-.03,.22,distanceToBezel);
          float seam=smoothstep(.0,.08,min(min(linkUV.x,linkUV.y),min(1.-linkUV.x,1.-linkUV.y)));
          float shade=1.-.86*smoothstep(1.24,2.38,abs(worldPos.y));
          outgoingLight*=occlusion*(.46+.54*seam)*shade;
          #include <opaque_fragment>
        `,
        );
    };
  }
  const steel = metal(0xc9c5be, 0.27, 1, { map: brushedFace, bumpMap: brushedFace, bumpScale: 0.0015 });
  const polish = metal(0xe4e2db, 0.105),
    gun = metal(0x706f6c, 0.27),
    black = metal(0x141619, 0.4, 0.6);
  const lume = metal(0xe4ddca, 0.38, 0.04, { emissive: 0x948e80 });
  const orange = metal(0xff4908, 0.29, 0.26, { emissive: 0xa72002 });
  function mesh(geo, mat, x = 0, y = 0, z = 0, parent = scene) {
    const o = new THREE.Mesh(geo, mat);
    parent.add(o);
    o.position.set(x, y, z);
    return o;
  }
  function box(x, y, z, s, t, u, r, m, parent) {
    return mesh(new RoundedBoxGeometry(s, t, u, 3, r), m, x, y, z, parent);
  }
  function ring(profile, m, parent = scene) {
    const geo = new THREE.LatheGeometry(
      profile.map(([r, z]) => new THREE.Vector2(r, z)),
      256,
    );
    geo.rotateX(Math.PI / 2);
    return mesh(geo, m, 0, 0, 0, parent);
  }
  function disc(r, z, m, parent) {
    return mesh(new THREE.CircleGeometry(r, 256), m, 0, 0, z, parent);
  }
  // Individually turned facets keep the mirror chamfers crisp.
  ring(
    [
      [0, -0.32],
      [0.87, -0.32],
      [0.93, -0.29],
      [0.93, -0.25],
    ],
    gun,
  );
  ring(
    [
      [0.93, -0.25],
      [0.985, -0.206],
      [1, -0.19],
    ],
    polish,
  );
  ring(
    [
      [1, -0.19],
      [1, 0.035],
    ],
    steel,
  );
  ring(
    [
      [1, 0.035],
      [0.996, 0.045],
      [0.963, 0.06],
    ],
    polish,
  );
  ring(
    [
      [0.963, 0.06],
      [0.96, 0.073],
      [0.98, 0.08],
    ],
    black,
  );
  ring(
    [
      [0.98, 0.08],
      [0.98, 0.124],
      [0.961, 0.156],
    ],
    polish,
  );
  ring(
    [
      [0.961, 0.156],
      [0.907, 0.205],
    ],
    steel,
  );
  ring(
    [
      [0.907, 0.205],
      [0.894, 0.21],
      [0.87, 0.21],
      [0.861, 0.2],
      [0.86, 0.18],
    ],
    polish,
  );
  ring(
    [
      [0.86, 0.18],
      [0.852, 0.177],
      [0.843, 0.16],
    ],
    black,
  );
  ring(
    [
      [0.843, 0.16],
      [0.813, 0.052],
    ],
    gun,
  );
  ring(
    [
      [0.813, 0.052],
      [0.8, 0.046],
    ],
    polish,
  );
  // Curved five-piece bracelet and paired lugs.
  for (const s of [-1, 1]) {
    for (const side of [-1, 1]) {
      const lug = box(0.55 * side, s * 0.917, -0.098, 0.177, 0.54, 0.32, 0.033, band);
      lug.rotation.x = -s * 0.18;
      lug.rotation.z = s * side * 0.108;
    }
    for (let i = 0; i < 8; i++) {
      const a = i * 0.141;
      const g = new THREE.Group();
      scene.add(g);
      g.position.set(0, s * (1.005 + 1.93 * Math.sin(a)), -0.12 - 1.93 * (1 - Math.cos(a)));
      g.rotation.x = -s * a;
      const half = 0.49 - Math.min(i, 4) * 0.014;
      box(0, 0, -0.023, half * 1.88, 0.275, 0.117, 0.037, black, g);
      for (const side of [-1, 1]) {
        box(side * (half + 0.213) * 0.5, 0, 0.002, half - 0.213, 0.264, 0.17, 0.024, band, g);
        box(side * 0.183, s * 0.05, 0.009, 0.052, 0.266, 0.17, 0.012, bandPolish, g);
      }
      box(0, s * 0.05, 0.017, 0.302, 0.266, 0.186, 0.019, band, g);
    }
  }
  // Knurled crown.
  const crown = new THREE.Group();
  scene.add(crown);
  crown.rotation.y = Math.PI / 2;
  crown.position.set(0.987, 0, -0.07);
  ring(
    [
      [0.104, 0],
      [0.104, 0.038],
      [0.132, 0.048],
      [0.135, 0.19],
      [0.128, 0.207],
      [0.105, 0.213],
      [0, 0.213],
    ],
    polish,
    crown,
  );
  for (let i = 0; i < 42; i++) {
    const a = (tau * i) / 42;
    box(0.137 * Math.cos(a), 0.137 * Math.sin(a), 0.12, 0.025, 0.013, 0.149, 0.006, steel, crown).rotation.z =
      a;
  }
  disc(0.103, 0.214, gun, crown);
  disc(0.082, 0.215, steel, crown);
  // A stamped eight-point compass rose on the winding crown.
  const rose = new THREE.Shape();
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16,
      r = i % 2 ? 0.018 : i % 4 ? 0.041 : 0.067;
    const x = r * Math.cos(a),
      y = r * Math.sin(a);
    if (i === 0) rose.moveTo(x, y);
    else rose.lineTo(x, y);
  }
  rose.closePath();
  mesh(
    new THREE.ExtrudeGeometry(rose, {
      depth: 0.002,
      bevelSize: 0.001,
      bevelThickness: 0.001,
      bevelSegments: 1,
    }),
    gun,
    0,
    0,
    0.217,
    crown,
  );
  disc(0.012, 0.221, polish, crown);
  // Sunray dial, chapter ring and pad-printed lettering.
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 2048;
  const c = canvas.getContext('2d');
  c.translate(1024, 1024);
  c.scale(1250, 1250);
  c.fillStyle = '#061320';
  c.fillRect(-1, -1, 2, 2);
  for (let i = 0; i < 13000; i++) {
    const a = (tau * i) / 13000;
    const value =
      (0.07 + 0.8 * Math.pow(Math.sin(a - 0.55), 6) + 0.23 * Math.pow(Math.cos(a - 0.25), 12)) *
      (0.6 + 0.4 * rand());
    c.strokeStyle = 'rgb(' + (6 + 70 * value) + ',' + (22 + 103 * value) + ',' + (31 + 132 * value) + ')';
    c.lineWidth = 0.0011;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0.85 * Math.cos(a), 0.85 * Math.sin(a));
    c.stroke();
  }
  const shade = c.createRadialGradient(0, 0, 0.49, 0.028, 0.03, 0.81);
  shade.addColorStop(0, '#0000');
  shade.addColorStop(0.8, '#0003');
  shade.addColorStop(1, '#000e');
  c.fillStyle = shade;
  c.fillRect(-1, -1, 2, 2);
  function label(msg, y, size, spacing, color = '#f4ecdf') {
    c.fillStyle = color;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.save();
    c.scale(0.001, 0.001);
    c.font = '500 ' + size + 'px Arial, sans-serif';
    c.letterSpacing = spacing + 'px';
    c.fillText(msg, 0, y * 1000);
    c.restore();
  }
  label('MERIDIAN', -0.354, 60, 10);
  label('AUTOMATIC', 0.309, 36, 6);
  label('TITANIUM  /  200 M', 0.381, 25, 4, '#ff8549');
  c.strokeStyle = '#ddd8cf';
  c.lineWidth = 0.002;
  c.beginPath();
  c.arc(0, 0, 0.747, 0, tau);
  c.stroke();
  for (let i = 0; i < 300; i++) {
    const a = (tau * i) / 300;
    c.save();
    c.rotate(a);
    const major = i % 25 === 0,
      minute = i % 5 === 0;
    c.fillStyle = major ? '#ff6023' : minute ? '#f8f6ec' : '#7994a5';
    const width = major ? 0.019 : minute ? 0.008 : 0.003;
    c.fillRect(-width / 2, -0.792, width, minute ? 0.041 : 0.013);
    if (major) {
      c.shadowColor = '#000';
      c.shadowBlur = 15;
      c.shadowOffsetX = 8;
      c.shadowOffsetY = 9;
      c.fillStyle = '#05090c';
      c.fillRect(-0.032, -0.73, 0.064, 0.175);
    }
    c.restore();
  }
  function shadow(angle, r, w) {
    c.save();
    c.translate(0.007, 0.013);
    c.rotate(angle);
    c.shadowColor = '#000a';
    c.shadowBlur = 27;
    c.fillStyle = '#02050770';
    c.fillRect(-w / 2, -r, w, r + 0.025);
    c.restore();
  }
  shadow(-0.96, 0.424, 0.06);
  shadow(0.95, 0.613, 0.044);
  shadow(3.91, 0.728, 0.008);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  disc(0.82, 0.045, new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
  function pivot(a) {
    const g = new THREE.Group();
    scene.add(g);
    g.rotation.z = -a;
    return g;
  }
  for (let i = 0; i < 12; i++) {
    const g = pivot((i * tau) / 12);
    for (const x of i === 0 ? [-0.041, 0.041] : [0]) {
      box(x, 0.642, 0.077, 0.064, 0.181, 0.052, 0.009, polish, g);
      box(x, 0.642, 0.104, 0.039, 0.151, 0.006, 0.003, lume, g);
    }
  }
  function hand(angle, r, w, z) {
    const g = pivot(angle);
    const shape = new THREE.Shape();
    shape.moveTo(-w * 0.35, -0.027);
    shape.lineTo(-w * 0.5, r * 0.41);
    shape.lineTo(-w * 0.29, r * 0.93);
    shape.lineTo(0, r);
    shape.lineTo(w * 0.29, r * 0.93);
    shape.lineTo(w * 0.5, r * 0.41);
    shape.lineTo(w * 0.35, -0.027);
    shape.closePath();
    mesh(
      new THREE.ExtrudeGeometry(shape, {
        depth: 0.006,
        bevelThickness: 0.006,
        bevelSize: 0.008,
        bevelSegments: 1,
      }),
      polish,
      0,
      0,
      z,
      g,
    );
    box(0, r * 0.533, z + 0.013, w * 0.48, r * 0.68, 0.003, 0.001, lume, g);
  }
  hand(-0.96, 0.441, 0.084, 0.117);
  hand(0.95, 0.623, 0.058, 0.143);
  const second = pivot(3.91);
  box(0, 0.31, 0.172, 0.012, 0.84, 0.009, 0.003, orange, second);
  mesh(new THREE.RingGeometry(0.032, 0.045, 48), orange, 0, -0.149, 0.179, second);
  ring(
    [
      [0.059, 0.157],
      [0.059, 0.183],
      [0.05, 0.19],
      [0, 0.19],
    ],
    polish,
  );
  disc(0.035, 0.191, black);
  disc(0.021, 0.192, orange);

  // Sapphire crystal, blue anti-reflective coating and broad softbox reflection.
  disc(
    0.849,
    0.199,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `
      varying vec2 coord;
      void main(){coord=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
      fragmentShader: `
      varying vec2 coord;
      void main(){
        float line=dot(coord,vec2(-.52,.855));
        float a=smoothstep(.04,1.,line);
        float b=smoothstep(.46,.51,line);
        float c=1.-smoothstep(-.86,-.56,line);
        gl_FragColor=vec4(.71,.81,1.,.14*a+.05*b+.064*c);
      }
    `,
    }),
  );
}
