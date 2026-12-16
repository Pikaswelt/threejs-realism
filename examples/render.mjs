import { chromium } from 'playwright-core';
import { readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const shots = ['evening', 'morning', 'atacama', 'greenhouse', 'watch'];
const [choice = 'all', pixels = '1600', output = tmpdir()] = process.argv.slice(2);
const width = Number(pixels);
const height = Math.round((width * 9) / 16);
if (choice !== 'all' && !shots.includes(choice)) throw Error('Unknown shot');
const threeRoot = new URL('../', import.meta.resolve('three'));
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  for (const name of choice === 'all' ? shots : [choice]) {
    const page = await browser.newPage({ viewport: { width, height } });
    const base = 'http://gallery.test/';
    let failed = false;
    page.on('console', (message) => {
      if (message.type() === 'error') failed = true;
      console.log(message.text());
    });
    await page.route('**/*', async (route) => {
      const url = route.request().url();
      if (url === base)
        return route.fulfill({
          contentType: 'text/html',
          body: `
        <style>body{margin:0}canvas{display:block}</style>
        <script type="importmap">{"imports":{
          "three":"/build/three.module.js","three/addons/":"/examples/jsm/"
        }}</script>`,
        });
      if (!url.startsWith(base)) return route.abort();
      const path = url.slice(base.length);
      const file =
        path === 'shot.mjs'
          ? new URL('./' + (['evening', 'morning'].includes(name) ? 'alley' : name) + '.mjs', import.meta.url)
          : new URL(path, threeRoot);
      if (path !== 'shot.mjs' && !file.href.startsWith(threeRoot.href)) return route.abort();
      return route.fulfill({ contentType: 'text/javascript', body: await readFile(file) });
    });
    await page.goto(base);
    const image = await page.evaluate(
      async ({ width, height, name }) => {
        const T = await import('three');
        const build = (await import('/shot.mjs')).default;
        const scene = new T.Scene();
        const camera = new T.PerspectiveCamera(45, width / height, 0.05, 1000);
        const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
        renderer.setSize(width, height);
        renderer.toneMapping = T.ACESFilmicToneMapping;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = T.PCFShadowMap;
        document.body.append(renderer.domElement);
        await build({ renderer, scene, camera, width, height, name });
        camera.updateProjectionMatrix();
        renderer.render(scene, camera);
        return renderer.domElement.toDataURL('image/png').split(',')[1];
      },
      { width, height, name },
    );
    if (failed || !image) throw Error('Render failed: ' + name);
    const path = join(output, name + '.png');
    await writeFile(path, Buffer.from(image, 'base64'));
    console.log(path);
    await page.close();
  }
} finally {
  await browser.close();
}
