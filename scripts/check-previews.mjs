import assert from 'node:assert/strict';
import { preview } from 'astro';

const hrefs = locator => locator.evaluateAll(links => links.map(link => link.getAttribute('href')));

// Use pointer capture and the browser's real post-drag click, not synthetic pointer events.
async function dragLeft(page, surface) {
  await surface.scrollIntoViewIfNeeded();
  const box = await surface.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 100, y + 3, { steps: 8 });
  await page.mouse.up();
}

async function folder(page, projects) {
  await page.goto('/#projects');
  const toggle = page.locator('.folder button');
  const sheets = page.locator('a.sheet');
  const story = page.locator('#projects article:visible a');
  assert.deepEqual(await hrefs(page.locator('#projects article a')), projects);
  const documents = page.locator('.folder .document-sheet');
  assert.equal(await documents.count(), projects.length ? 0 : 3);
  assert.equal(await sheets.count(), projects.length);
  if (!projects.length) {
    assert.deepEqual(await documents.evaluateAll(items => items.map(item => item.dataset.document)), ['design','build','testing']);
    assert.equal(await page.locator('.folder [href], .folder .document-sheet[tabindex]').count(), 0);
    assert.equal(await page.locator('.folder .document-sheet[aria-hidden="true"]').count(), 3);
  }
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
  await toggle.press('Escape');
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
  await toggle.press('Space');
  if (projects.length) {
    await sheets.nth(1).tap();
    assert.equal(await story.getAttribute('href'), projects[1]);
    await sheets.nth(2).press('Enter');
    assert.equal(await story.getAttribute('href'), projects[2]);
  }
  await toggle.tap();
  await page.locator('#fx').click();
  assert(await toggle.isHidden());
  assert.equal(await page.locator('.flap').evaluate(el => el.getAnimations().length), 0);
  if (projects.length) {
    await sheets.first().tap();
    await story.press('Enter');
    await page.waitForURL(projects[0]);
  } else {
    assert.equal(await documents.count(), 3);
    assert.equal(await page.locator('#projects[data-closed]').count(), 0);
    await page.locator('#projects [href="/projects/"]').tap();
    await page.waitForURL('/projects/');
    assert(await page.locator('.archive-empty').isVisible());
    assert.equal(await page.locator('main a[href^="/divisions/"]').count(), 0);
    await page.getByRole('link', {name:'Explore our divisions'}).tap();
    await page.waitForURL('/#divisions');
  }
  await page.locator('#fx').click();
}

async function carousel(page, albums) {
  await page.goto('/#gallery');
  const ring = page.locator('.ring');
  const active = ring.locator('.frame[aria-current] .picture');
  const counter = page.locator('.counter');
  const count = albums.length || 5;
  assert.deepEqual(await hrefs(ring.locator('a')), albums);
  assert.equal(await ring.locator('.frame').count(), count);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), page.viewportSize().width);
  if (count === 1) {
    assert.equal(await page.locator('#gallery .controls').count(), 0);
  } else {
    const next = page.locator('#gallery .next');
    assert.match(await ring.evaluate(el => getComputedStyle(el).touchAction), /pan-y/);
    await next.tap();
    assert.equal(await counter.innerText(), `2 / ${count}`);
    await next.press('ArrowLeft');
    assert.equal(await counter.innerText(), `1 / ${count}`);
    await dragLeft(page, active);
    assert.equal(await counter.innerText(), `2 / ${count}`);
    assert.equal(new URL(page.url()).hash, '#gallery');
    await page.locator('#fx').click();
    assert.equal(await ring.locator('.picture:visible').count(), 1);
    assert.equal(await ring.evaluate(el => el.getAnimations({ subtree: true }).length), 0);
    await page.locator('#gallery .previous').click();
    assert.equal(await counter.innerText(), `1 / ${count}`);
  }
  if (albums.length) {
    await active.tap();
    await page.waitForURL(albums[0]);
  }
}

async function lightbox(page) {
  const trigger = page.locator('[data-photo]').first();
  const dialog = page.getByRole('dialog');
  const caption = dialog.locator('figcaption');
  await trigger.press('Enter');
  assert.equal(await caption.innerText(), 'Synthetic frame 1');
  await page.keyboard.press('ArrowRight');
  assert.equal(await caption.innerText(), 'Synthetic frame 2');
  await dragLeft(page, dialog.locator('img'));
  assert.equal(await caption.innerText(), 'Synthetic frame 3');
  await dialog.locator('.next').tap();
  await dialog.locator('figcaption[tabindex="0"]').waitFor();
  await caption.press('ArrowDown');
  assert(await caption.evaluate(el => el.scrollTop > 0));
  await dialog.locator('.previous').click();
  assert.equal(await caption.innerText(), 'Synthetic frame 3');
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await page.waitForFunction(() => document.activeElement === document.querySelector('[data-photo]'));
  await trigger.tap();
  await dialog.locator('.close').tap();
  await dialog.waitFor({ state: 'hidden' });
}

export async function checkPreviews(browser, outDir, albums, projects) {
  const server = await preview({ outDir, server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
  const options = { baseURL: 'http://127.0.0.1:' + server.port, hasTouch: true, viewport: { width: 390, height: 844 } };
  const errors = [];
  try {
    const page = await browser.newPage(options);
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400) errors.push(response.url());
    });
    if (!albums.length || albums.length === 5) await folder(page, projects);
    await carousel(page, albums);
    if (albums.length === 5) await lightbox(page);
    await page.goto('/gallery/');
    assert.deepEqual(await hrefs(page.locator('a.cover')), albums);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), options.viewport.width);
    await page.close();
    if (albums.length === 5) {
      const plain = await browser.newPage({ ...options, javaScriptEnabled: false });
      await plain.goto('/');
      assert.deepEqual(await hrefs(plain.locator('#projects article a:visible')), projects);
      assert.deepEqual(await hrefs(plain.locator('.frame:visible')), albums);
      await plain.goto(albums[0]);
      assert.equal(await plain.locator('[data-photo]:visible').count(), 4);
      assert.equal(await plain.locator('[data-photo]').first().getAttribute('href'), '/private-teal.svg');
      assert(await plain.locator('video[controls]').isVisible());
      await plain.close();
    }
    assert.deepEqual(errors, []);
    console.log('Firefox passed homepage previews and gallery for', albums.length, 'albums.');
  } finally {
    await server.stop();
  }
}
