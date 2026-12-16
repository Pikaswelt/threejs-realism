// Run from the repository root with three, playwright-core and gltf-validator installed.
// Set CHROMIUM to the browser executable. The fixture never contacts a web server.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import validator from 'gltf-validator';

const threeRoot = new URL('../', import.meta.resolve('three'));
const exporter = new URL('../skills/threejs-realism/scripts/export-glb.mjs', import.meta.url);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' });
try {
  const page = await browser.newPage();
  const base = 'http://fixture.test/';
  await page.route('**/*', async route => {
    const url = route.request().url();
    if (url === base) return route.fulfill({ contentType: 'text/html', body: `
      <script type="importmap">{"imports":{
        "three":"/build/three.module.js","three/addons/":"/examples/jsm/"
      }}</script>` });
    if (!url.startsWith(base)) return route.abort();
    const path = url.slice(base.length);
    const file = path === 'export.mjs' ? exporter : new URL(path, threeRoot);
    if (file !== exporter && !file.href.startsWith(threeRoot.href)) return route.abort();
    return route.fulfill({ contentType: 'text/javascript', body: await readFile(file) });
  });
  await page.goto(base);
  const download = page.waitForEvent('download');
  const result = await page.evaluate(async () => {
    const T = await import('three');
    const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
    const { exportGLB, downloadGLB } = await import('/export.mjs');
    const scene = new T.Scene();
    async function rejected() {
      try { await exportGLB(scene); } catch (error) { return error.message; }
      return '';
    }
    const empty = await rejected();
    const shader = new T.Mesh(new T.BoxGeometry(), new T.ShaderMaterial());
    scene.add(shader);
    const unsupported = await rejected();
    shader.visible = false;

    // One metre from base to cap. The small switch marks the front (+Z).
    const lamp = new T.Group();
    lamp.name = 'Lantern';
    scene.add(lamp);
    const metal = new T.MeshStandardMaterial({ color: 0x403931, metalness: 0.72, roughness: 0.38 });
    const stone = new T.MeshStandardMaterial({ color: 0x928e85, roughness: 0.92 });
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffefc9';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#ecdab6';
    for (let x = 0; x < 64; x += 4) ctx.fillRect(x, 0, 1, 64);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    const paper = new T.MeshStandardMaterial({ map, emissive: 0xffaa52, emissiveIntensity: 0.5 });
    function box(name, w, h, d, x, y, z, material) {
      const part = new T.Mesh(new T.BoxGeometry(w, h, d), material);
      if (!material.map) part.geometry.deleteAttribute('uv');
      part.name = name;
      part.position.set(x, y, z);
      lamp.add(part);
      return part;
    }
    box('Base', .36, .12, .36, 0, .06, 0, stone);
    box('Plinth', .30, .04, .30, 0, .14, 0, metal);
    box('Paper', .22, .76, .22, 0, .54, 0, paper);
    for (const x of [-.12, .12]) for (const z of [-.12, .12]) {
      box('Post_' + lamp.children.length, .02, .76, .02, x, .54, z, metal);
    }
    for (const y of [.35, .73]) box('Rail_' + lamp.children.length, .24, .012, .24, 0, y, 0, metal);
    box('Cap', .34, .05, .34, 0, .945, 0, metal);
    box('Crown', .26, .03, .26, 0, .985, 0, metal);
    const button = box('Switch', .033, .02, .01, 0, .14, .155, metal);
    scene.position.x = 2;
    const transformed = await rejected();
    scene.position.x = 0;
    const blob = await exportGLB(scene);
    const reload = async file => new GLTFLoader().parseAsync(await file.arrayBuffer(), '');
    const model = (await reload(blob)).scene;
    const size = new T.Box3().setFromObject(model).getSize(new T.Vector3()).toArray();
    const press = new T.VectorKeyframeTrack(button.name + '.position', [0, .2, .4],
      [0, .14, .155, 0, .14, .151, 0, .14, .155]);
    const clip = new T.AnimationClip('Press', .4, [press]);
    const animation = await reload(await exportGLB(scene, [clip]));
    const mixer = new T.AnimationMixer(animation.scene);
    mixer.clipAction(animation.animations[0]).play();
    mixer.update(.2);
    const pressedZ = animation.scene.getObjectByName('Switch').position.z;
    downloadGLB(blob, 'lantern.glb');
    return { empty, unsupported, transformed, size, pressedZ, count: model.getObjectByName('Lantern').children.length,
      texture: model.getObjectByName('Paper').material.map.image.width,
      clip: animation.animations[0].name, hidden: model.children.length };
  });
  assert.match(result.empty, /No visible meshes/);
  assert.match(result.unsupported, /PBR material/);
  assert.match(result.transformed, /identity transform/);
  assert.equal(result.count, 12);
  assert.equal(result.texture, 64);
  assert.equal(result.hidden, 1);
  assert.equal(result.clip, 'Press');
  assert.ok(Math.abs(result.pressedZ - .151) < 1e-5);
  result.size.forEach((v, i) => assert.ok(Math.abs(v - [.36, 1, .36][i]) < 1e-5));
  const file = await download;
  assert.equal(file.suggestedFilename(), 'lantern.glb');
  const bytes = await readFile(await file.path());
  const { issues } = await validator.validateBytes(new Uint8Array(bytes));
  assert.equal(issues.numErrors + issues.numWarnings, 0, JSON.stringify(issues.messages));
  if (process.argv.includes('--write-sample')) await writeFile('docs/lantern.glb', bytes);
  console.log({ ...result, bytes: bytes.length, issues });
} finally {
  await browser.close();
}
