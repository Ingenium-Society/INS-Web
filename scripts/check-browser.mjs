import assert from 'node:assert/strict';
import { preview } from 'astro';
import { firefox } from 'playwright';

const divisions = new Map([
  ['aerospace', 'aerospace-mechanical'],
  ['mechatronics', 'mechatronics'],
  ['software', 'software-ai'],
  ['biotech', 'biotech-environmental'],
]);
const sizes = [
  [320, 568], [390, 844], [641, 900], [768, 1024], [769, 1024], [844, 390],
  [1366, 768], [1440, 900], [1920, 1080], [1280, 310], [1440, 1400],
];
const errors = [];

async function openPage(browser, baseURL, options = {}) {
  const page = await browser.newPage({ baseURL, hasTouch: true, reducedMotion: 'reduce', ...options });
  page.setDefaultTimeout(8000);
  page.setDefaultNavigationTimeout(20000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('response', response => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  page.on('requestfailed', request => {
    const reason = request.failure()?.errorText;
    // Firefox cancels background icon fetches on rapid navigation.
    // This exact icon is verified independently before the journeys.
    if (reason === 'NS_BINDING_ABORTED' && request.url() === favicon) return;
    errors.push(`${reason} ${request.url()}`);
  });
  return page;
}

async function checkWidths(page) {
  await page.evaluate(async () => { await document.fonts.ready; });
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, page.url());
    const aligned = await page.locator('header').evaluate(header => {
      const row = header.querySelector('nav').getBoundingClientRect();
      const fx = header.querySelector('#fx').getBoundingClientRect();
      const links = Array.from(header.querySelectorAll('nav a'), link => link.getBoundingClientRect());
      return links.length === 5 && links.every(link => link.height >= 44 && link.top === links[0].top)
        && (matchMedia('(max-width: 38rem)').matches ? fx.bottom <= row.top :
          fx.top < row.bottom && fx.bottom > row.top);
    });
    assert(aligned, `Header misaligned at ${width}px on ${page.url()}`);
  }
}

async function checkEntrance(page) {
  const doors = page.locator('#entrance');
  const fx = page.getByRole('switch');
  // Freeze before navigation so a busy browser cannot finish the intro
  // while the test is waiting for assets. Advance real animation frames.
  const now = Date.now();
  await page.clock.install({ time: now });
  await page.clock.pauseAt(now + 60_000);
  const start = async () => {
    await page.goto('/');
    await page.locator('#entrance[data-playing]:visible').waitFor();
    await page.clock.runFor(320);
    assert(await doors.isVisible());
  };
  await start();
  await page.clock.runFor(2000);
  await doors.waitFor({ state: 'hidden' });
  await start();
  await page.keyboard.press('Escape');
  await doors.waitFor({ state: 'hidden' });
  await start();
  await page.getByRole('button', { name: 'Skip intro' }).tap();
  await doors.waitFor({ state: 'hidden' });
  assert.equal(await fx.getAttribute('aria-checked'), 'true');
  await start();
  await fx.click();
  await doors.waitFor({ state: 'hidden' });
  await page.clock.resume();
  await page.reload();
  assert.equal(await fx.getAttribute('aria-checked'), 'false');
  await page.goto('/divisions/software-ai/');
  assert.equal(await fx.getAttribute('aria-checked'), 'false');
  const webgl = await page.evaluate(() => {
    const context = document.createElement('canvas').getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(context);
  });
  await fx.click();
  // Let the on-demand viewer finish before navigating away. The scene
  // suite separately interrupts the module and model downloads.
  await page.locator(webgl ? '.scene canvas' : '.scene svg').waitFor({ timeout: 30000 });
  await page.goto('/#divisions');
  assert(await doors.isHidden());
  // Switch off in the same task as the selection, before the turn can finish.
  const turning = await page.evaluate(() => {
    document.querySelector('.selectors [href="#biotech"]').click();
    document.querySelector('.selectors [href="#software"]').click();
    const active = document.querySelector('.cube').getAnimations().length;
    document.querySelector('#fx').click();
    return active;
  });
  assert.equal(turning, 1);
  assert.equal(await page.locator('.cube').evaluate(el => el.getAnimations().length), 0);
  assert(await page.locator('#software .visit').isVisible());
  assert.equal(await fx.getAttribute('aria-checked'), 'false');
  await page.close();
  console.log('Passed entrance, Escape, touch skip, FX cancellation and saved choice.');
}

