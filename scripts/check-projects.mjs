import assert from 'node:assert/strict';
import { readdirSync, rmSync } from 'node:fs';
import { assertPrivate, privateSite, story } from './private-site.mjs';

const { local, cleanup, build, save, media, keep, page, links } = privateSite();
const routes = ['aerospace-mechanical', 'software-ai', 'mechatronics', 'biotech-environmental'];
const storyURL = '/projects/' + story.slug + '/';

function checkListings(populated) {
  links();
  assert.deepEqual(readdirSync(local('dist/projects')).sort(), populated ? ['index.html', story.slug] : ['index.html']);
  const index = page('projects');
  const count = html => html.split('href="' + storyURL + '"').length - 1;
  assert.equal(count(page('/')), populated ? 1 : 0);
  assert.equal(page('/').includes('No project stories'), !populated);
  assert.equal(count(index), populated ? 1 : 0);
  assert.equal(index.includes('No project stories'), !populated);
  const home = page('/');
  for (const kind of ['design', 'build', 'testing']) {
    assert.equal(home.includes('data-document="' + kind + '"'), !populated);
  }
  assert.equal(index.includes('id="archive-heading"'), !populated);
  if (!populated) {
    assert.match(index, /href="\/#divisions"[^>]*>Explore our divisions/);
    assert(!/class="[^"]*division-tile/.test(index));
    assert(!/class="[^"]*division-tile/.test(home));
  }
  for (const slug of routes) {
    const path = '/divisions/' + slug + '/';
    const participant = populated && ['aerospace-mechanical', 'software-ai'].includes(slug);
    assert.equal(count(page(path)), participant ? 1 : 0, path);
    assert.equal(index.includes('href="' + path + '"'), participant, path);
    if (populated) assert.equal(page(storyURL).includes('href="' + path + '"'), participant, path);
  }
}

try {
  build();
  checkListings(false);
  console.log('Passed decorative document placeholders and intentional project archive empty state.');
  media();
  save('projects', story);
  build();
  checkListings(true);
  const html = page(storyURL);
  for (const copy of [story.title, story.summary, story.credits, story.cover.alt]) assert(html.includes(copy));
  console.log('Passed one story linked from the index and exactly two divisions.');
  assert.match(html, /First observation.*First diagram.*Second observation.*Final recording/s);
  assert.match(html, /&lt;b&gt;two&lt;\/b&gt;/);
  assert.match(html, /<track[^>]*src="\/blue.vtt"/);
  console.log('Passed ordered text, escaped copy, image and captioned video.');
  keep();

  save('projects', story, 'duplicate');
  build(/Filename must match the unique lowercase project slug/);
  rmSync(local('src/content/projects', 'duplicate.json'));
  console.log('Rejected duplicate project slug.');
  for (const [label, changes, error] of [
    ['unknown division', { divisions: ['aerospace', 'space'] }, /divisions/],
    ['duplicate division', { divisions: ['software', 'software'] }, /List each division only once/],
    ['empty division list', { divisions: [] }, /divisions/],
    ['empty cover alt', { cover: { ...story.cover, alt: ' ' } }, /alt/],
    ['missing file', { cover: { ...story.cover, src: '/absent.svg' } }, /existing local media/],
    ['unsafe media path', { cover: { ...story.cover, src: '/../public/diagram.svg' } }, /existing local media/],
    ['empty story', { sections: [] }, /sections/],
    ['invalid section', { sections: [{ type: 'unknown' }] }, /sections/],
    ['missing captions', { sections: [{ ...story.sections.at(-1), captions: undefined }] }, /captions/],
  ]) {
    save('projects', { ...story, ...changes });
    build(error);
    console.log('Rejected', label);
  }
} finally {
  cleanup();
}

assertPrivate([storyURL]);
