import assert from 'node:assert/strict';
import { readdirSync, rmSync, writeFileSync } from 'node:fs';
import { firefox } from 'playwright';
import { checkPreviews } from './check-previews.mjs';
import { assertPrivate, privateSite, story } from './private-site.mjs';

const { local, cleanup, build, save, media, keep, page, links } = privateSite();
const frames = ['teal', 'indigo', 'sienna', 'purple', 'steelblue'].map((color, i) => ({
  type: 'image', src: `/private-${color}.svg`, alt: `Circle on ${color}`, caption: `Synthetic frame ${i + 1}`,
}));
const projects = [story, ...['second', 'third'].map((label, i) => ({
  ...story, slug: 'private-' + label, title: 'Private ' + label + ' project',
  cover: { src: frames[i].src, alt: frames[i].alt },
}))];
const album = {
  slug: 'private-album',
  title: 'Private album',
  date: '2024-02-29',
  cover: { src: frames[0].src, alt: frames[0].alt },
  sections: [
    story.sections[0], ...frames.slice(0, 3), story.sections.at(-1),
    { ...frames[3], caption: 'Synthetic frame 4. ' + 'Long caption for scrolling. '.repeat(30) },
  ],
  relatedProjects: [projects[1].slug, story.slug],
};
const albums = [album, ...frames.slice(1).map(({ src, alt }, i) => ({
  slug: 'private-album-' + (i + 1),
  title: i === 0 ? 'Private album with ' + 'a-very-long-title'.repeat(5) : 'Private album ' + (i + 1),
  date: ['2024-02-28', '2024-02-29', '2023-12-31', '2024-01-01'][i],
  cover: { src, alt },
  sections: i === 0 ? [story.sections.at(-1)] : [frames[i + 1]],
}))];

let browser;
async function checkAlbums(count) {
  build();
  links();
  const expected = albums.slice(0, count).map(entry => entry.slug);
  assert.deepEqual(readdirSync(local('dist/gallery')).sort(), ['index.html', ...expected].sort());
  console.log('Passed album routes for', count, 'entries.');
  // The first and third fixtures share a date. The slug breaks that tie.
  const order = [0, 2, 1, 4, 3].filter(index => index < count);
  const albumPaths = order.map(index => '/gallery/' + albums[index].slug + '/');
  const projectPaths = count ? projects.map(item => '/projects/' + item.slug + '/') : [];
  await checkPreviews(browser, local('dist'), albumPaths, projectPaths);
}

try {
  browser = await firefox.launch();
  await checkAlbums(0);
  media();
  for (const [index, { src }] of frames.entries()) {
    const [w, h] = index % 2 ? [400, 600] : [800, 450];
    const color = src.slice(9, -4);
    writeFileSync(local('public', src), `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
      <rect width="100%" height="100%" fill="${color}"/><circle cx="50%" cy="50%" r="120" fill="gold"/>
    </svg>`);
  }
  for (const project of projects) save('projects', project);
  for (const [index, entry] of albums.entries()) {
    save('events', entry);
    if ([0, 1, albums.length - 1].includes(index)) await checkAlbums(index + 1);
  }
  const html = page('gallery/' + album.slug);
  assert.match(html, /datetime="2024-02-29".*29 February 2024/s);
  assert.match(html, /First observation.*Synthetic frame 1.*Synthetic frame 2.*Synthetic frame 3.*Final recording.*Synthetic frame 4/s);
  assert.match(html, /&lt;b&gt;two&lt;\/b&gt;/);
  assert.match(html, /<track[^>]*src="\/blue.vtt"/);
  assert.match(html, /href="\/projects\/private-second\/".*href="\/projects\/private-collaboration\/"/s);
  assert(!page('gallery/' + albums[1].slug).includes('Related projects'));
  console.log('Passed calendar date, ordered media, escaped text, video captions and project references.');
  keep();

  save('events', album, 'duplicate');
  build(/Filename must match the unique lowercase event slug/);
  rmSync(local('src/content/events/duplicate.json'));
  console.log('Rejected duplicate event slug.');
  for (const [label, changes, error] of [
    ['broken reference', { relatedProjects: ['missing-project'] }, /references unknown project missing-project/],
    ['duplicate reference', { relatedProjects: [story.slug, story.slug] }, /List each related project only once/],
    ['invalid date', { date: '2023-02-29' }, /date/],
    ['empty title', { title: ' ' }, /title/],
    ['missing cover', { cover: { ...album.cover, src: '/absent.svg' } }, /existing local media/],
    ['empty alt', { sections: [{ ...frames[0], alt: ' ' }] }, /alt/],
    ['text only', { sections: [story.sections[0]] }, /Include a photo or video/],
    ['missing captions', { sections: [{ ...story.sections.at(-1), captions: undefined }] }, /captions/],
  ]) {
    save('events', { ...album, ...changes });
    build(error);
    console.log('Rejected', label);
  }
} finally {
  cleanup();
  await browser?.close();
}

assertPrivate([
  ...projects.map(({ slug }) => '/projects/' + slug),
  ...albums.map(({ slug }) => '/gallery/' + slug),
  ...frames.map(({ src }) => src),
]);
