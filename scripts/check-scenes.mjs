import assert from 'node:assert/strict';
import { preview } from 'astro';
import { chromium } from 'playwright';

const divisions = {
  aerospace: 'aerospace-mechanical', mechatronics: 'mechatronics',
  software: 'software-ai', biotech: 'biotech-environmental',
};
const server = await preview({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME_BIN, args: ['--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({
    baseURL: 'http://127.0.0.1:' + server.port, viewport: { width: 390, height: 844 },
  });
  const assets = [], errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => {
    const path = new URL(r.url()).pathname;
    if (/scene-viewer|\.glb$/.test(path)) assets.push(path);
  });
  const canvas = page.locator('.scene canvas');
  const svg = page.locator('.scene svg');
  const reset = page.locator('[data-scene-reset]');
  const viewport = page.locator('.scene .viewport');
  const orientation = () => canvas.getAttribute('data-orientation');
  const elapsed = async () => Number(await canvas.getAttribute('data-elapsed'));
  const phases = {
    aerospace: ['Flight mechanics','Automotive dynamics','Gears and reciprocating motion'],
    mechatronics: ['Sensors and control circuits','Electronic actuation','Robotic pick and place'],
    software: ['Software development','API and networking','Language model inference','Infrastructure and testing'],
    biotech: ['Germination','Ecosystem growth','Rainfall and groundwater recharge','Seed dispersal and renewal','Regeneration'],
  };
  async function ready() {
    await viewport.scrollIntoViewIfNeeded();
    await canvas.waitFor({timeout:30000});
    await page.waitForFunction(() => document.querySelector('.scene canvas')?.dataset.playing === 'true');
  }
  const fx = page.locator('#fx');
  const pilot = '/divisions/aerospace-mechanical/';
  async function fallback() {
    await svg.waitFor({ state: 'visible' });
    assert.equal(await canvas.count(), 0);
    assert.equal(await page.locator('.scene input[type=range]').count(), 0);
    assert(await reset.isHidden());
  }
  // Keep the first load below the fold, then interrupt the module itself.
  await page.setViewportSize({ width: 320, height: 180 });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      const context = original.call(this, type, ...args);
      if (type === 'webgl2') window.lastContext = context;
      return context;
    };
  });
  let resume;
  const stalled = new Promise(resolve => { resume = resolve; });
  await page.route('**/scene-viewer*.js', async route => { await stalled; await route.continue(); });
  await page.goto(pilot);
  await page.waitForLoadState('networkidle');
  assert.deepEqual(assets, []);
  const started = page.waitForRequest('**/scene-viewer*.js');
  await page.setViewportSize({ width: 390, height: 844 });
  await viewport.scrollIntoViewIfNeeded();
  await started;
  await fx.click();
  await page.waitForFunction(() => window.lastContext?.isContextLost());
  resume();
  await page.waitForLoadState('networkidle');
  assert(!assets.some(path => path.endsWith('.glb')));
  await page.unroute('**/scene-viewer*.js');
  await page.evaluate(() => localStorage.removeItem('insoc-fx'));
  assets.length = 0;
  console.log('Offscreen gating and teardown during viewer download passed.');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(pilot);
  await fallback();
  assert.deepEqual(assets, []);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await ready();
  assert(assets.some(path => path.includes('scene-viewer')));
  await fx.click();
  await fallback();
  assets.length = 0;
  await page.reload();
  await fallback();
  assert.deepEqual(assets, []);
  await fx.click();
  await ready();
  console.log('Reduced motion, FX toggling and saved preference passed.');

  for (const path of ['/', '/projects/', '/gallery/']) {
    assets.length = 0;
    await page.goto(path);
    assert.deepEqual(assets, []);
  }
  console.log('No viewer or model requests on unrelated pages.');
  for (const [id, slug] of Object.entries(divisions)) {
    assets.length = 0;
    await page.goto('/divisions/' + slug + '/');
    await ready();
    assert.deepEqual(assets.filter(p => p.endsWith('.glb')), ['/models/' + id + '.glb']);
    assert(await svg.isHidden());
    assert.equal(await page.locator('.scene input[type=range]').count(), 0);
    assert(await reset.isVisible());
    const originalView = await orientation();
    const firstTime = await elapsed();
    const first = await canvas.screenshot();
    await canvas.press('ArrowRight');
    const horizontal = await orientation();
    assert.notEqual(horizontal,originalView);
    await canvas.press('ArrowUp');
    const vertical = await orientation();
    assert.notEqual(vertical,horizontal);
    const bounds = await canvas.boundingBox();
    assert(bounds);
    await page.mouse.move(bounds.x+bounds.width*.5,bounds.y+bounds.height*.5);
    await page.mouse.down();
    await page.mouse.move(bounds.x+bounds.width*.72,bounds.y+bounds.height*.73,{steps:7});
    await page.mouse.up();
    assert.notEqual(await orientation(),vertical);
    assert(!first.equals(await canvas.screenshot()));
    await reset.click();
    assert.equal(await orientation(),originalView);
    assert((await elapsed()) >= firstTime);
    await canvas.press('ArrowDown');
    assert.notEqual(await orientation(),originalView);
    await canvas.press('Home');
    assert.equal(await orientation(),originalView);
    const before = await elapsed();
    await page.waitForFunction(t => Number(document.querySelector('.scene canvas')?.dataset.elapsed)>t+.25,before);
    if (id === 'aerospace') {
      await page.locator('footer').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector('.scene canvas')?.dataset.playing === 'false');
      const stopped = await elapsed();
      await page.waitForTimeout(400);
      assert.equal(await elapsed(),stopped);
      await ready();
      await page.waitForFunction(t => Number(document.querySelector('.scene canvas')?.dataset.elapsed)>t+.2,stopped);
      await page.evaluate(() => {
        Object.defineProperty(document,'hidden',{value:true,configurable:true});
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await page.waitForFunction(() => document.querySelector('.scene canvas')?.dataset.playing === 'false');
      const hidden = await elapsed();
      await page.waitForTimeout(400);
      assert.equal(await elapsed(),hidden);
      await page.evaluate(() => {
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await ready();
    }
    // Use the actual clock and verify every phase, including the loop.
    for (const phase of [...phases[id].slice(1),phases[id][0]]) {
      await page.waitForFunction(name => document.querySelector('.scene canvas')?.dataset.phase === name,
        phase,{timeout:45000});
      assert.equal(await page.locator('[data-scene-stage]').textContent(),phase);
    }
    console.log(id, 'passed automatic looping, model isolation and unrestricted inspection.');
  }

  await canvas.evaluate(el => el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await fallback();
  await page.route('**/*.glb', route => route.fulfill({ body: 'unreadable' }));
  await page.goto(pilot);
  await viewport.scrollIntoViewIfNeeded();
  await page.waitForLoadState('networkidle');
  await fallback();
  await page.unroute('**/*.glb');
  console.log('Context loss and invalid model fallback passed.');

  let release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route('**/*.glb', async route => { await pending; await route.continue(); });
  const request = page.waitForRequest('**/*.glb');
  await page.reload();
  await viewport.scrollIntoViewIfNeeded();
  await request;
  await fx.click();
  release();
  await page.waitForLoadState('networkidle');
  await fallback();
  await fx.click();
  await ready();
  console.log('Interrupted load and retry passed.');

  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      return type === 'webgl2' ? null : original.call(this, type, ...args);
    };
  });
  assets.length = 0;
  await page.reload();
  await page.waitForLoadState('networkidle');
  await fallback();
  assert.deepEqual(assets, []);
  assert.deepEqual(errors, []);
  console.log('No-WebGL fallback passed with no scene downloads. No page errors.');
} finally {
  await browser?.close();
  await server.stop();
}
