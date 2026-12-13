import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

export const story = {
  slug: 'private-collaboration',
  title: 'Private collaboration',
  summary: 'A synthetic story for local verification.',
  divisions: ['aerospace', 'software'],
  credits: 'Fixture authors',
  cover: { src: '/diagram.svg', alt: 'Blue rectangle' },
  sections: [
    { type: 'text', heading: 'First observation', body: 'Compare <b>two</b> samples.' },
    { type: 'image', src: '/diagram.svg', alt: 'Blue rectangle', caption: 'First diagram' },
    { type: 'text', heading: 'Second observation', body: 'Check the result.' },
    { type: 'video', src: '/blue.webm', poster: '/diagram.svg', caption: 'Final recording', captions: '/blue.vtt' },
  ],
};

// Exercise real loaders and routes without importing either production collection.
export function privateSite() {
  const root = mkdtempSync(join(tmpdir(), 'ins-content-check-'));
  const local = (...parts) => join(root, ...parts);
  const cleanup = () => rmSync(root, { recursive: true, force: true });
  try {
    for (const name of ['package.json', 'tsconfig.json', 'src', 'public']) {
      cpSync(name, local(name), { recursive: true, filter: path => resolve(path) !== resolve('src/content') });
    }
    for (const collection of ['projects', 'events']) mkdirSync(local('src/content', collection), { recursive: true });
    // Keep each temporary build's Astro and Vite caches private.
    mkdirSync(local('node_modules'));
    for (const name of ['astro', 'animejs', 'three']) {
      symlinkSync(resolve('node_modules', name), local('node_modules', name), 'junction');
    }
  } catch (error) {
    cleanup();
    throw error;
  }

  function build(expectedError) {
    const result = spawnSync(process.execPath, [resolve('node_modules/astro/bin/astro.mjs'), 'build'], {
      cwd: root, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' },
    });
    if (result.error) throw result.error;
    const log = result.stdout + result.stderr;
    assert.equal(result.status, expectedError ? 1 : 0, log);
    if (expectedError) assert.match(log, expectedError);
  }

  function save(collection, data, file = data.slug) {
    writeFileSync(local('src/content', collection, file + '.json'), JSON.stringify(data));
  }

  function media() {
    writeFileSync(local('public/diagram.svg'), '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="240"><rect width="100%" height="100%" fill="blue"/></svg>');
    writeFileSync(local('public/blue.vtt'), 'WEBVTT\n\n00:00.000 --> 00:01.000\nBlue frame\n');
    // One silent 160×90 blue frame encoded as VP8, with no external encoder needed.
    writeFileSync(local('public/blue.webm'), Buffer.from('GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwH/////////EU2bdKtNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHNTbuMU6uEElTDZ1OsggEa7AEAAAAAAABoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmpyrXsYMPQkBNgI1MYXZmNjMuMTYuMTAwV0GNTGF2ZjYzLjE2LjEwMBZUrmvIrgEAAAAAAAA/14EBc8WILn/IhOiqnhacgQAitZyDdW5kiIEAhoVWX1ZQOIOBASPjg4Q7msoA4JCwgaC6gVqagQJVsIRVuYEBElTDZ9hzc6BjwIBnyJpFo4dFTkNPREVSRIeNTGF2ZjYzLjE2LjEwMHNzsmPAi2PFiC5/yIToqp4WZ8ihRaOHRU5DT0RFUkSHlExhdmM2My4yNC4xMDAgbGlidnB4H0O2ddzngQCj14EAAIDwBQCdASqgAFoAAEcIhYWImYSIAgICdaoD+AIGmhak569GXiOevRl4jnr0ZeI569GXiOevRl4jlAD+/00S//xKp/Eqn8Sqf/Eqn/0Yfww/hh/eEA==', 'base64'));
  }

  function keep() {
    if (!process.argv.includes('--keep')) return;
    const preview = mkdtempSync(join(tmpdir(), 'ins-private-preview-'));
    cpSync(local('dist'), preview, { recursive: true });
    console.log('Saved private output to', preview);
  }

  const page = path => readFileSync(local('dist', path, 'index.html'), 'utf8');
  const links = () => execFileSync(process.execPath, ['scripts/check-links.mjs', local('dist')], { stdio: 'inherit' });
  return { local, cleanup, build, save, media, keep, page, links };
}

export function assertPrivate(paths) {
  for (const path of [...paths, '/diagram.svg', '/blue.vtt', '/blue.webm']) {
    assert(!existsSync(join('dist', path)), 'Private fixture found in real build: ' + path);
  }
}