async function checkJourneys(page) {
  const downloads = [];
  page.on('request', request => {
    if (/\/timeline[.-]|scene-viewer[.-]|\.glb|\/three[.-]/.test(request.url())) downloads.push(request.url());
  });
  await page.goto('/');
  assert.equal(await page.locator('html').getAttribute('data-fx'), 'off');
  assert(await page.locator('#entrance').isHidden());
  assert(await page.locator('.hero .emblem').isVisible());
  await checkWidths(page);
  await page.locator('a[href="#divisions"]').press('Enter');

  const stage = page.getByRole('group', { name: 'Division cube' });
  const transform = () => page.locator('.cube').evaluate(el => el.style.transform);
  const home = await transform();
  // Dispatch without invoking real browser history shortcuts during this check.
  for (const target of [stage, page.locator('.selectors a').first()]) {
    assert(await target.evaluate(el => ['altKey', 'metaKey', 'ctrlKey'].every(key =>
      el.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'ArrowRight', [key]: true, cancelable: true, bubbles: true,
      })))));
  }
  assert.equal(await transform(), home);
  await stage.press('Shift+ArrowDown');
  const fine = await transform();
  assert.notEqual(fine, home);
  await stage.press('Home');
  await stage.press('ArrowDown');
  assert.notEqual(await transform(), fine);
  assert.notEqual(await transform(), home);
  await stage.press('Home');
  assert.equal(await transform(), home);
  const { x, y, width, height } = await stage.boundingBox();
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width / 2 + 30, y + height / 2 + 45, { steps: 5 });
  await page.mouse.up();
  assert.notEqual(await transform(), home);
  await page.getByRole('button', { name: 'Reset view' }).tap();
  assert.equal(await transform(), home);

  for (const [id, slug] of divisions) {
    const path = '/divisions/' + slug + '/';
    await page.locator(`.selectors [href="#${id}"]`).tap();
    const link = page.locator('#division-preview article:visible a.visit');
    assert.equal(await link.getAttribute('href'), path);
    const orientation = await transform();
    await link.press('Enter');
    await page.waitForURL(path);
    await checkWidths(page);
    const index = [...divisions.keys()].indexOf(id);
    const other = [...divisions.keys()][(index + 2) % divisions.size];
    const marker = page.locator('#explorer .location');
    const leader = page.locator('.leader line');
    const label = await page.locator(`.selectors [href="#${id}"]`).innerText();
    assert.equal(await marker.innerText(), 'You are here · ' + label);
    assert.equal(await page.locator(`[data-face="${index}"] .pin`).count(), 1);
    assert.equal(await page.locator('#division-preview .visit:visible').count(), 0);
    assert.equal(await transform(), orientation);
    await page.locator(`.selectors [href="#${other}"]`).tap();
    assert.equal(await link.getAttribute('href'), '/divisions/' + divisions.get(other) + '/');
    assert.equal(new URL(page.url()).pathname, path);
    assert.equal(await marker.innerText(), 'You are here · ' + label);
    assert.equal(await leader.getAttribute('visibility'), 'hidden');
    await page.locator('.reset').press('Enter');
    assert.equal(await transform(), orientation);
    assert.equal(await leader.getAttribute('visibility'), 'visible');
    assert(await page.locator(`#division-preview #${id}`).isVisible());
    assert(await page.locator('.scene svg').isVisible());
    assert.equal(await page.locator('.scene input[type=range]').count(), 0);
    assert(await page.locator('[data-scene-reset]').isHidden());
    await page.goBack();
    await page.waitForURL('/#' + id);
    assert.equal(await link.getAttribute('href'), path);
    await page.goto(path);
    await page.locator('.brand').tap();
    await page.waitForURL('/#' + id);
    await page.locator('header [data-section="divisions"][aria-current]').waitFor();
    assert(await page.locator('#entrance').isHidden());
    assert.equal(await transform(), orientation);
    assert.equal(await link.getAttribute('href'), path);
    await page.goBack();
    await page.waitForURL(path);
    await page.locator('.back').tap();
    await page.waitForURL('/#' + id);
    await page.reload();
    assert.equal(await link.getAttribute('href'), path);
    assert.equal(await transform(), orientation);
  }
  assert.deepEqual(downloads, []);
  await page.close();
  console.log('Passed reduced motion, free cube, location markers, brand returns, Back and reload.');
}

