import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { ELEMENT_NODE, parse, walkSync } from 'ultrahtml';

const root = process.argv[2] ?? 'dist';
const origin = 'https://site.invalid';
const files = new Set();
const pages = new Map();
const references = [];
const failures = [];

function collectStyles(source, css) {
  for (const match of css.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi)) {
    if (!match[2].startsWith('#')) references.push({ source, value: match[2] });
  }
}

for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const file = join(entry.parentPath, entry.name);
  const source = '/' + relative(root, file).split(sep).join('/');
  files.add(source);
  if (source.endsWith('.css')) collectStyles(source, readFileSync(file, 'utf8'));
  if (!source.endsWith('.html')) continue;

  const ids = new Set();
  pages.set(source, ids);
  walkSync(parse(readFileSync(file, 'utf8')), (node) => {
    if (node.type !== ELEMENT_NODE) return;
    const { id, href, src, poster, style, srcset } = node.attributes;
    if (id) ids.add(id);
    if (style) collectStyles(source, style);
    if (node.name === 'style') collectStyles(source, node.children.map(child => child.value).join(''));
    if (href != null) references.push({ source, value: href, link: node.name === 'a' });
    for (const value of [src, poster]) {
      if (value != null) references.push({ source, value });
    }
    if (srcset && !srcset.includes('data:')) {
      for (const item of srcset.split(',')) references.push({ source, value: item.trim().split(/\s+/)[0] });
    }
  });
}

for (const route of ['/', '/projects/', '/gallery/', '/divisions/aerospace-mechanical/', '/divisions/mechatronics/',
  '/divisions/software-ai/', '/divisions/biotech-environmental/']) {
  if (!pages.has(route + 'index.html')) failures.push(`Missing route ${route}`);
}

let links = 0;
let assets = 0;
for (const { source, value, link } of references) {
  try {
    const url = new URL(value, origin + source);
    if (url.origin !== origin) continue;
    if (link) links++;
    else assets++;
    const path = decodeURIComponent(url.pathname);
    const target = files.has(path) ? path : path.replace(/\/?$/, '/index.html');
    if (!value.trim() || !files.has(target)) {
      failures.push(`${source} → ${value} (missing file)`);
    } else if (url.hash && pages.has(target) && !pages.get(target).has(decodeURIComponent(url.hash.slice(1)))) {
      failures.push(`${source} → ${value} (missing fragment in ${target})`);
    }
  } catch {
    failures.push(`${source} → ${value} (invalid URL)`);
  }
}

console.log(`Checked ${pages.size} pages, ${links} internal links and ${assets} asset references.`);
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
}
