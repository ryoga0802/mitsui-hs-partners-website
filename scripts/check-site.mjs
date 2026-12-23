import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const slugs = ['business', 'company', 'compliance', 'news', 'recruit', 'achievements', 'blog', 'message'];
const documents = ['index.html', ...slugs.map(slug => `${slug}/index.html`), 'design-options/index.html'];
let references = 0;
for (const relative of documents) {
  const file = path.join(root, relative);
  const html = fs.readFileSync(file, 'utf8');
  assert.match(html, /<body class="dark-page/);
  assert.equal([...html.matchAll(/<h1\b/g)].length, 1, `${relative}: must have one h1`);
  assert.equal([...html.matchAll(/<link data-body-font\b/g)].length, 1, `${relative}: expected one body font request`);
  assert.doesNotMatch(html, /data-coming-soon|proposal-route-bar|class="light-page"/);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length, `${relative}: duplicate id`);
  for (const [, value] of html.matchAll(/(?:href|src|poster)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|tel:|data:)/.test(value)) continue;
    const url = new URL(value, `https://site.invalid/${relative}`);
    let target = path.join(root, decodeURIComponent(url.pathname));
    assert(fs.existsSync(target), `${relative}: missing ${value}`);
    if (fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
    assert(fs.existsSync(target), `${relative}: missing index for ${value}`);
    if (url.hash) {
      const contents = fs.readFileSync(target, 'utf8');
      assert(contents.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), `${relative}: missing anchor ${value}`);
    }
    references++;
  }
  if (relative !== 'index.html' && !relative.startsWith('design-options/')) {
    const slug = relative.split('/')[0];
    assert.match(html, new RegExp(`href="../${slug}/" aria-current="page"`));
    assert(html.includes('class="breadcrumb"'), `${relative}: missing breadcrumbs`);
    assert(html.includes(`masthead--${slug}`), `${relative}: missing page-specific composition`);
    assert(html.includes('css/editorial.css'), `${relative}: missing editorial stylesheet`);
    assert(html.includes('assets/images/editorial/'), `${relative}: missing generated photography`);
  }
}
for (const script of ['js/main.js', 'scripts/build-pages.mjs', 'scripts/build-design-options.mjs', 'scripts/editorial-home.mjs', 'scripts/editorial-layouts.mjs', 'scripts/reading-layout.mjs', 'scripts/watch-cases.mjs', 'scripts/journal-posts.mjs', 'scripts/preview-server.mjs']) execFileSync(process.execPath, ['--check', path.join(root, script)]);
for (const mask of ['ms', 'business-panels', 'business-diamonds', 'business-ribbons']) {
  const svg = fs.readFileSync(path.join(root, `assets/masks/${mask}.svg`), 'utf8');
  assert.match(svg, /<svg\b/);
  assert.match(svg, /viewBox="0 0 \d+ \d+"/);
}
const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const hero = home.match(/<section class="editorial-hero"[\s\S]*?<\/section>/)?.[0] ?? '';
assert.match(hero, /<img [^>]+watch-hero\.webp[^>]+fetchpriority="high"/, 'Prioritize the opening photograph');
assert.doesNotMatch(hero, /<video|hero-motion-toggle/, 'The opening should not download or control a video');
for (const [, attrs] of home.matchAll(/<video\b([^>]*)>/g)) {
  assert.match(attrs, /preload="none"/, 'Do not preload below-the-fold video');
  assert.match(attrs, /data-masked-video/);
}
const review = fs.readFileSync(path.join(root, 'design-options/index.html'), 'utf8');
for (const option of ['panels', 'diamonds', 'ribbons']) {
  assert(review.includes(`business-visual=${option}#business-visual`), `Missing preview link: ${option}`);
}
JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
const casesPage = fs.readFileSync(path.join(root, 'achievements/index.html'), 'utf8');
assert.equal([...casesPage.matchAll(/data-category="purchase"/g)].length, 2);
assert.equal([...casesPage.matchAll(/data-category="sale"/g)].length, 2);
assert.doesNotMatch(casesPage, /nagoya-store|office-relocation|department-popup/);
const prompts = JSON.parse(fs.readFileSync(path.join(root, 'assets/images/editorial/prompts.json'), 'utf8'));
assert.equal(prompts.images.length, 8);
for (const photo of prompts.images) assert(fs.existsSync(path.join(root, 'assets/images/editorial', photo.file)));
const journal = fs.readFileSync(path.join(root, 'blog/index.html'), 'utf8');
assert.equal([...journal.matchAll(/data-category="daily"/g)].length, 9);
const dates = [...journal.matchAll(/<time datetime="([^"]+)"/g)].map(match => match[1]);
assert.equal(dates.length, 12);
assert.deepEqual(dates, [...dates].sort().reverse(), 'Journal must be in date order');
assert(journal.includes('data-month'), 'Journal must provide month filtering');
console.log(`PASS: ${documents.length} pages; ${references} local assets, links and anchors; unique headings and IDs; active navigation; JavaScript syntax.`);