async function checkSections(page) {
  const active = async id => {
    await page.locator(`header [data-section="${id}"][aria-current="location"]`).waitFor();
    assert.equal(await page.locator('header nav [aria-current]').count(), 1);
    assert(Math.abs((await page.locator('header').boundingBox()).y) <= 1);
  };
  await page.goto('/#top');
  await page.evaluate(async () => { await document.fonts.ready; });
  // Scroll independently of the links. The previous fragment must not pin the highlight.
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction(() => {
      const bar = document.querySelector('header').getBoundingClientRect();
      const style = getComputedStyle(document.documentElement);
      return style.scrollSnapType.startsWith('y') && Math.abs(parseFloat(style.scrollPaddingTop) - bar.height) < 1
        && [...document.querySelectorAll('main > section')].every(section =>
          section.offsetHeight >= innerHeight - bar.height - 1 && getComputedStyle(section).scrollSnapAlign === 'start');
    });
    for (const id of ['about', 'divisions', 'projects', 'gallery', 'projects', 'divisions', 'about', 'top']) {
      await page.locator('#' + id).evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
      await active(id);
      assert.equal(new URL(page.url()).hash, '#top');
      if (id === 'gallery') {
        const bottom = await page.locator('footer').evaluate(footer => {
          footer.scrollIntoView({ block: 'end', behavior: 'instant' });
          return footer.getBoundingClientRect().bottom;
        });
        assert(Math.abs(bottom - height) <= 1, `Unreachable footer at ${width}×${height}`);
        await active('gallery');
      }
    }
  }
  // Stopping just short of the next boundary should invoke native proximity snap.
  await page.evaluate(() => scrollBy(0, document.querySelector('.hero').offsetHeight - 12));
  await active('about');
  await page.waitForFunction(() => Math.abs(document.querySelector('#about').getBoundingClientRect().top -
    document.querySelector('header').getBoundingClientRect().bottom) <= 1);
  await page.evaluate(() => scrollTo(0, 0));
  await active('top');
  console.log('Passed native snap, bidirectional tracking and footer access at', sizes.length, 'sizes.');
  // Measure actual motion. A transient CSS preference can disappear before
  // the browser starts scrolling to the fragment.
  await page.evaluate(() => {
    window.positions = [];
    window.addEventListener('scroll', () => window.positions.push(scrollY));
  });
  await page.locator('header [data-section="gallery"]').press('Enter');
  await page.waitForURL('/#gallery');
  await active('gallery');
  assert(await page.evaluate(() => window.positions.some(y => y > 2 && y < scrollY - 2)));
  // Turn FX off during the return trip. It should finish at Home immediately.
  await page.evaluate(() => {
    const start = scrollY;
    function interrupt() {
      if (scrollY >= start - 2) return;
      window.removeEventListener('scroll', interrupt);
      const before = scrollY;
      document.getElementById('fx').click();
      requestAnimationFrame(() => { window.stopped = [before, scrollY]; });
    }
    window.addEventListener('scroll', interrupt);
    document.querySelector('header [data-section="top"]').click();
  });
  const stopped = await (await page.waitForFunction(() => window.stopped)).jsonValue();
  assert(stopped[0] > 2 && stopped[1] <= 1, JSON.stringify(stopped));
  await active('top');
  await page.evaluate(() => { window.positions = []; });
  await page.locator('header [data-section="about"]').tap();
  await page.waitForURL('/#about');
  await active('about');
  assert(await page.evaluate(() => window.positions.every(y => y <= 1 || Math.abs(y - scrollY) <= 1)));
  const header = await page.locator('header').boundingBox();
  assert(Math.abs((await page.locator('#about').boundingBox()).y - header.height) <= 1);
  await page.goBack();
  await page.waitForURL('/#top');
  await active('top');
  await page.goto('/#software');
  await page.reload();
  await active('divisions');
  assert(await page.locator('#software .visit').isVisible());
  await page.close();
  console.log('Passed sticky section tracking in both directions, native anchors, Back and FX preferences.');
}

