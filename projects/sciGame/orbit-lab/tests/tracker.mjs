// Run from the workspace with: node orbit-lab/tests/tracker.mjs
// Exercise the actual module, worker, local wasm, card SVGs and HTMLVideoElement
// without network access, an OS camera permission or a physical printout.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';

const base = 'https://localhost/';
const browser = await chromium.launch({
  ...(process.env.CHROME_BIN ? {executablePath: process.env.CHROME_BIN} : {channel: 'chrome'}),
  headless: true, args: ['--disable-background-networking', '--no-first-run']
});
try {
  const page = await browser.newPage();
  const external = [], errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.context().route('**/*', async route => {
    const url = route.request().url();
    if (!url.startsWith(base)) {
      external.push(url);
      return route.abort();
    }
    const path = url.slice(base.length);
    if (!path) return route.fulfill({contentType: 'text/html', body: '<video muted playsinline></video>'});
    if (!/^(cards\/(sun|earth|moon)\.svg|resources\.js|tracker\.js|qr-worker\.js|vendor\/zxing\/(share\.js|reader\/index\.js|zxing_reader\.wasm))$/.test(path))
      return route.fulfill({status: 404});
    const type = {js:'text/javascript', svg:'image/svg+xml', wasm:'application/octet-stream'};
    return route.fulfill({
      body: await readFile(new URL('../web/' + path, import.meta.url)),
      contentType: type[path.split('.').at(-1)]
    });
  });
  await page.goto(base);
  const result = await page.evaluate(async () => {
    const {createTracker} = await import('./tracker.js');
    const images = await Promise.all(['sun', 'earth', 'moon'].map(async id => {
      const image = new Image();
      image.src = './cards/' + id + '.svg';
      await image.decode();
      return image;
    }));
    const canvas = document.createElement('canvas');
    const w = canvas.width = 1280, h = canvas.height = 720;
    const ctx = canvas.getContext('2d');
    const video = document.querySelector('video');
    const check = (test, message) => {if (!test) throw Error(message)};
    const draw = (angle, covered = false, x = 640) => {
      ctx.fillStyle = '#d1bf9c';
      ctx.fillRect(0, 0, w, h);
      function card(image, x, y, degrees) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(degrees * Math.PI / 180);
        ctx.drawImage(image, -100, -100, 200, 200);
        ctx.restore();
      }
      card(images[0], 205, 410, -18);
      card(images[1], x, 345, angle);
      card(images[2], 1090, 200, 34);
      if (covered) {
        ctx.fillStyle = '#c08864';
        ctx.fillRect(x-29, 233, 80, 240);
      }
    };
    video.srcObject = canvas.captureStream(30);
    draw(0);
    await video.play();
    if (!video.videoWidth) await new Promise(resolve => video.onloadeddata = resolve);
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    let frames = 0, state, failure;
    const tracker = createTracker(video, marks => {state = marks; frames++}, e => {failure = e});
    async function until(predicate, note) {
      const start = performance.now();
      while (!predicate()) {
        if (failure) throw failure;
        if (performance.now() - start > 3000) throw Error(note + ' ' + JSON.stringify(state));
        await wait(10);
      }
    }
    const diff = (mark, angle) => {
      const delta = mark.angle - (angle - 90) * Math.PI/180;
      return Math.abs(Math.atan2(Math.sin(delta), Math.cos(delta))) * 180 / Math.PI;
    };
    await tracker.start();
    await until(() => state?.sun && state?.earth && state?.moon, 'missing cards');
    for (const [name, x, y, degrees] of [['sun',205,410,-18],['earth',640,345,0],['moon',1090,200,34]]) {
      const mark = state[name];
      check(Math.abs(mark.x * w - x) < 3 && Math.abs(mark.y * h - y) < 3, name + ' center');
      check(Math.abs(mark.size * w - 112) < 3, name + ' black square width');
      check(diff(mark, degrees) < 2, name + ' orientation');
    }
    let previous = state.earth.angle, maxAngleError = 0, maxDrift = 0;
    for (const direction of [1, -1]) {
      for (let n = 1; n <= 24; n++) {
        const angle = direction * n * 15;
        draw(angle);
        await until(() => !state.earth.age && diff(state.earth, angle) < 2, 'angle ' + angle);
        const mark = state.earth;
        check(Math.abs(mark.angle - previous) < .35, 'rotation wrapped the long way');
        check(!state.sun.age && !state.moon.age, 'other cards lost');
        maxAngleError = Math.max(maxAngleError, diff(mark, angle));
        maxDrift = Math.max(maxDrift, Math.hypot(mark.x * w - 640, mark.y * h - 345));
        previous = mark.angle;
      }
    }
    const before = state.earth;
    draw(180, true, 785);
    await until(() => state.earth.age >= 800, 'masked pose age');
    check(state.earth.angle === before.angle && state.earth.x === before.x, 'held card moved');
    check(!state.sun.age && !state.moon.age, 'other cards frozen');
    draw(180, false, 785);
    await until(() => state.earth.age === 0, 'unmask');
    check(diff(state.earth, 180) < 2 && Math.abs(state.earth.x * w - 785) < 3, 'old pose blended on reacquisition');
    tracker.stop();
    const stopped = frames;
    await wait(140);
    check(stopped === frames, 'updates after stop');
    const pending = tracker.start();
    tracker.stop();
    check(await pending.then(() => false, e => e.name === 'AbortError'), 'cancelled startup');
    await tracker.start();
    await until(() => frames > stopped, 'restart');
    tracker.stop();
    for (const track of video.srcObject.getTracks()) track.stop();
    return {frames, maxAngleError, maxDrift};
  });
  assert.deepEqual(external, []);
  assert.deepEqual(errors, []);
  console.log('QR tracker · 3 cards, 48 rotated poses, occlusion, reacquisition, stop and restart', result);
} finally {
  await browser.close();
}
