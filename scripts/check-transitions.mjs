import assert from 'node:assert/strict';
import { preview } from 'astro';
import { chromium, firefox } from 'playwright';

const server = await preview({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
const baseURL = 'http://127.0.0.1:' + server.port;

async function journeys(browser) {
  const page = await browser.newPage({ baseURL, viewport: { width: 1000, height: 850 }, reducedMotion: 'no-preference' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    try {
      if (localStorage.getItem('insoc-fx') === null) localStorage.setItem('insoc-fx', 'on');
    } catch {}
  });
  async function expectMotion(kind) {
    await page.waitForFunction(expected => document.documentElement.dataset.navMotion === expected &&
      ['native','fallback'].includes(document.documentElement.dataset.navAnimated), kind);
    assert.equal(await page.locator('header').evaluate(el => Math.round(el.getBoundingClientRect().top)), 0);
  }
  await page.goto('/#divisions');
  await page.locator('.selectors [href="#software"]').click();
  await page.locator('#software .visit').click();
  await page.waitForURL('/divisions/software-ai/');
  await expectMotion('division');
  await page.locator('header nav [href="/projects/"]').click();
  await page.waitForURL('/projects/');
  await expectMotion('archive');
  await page.locator('header nav [href="/gallery/"]').click();
  await page.waitForURL('/gallery/');
  await expectMotion('gallery');
  await page.locator('footer [href="/"]').click();
  await page.waitForURL('/');
  await expectMotion('home');
  assert(await page.locator('#entrance').isHidden());
  await page.goBack();
  await page.waitForURL('/gallery/');
  await expectMotion('return');
  await page.goForward();
  await page.waitForURL('/');
  await expectMotion('return');
  assert(await page.locator('#entrance').isHidden());

  // Explicit section links retain their real fragment and destination motion.
  for (const id of ['about','divisions','projects','gallery','top']) {
    await page.locator('header [data-section="' + id + '"]').click();
    await page.waitForURL('/#' + id);
    await page.waitForFunction(expected => document.documentElement.dataset.chapterArrival === expected, id, { timeout: 5000 });
    assert.equal(await page.locator('header').evaluate(el => Math.round(el.getBoundingClientRect().top)), 0);
  }
  // A user's motion preference is more important than any navigation effect.
  await page.locator('#fx').click();
  await page.locator('header [data-section="projects"]').click();
  await page.waitForURL('/#projects');
  assert.equal(await page.locator('html').getAttribute('data-chapter-arrival'), null);
  await page.locator('#projects [href="/projects/"]').click();
  await page.waitForURL('/projects/');
  await page.waitForLoadState('load');
  assert.equal(await page.locator('html').getAttribute('data-fx'), 'off');
  assert.equal(await page.locator('html').getAttribute('data-nav-animated'), null);
  assert.equal(await page.locator('html.page-entry').count(), 0);

  await page.locator('#fx').click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('header nav [href="/gallery/"]').click();
  await page.waitForURL('/gallery/');
  await page.waitForLoadState('load');
  assert.equal(await page.locator('html').getAttribute('data-nav-animated'), null);
  assert.equal(await page.locator('html.page-entry').count(), 0);

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload();
  await page.waitForLoadState('load');
  assert.equal(await page.locator('html').getAttribute('data-nav-animated'), null);
  assert.deepEqual(errors, []);
  await page.close();

  const plain = await browser.newPage({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 568 } });
  await plain.goto('/#projects');
  await plain.locator('#projects [href="/projects/"]').click();
  await plain.waitForURL('/projects/');
  assert.equal(await plain.locator('html').getAttribute('data-fx'), 'off');
  assert.equal(await plain.locator('html').getAttribute('data-nav-animated'), null);
  await plain.close();
}

try {
  for (const [name, engine] of [['Chromium', chromium], ['Firefox', firefox]]) {
    const browser = await engine.launch(name === 'Chromium' && process.env.CHROME_BIN ?
      { executablePath: process.env.CHROME_BIN, args: ['--enable-unsafe-swiftshader'] } : {});
    try {
      await journeys(browser);
      console.log(name, 'passed native/fallback navigation, history, section arrivals, FX and reduced motion.');
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.stop();
}