async function checkProjects(page) {
  await page.goto('/');
  await page.locator('.hero [href="/projects/"]').press('Enter');
  await page.waitForURL('/projects/');
  assert.equal(await page.locator('h1').innerText(), 'Projects');
  assert(await page.locator('header [href="/projects/"][aria-current="page"]').isVisible());
  await checkWidths(page);
  await page.goBack();
  await page.waitForURL('/');
  await page.setViewportSize({ width: 320, height: 568 });
  const ids = ['top', 'about', 'divisions', 'projects', 'gallery'];
  assert.deepEqual(await page.locator('header nav a').evaluateAll(links =>
    links.map(link => link.getAttribute('href'))), ids.map(id => '/#' + id));
  await page.locator('header [href="/#gallery"]').tap();
  await page.waitForURL('/#gallery');
  await page.locator('#gallery [href="/gallery/"]').tap();
  await page.waitForURL('/gallery/');
  assert(await page.locator('header [href="/gallery/"][aria-current="page"]').isVisible());
  await checkWidths(page);
  await page.locator('main .back').press('Enter');
  await page.waitForURL('/#gallery');
  await page.locator('header [href="/#projects"]').tap();
  await page.waitForURL('/#projects');
  await page.locator('#projects [href="/projects/"]').tap();
  await page.waitForURL('/projects/');
  await page.reload();
  const archive = page.locator('.archive-empty');
  if (await archive.count()) {
    assert(await archive.isVisible());
    assert.equal(await page.locator('main a[href^="/divisions/"]').count(), 0);
    await archive.getByRole('link', {name: 'Explore our divisions'}).tap();
    await page.waitForURL('/#divisions');
    await page.goBack();
  } else {
    await page.locator('main a:not(.back)').first().tap();
    await page.waitForURL(/\/projects\/[^/]+\/$/);
    await page.locator('main .back').tap();
  }
  await page.waitForURL('/projects/');
  await page.locator('header [href="/gallery/"]').tap();
  await page.waitForURL('/gallery/');
  await page.reload();
  await page.locator('main .back').press('Enter');
  await page.waitForURL('/projects/');
  const homeLink = page.getByRole('link', { name: 'Back to Home', exact: true });
  await homeLink.tap();
  await page.waitForURL('/');
  assert.equal(await page.locator('footer [href="#top"]').innerText(), 'Back to top ↑');
  assert.equal(await page.locator('footer .back').count(), 0);
  assert.equal(await page.locator('footer a').count(), 1);
  await page.goBack();
  await page.waitForURL('/projects/');
  await page.close();
  console.log('Passed Projects and Gallery keyboard and touch navigation, reload and Back.');
}

async function checkStatic(page) {
  await page.goto('/');
  assert(await page.locator('#fx').isHidden());
  assert.equal(await page.locator('article:visible .visit').count(), 4);
  for (const [id, slug] of divisions) {
    await page.locator('#' + id + ' .visit').click();
    await page.waitForURL('/divisions/' + slug + '/');
    assert(await page.locator('.scene svg').isVisible());
    assert.equal(await page.locator('.scene input[type=range]').count(), 0);
    assert(await page.locator('[data-scene-reset]').isHidden());
    assert.equal(await page.locator('#division-preview .visit:visible').count(), 3);
    assert.equal(await page.locator('.brand').getAttribute('href'), '/#' + id);
    await page.locator('.back').click();
    await page.waitForURL('/#' + id);
  }
  await page.locator('header [href="/#projects"]').click();
  await page.waitForURL('/#projects');
  assert.equal(await page.locator('header nav [aria-current]').count(), 0);
  await page.locator('#projects [href="/projects/"]').click();
  await page.waitForURL('/projects/');
  assert(await page.locator('main a').first().isVisible());
  if (await page.locator('.archive-empty').count()) {
    await page.getByRole('link', {name: 'Explore our divisions'}).click();
    await page.waitForURL('/#divisions');
    await page.goBack();
    await page.waitForURL('/projects/');
  }
  await page.locator('header [href="/gallery/"]').click();
  await page.waitForURL('/gallery/');
  await page.locator('main [href="/#gallery"]').click();
  await page.waitForURL('/#gallery');
  await page.close();
  console.log('Passed all four journeys and project and gallery navigation without JavaScript.');
}

const server = await preview({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
const baseURL = 'http://127.0.0.1:' + server.port;
const favicon = baseURL + '/logo/favicon.png';
let browser;
try {
  const icon = await fetch(favicon);
  assert.equal(icon.status, 200);
  assert.equal(icon.headers.get('content-type'), 'image/png');
  assert((await icon.arrayBuffer()).byteLength > 0);
  browser = await firefox.launch();
  console.log('Firefox', browser.version());
  await checkEntrance(await openPage(browser, baseURL, { reducedMotion: 'no-preference' }));
  await checkJourneys(await openPage(browser, baseURL));
  await checkSections(await openPage(browser, baseURL, { reducedMotion: 'no-preference' }));
  await checkProjects(await openPage(browser, baseURL));
  await checkStatic(await openPage(browser, baseURL, { javaScriptEnabled: false, viewport: { width: 320, height: 568 } }));
  assert.deepEqual(errors, []);
  console.log('No browser or network errors.');
} finally {
  await Promise.all([browser?.close(), server.stop()]);
}
