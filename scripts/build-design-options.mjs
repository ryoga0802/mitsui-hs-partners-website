import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readingHtml } from './reading-layout.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const options = [
  { key: 'panels', label: 'A', title: 'ステップパネル', description: '角丸の縦長パネルに段差をつけ、三つの事業が並び立つ構成。すっきりとした印象です。' },
  { key: 'diamonds', label: 'B', title: 'ダイヤモンド', description: 'ひし形を上に二つ、下に一つ。形同士を離し、中央に余白をつくった構成です。' },
  { key: 'ribbons', label: 'C', title: 'スラントリボン', description: '斜めの帯を三段に重ねた構成。事業名と説明を読みやすく、流れのある印象に。' },
];
const businesses = [
  ['trust-vintage', 'Trust vintage', 'ブランド品・時計買取'],
  ['trust-retail-lab', 'Trust Retail Lab', 'リテール研究・EC販売'],
  ['trust-life', 'Trust Life', '遺品整理・ライフサポート'],
];

function diagram(key, prefix, hidden = false) {
  const mask = fs.readFileSync(path.join(root, 'assets/masks', `business-${key}.svg`), 'utf8');
  const outlines = mask.replace(/<svg[^>]*>/, '<svg class="diagram-lines" viewBox="0 0 600 520" aria-hidden="true" focusable="false">').replace('fill="white"', 'fill="none"');
  return `<div class="business-diagram business-diagram--${key}" data-layout="${key}"${hidden ? ' hidden' : ''}>
    <video class="diagram-motion" muted playsinline preload="none" data-poster="${prefix}assets/images/poster-diagram.webp" data-masked-video data-playback-rate="0.72" data-loop-delay="1000" aria-hidden="true"><source src="${prefix}assets/wave.mp4" type="video/mp4" /></video>
    ${outlines}
    ${businesses.map(([id, name, service]) => `<a class="diagram-link" href="${prefix}business/#${id}"><span class="diagram-caption"><span class="diagram-name">${name}</span><span class="diagram-service"><span>${service.replace('・', '・</span><span>')}</span></span></span></a>`).join('\n    ')}
  </div>`;
}

export function buildDesignOptions() {
  const homeFile = path.join(root, 'index.html');
  let home = fs.readFileSync(homeFile, 'utf8');
  const startMark = '<!-- business visual start -->';
  const endMark = '<!-- business visual end -->';
  const visual = `${startMark}<div class="business-visual-review" id="business-visual"><div data-business-options aria-label="三つの事業紹介">${options.map(option => diagram(option.key, '', option.key !== 'diamonds')).join('')}</div></div>${endMark}`;
  if (home.includes(startMark)) {
    home = home.slice(0, home.indexOf(startMark)) + visual + home.slice(home.indexOf(endMark) + endMark.length);
  } else {
    const start = home.indexOf('<div class="video-geometry reveal"');
    if (start === -1) throw new Error('Original business visual was not found');
    const end = home.indexOf('</div>', start) + 6;
    home = home.slice(0, start) + visual + home.slice(end);
  }
  if (!home.includes('css/design-options.css')) home = home.replace('<script src="js/main.js"', '<link rel="stylesheet" href="css/design-options.css" />\n    <script src="js/main.js"');
  if (!home.includes('id="news"')) home = home.replace(/<section class="section section-washi">(\s*<div class="container news-layout">)/, '<section class="section section-washi" id="news">$1');
  fs.writeFileSync(homeFile, home);

  const prefixLinks = html => html.replace(/(href|src|poster)="(?!https?:|#|data:)([^"]+)"/g, '$1="../$2"');
  const head = prefixLinks(home.match(/<head>([\s\S]*?)<\/head>/)[1])
    .replace(/<title>[\s\S]*?<\/title>/, '<title>3事業のデザイン比較｜Mitsui H&amp;S Partners</title>')
    .replace(/<meta name="description"[^>]*>/, '<meta name="description" content="3事業の図の形と配置を3つの候補で比較できます。" /><meta name="robots" content="noindex" />');
  const header = prefixLinks(home.match(/<header class="site-header"[\s\S]*?<\/header>/)[0]);
  const footer = prefixLinks(home.match(/<footer>[\s\S]*?<\/footer>/)[0]);
  const comparison = `<!doctype html><html lang="ja"><head>${head}</head><body class="dark-page design-review">
    <a class="skip-link" href="#main">本文へ移動</a>${header}
    <main id="main"><div class="design-review-wrap"><div class="design-review-heading"><div><p class="design-review-kicker">Three ways to connect.</p><h1>3事業の、三つの見せ方。</h1><p class="design-review-intro">形と並べ方を変えた3案です。各案のボタンから、トップページに置いた状態もご覧いただけます。</p></div><a class="design-review-back" href="../index.html#business-visual">トップページに戻る</a></div>
    <div class="design-options-grid">${options.map(option => `<section class="design-option"><div><span class="design-option-label">Option ${option.label}</span><h2>${option.title}</h2><p>${option.description}</p></div>${diagram(option.key, '../')}<a class="design-option-preview" href="../index.html?business-visual=${option.key}#business-visual">${option.label}案をトップで見る</a></section>`).join('')}</div>
    <section class="design-review-ms"><div><h2>V → MS</h2><p>お知らせ欄の背景も、MとSの形に変更しました。これまでと同じ動画を文字の中に映し、動きのある表現を残しています。</p><a class="text-link" href="../index.html#news">お知らせ欄で確認する</a></div><figure class="news-video-mark"><div><video muted playsinline preload="none" data-poster="../assets/images/poster-diagram.webp" data-masked-video data-playback-rate="0.72" data-loop-delay="1000" aria-label="MS型の動画グラフィック"><source src="../assets/wave.mp4" type="video/mp4" /></video></div><figcaption>お知らせ欄の新しい背景</figcaption></figure></section></div></main>${footer}<div class="toast" role="status" aria-live="polite" data-toast></div>
    </body></html>\n`;
  fs.mkdirSync(path.join(root, 'design-options'), { recursive: true });
  fs.writeFileSync(path.join(root, 'design-options/index.html'), readingHtml(comparison));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildDesignOptions();
  console.log('Built three business visual options and MS preview.');
}
