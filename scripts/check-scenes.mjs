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
  const input = page.locator('#scene-control');
  const fx = page.locator('#fx');
  const pilot = '/divisions/aerospace-mechanical/';
  async function fallback() {
    await svg.waitFor({ state: 'visible' });
    assert.equal(await canvas.count(), 0);
    const before = await input.inputValue();
    await input.press(before === '0' ? 'ArrowRight' : 'ArrowLeft');
    assert.notEqual(await input.inputValue(), before);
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
  await canvas.waitFor();
  assert(assets.some(path => path.includes('scene-viewer')));
  await fx.click();
  await fallback();
  assets.length = 0;
  await page.reload();
  await fallback();
  assert.deepEqual(assets, []);
  await fx.click();
  await canvas.waitFor();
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
    await canvas.waitFor();
    assert.deepEqual(assets.filter(p => p.endsWith('.glb')), ['/models/' + id + '.glb']);
    assert(await svg.isHidden());
    await input.press('Home');
    if (id === 'software') assert.equal(await svg.locator('#code').textContent(), '');
    const first = await canvas.screenshot();
    // A complete turn would render the same heading as zero.
    await input.press(id === 'aerospace' ? 'PageUp' : 'End');
    assert(!first.equals(await canvas.screenshot()));
    if (id === 'software') {
      await fx.click();
      await svg.waitFor();
      assert.match(await svg.locator('#code').textContent(), /print\("Average",result\)/);
      await input.press('Home');
      assert.equal(await svg.locator('#code').textContent(), '');
      await input.press('PageUp');
      assert.match(await svg.locator('#code').textContent(), /^# Sensor/);
      await fx.click();
      await canvas.waitFor();
    }
    await canvas.press('ArrowRight');
    assert.equal(await canvas.getAttribute('aria-valuenow'), '10');
    await canvas.press('Home');
    assert.equal(await canvas.getAttribute('aria-valuenow'), '0');
    console.log(id, 'passed model isolation and slider rendering.');
  }

  await canvas.evaluate(el => el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await fallback();
  await page.route('**/*.glb', route => route.fulfill({ body: 'unreadable' }));
  await page.goto(pilot);
  await page.waitForLoadState('networkidle');
  await fallback();
  await page.unroute('**/*.glb');
  console.log('Context loss and invalid model fallback passed.');

  let release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route('**/*.glb', async route => { await pending; await route.continue(); });
  const request = page.waitForRequest('**/*.glb');
  await page.reload();
  await request;
  await fx.click();
  release();
  await page.waitForLoadState('networkidle');
  await fallback();
  await fx.click();
  await canvas.waitFor();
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
