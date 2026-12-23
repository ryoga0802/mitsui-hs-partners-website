import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { watchCases } from './watch-cases.mjs';
import { dailyNotes } from './journal-posts.mjs';
import { readingHtml } from './reading-layout.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const img = (name, alt, eager = false) => `<img src="assets/images/editorial/${name}.webp" alt="${alt}（AI生成イメージ）" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} />`;
const title = (en, jp, href = '', label = '詳しく見る') => `<div class="home-section-head"><div><h2 lang="en"><span>${en[0]}</span>${en.slice(1)}</h2><p>${jp}</p></div>${href ? `<a class="editorial-link" href="${href}">${label}</a>` : ''}</div>`;

export function buildEditorialHome() {
  const file = path.join(root, 'index.html');
  let home = fs.readFileSync(file, 'utf8');
  const businessVisual = home.match(/<!-- business visual start -->[\s\S]*?<!-- business visual end -->/)?.[0];
  const newsMark = home.match(/<figure class="news-video-mark[^\"]*"[\s\S]*?<\/figure>/)?.[0];
  const newsList = home.match(/<ul class="article-list">[\s\S]*?<\/ul>/)?.[0];
  const form = home.match(/<form class="reveal"[\s\S]*?<\/form>/)?.[0];
  if (!businessVisual || !newsMark || !newsList || !form) throw new Error('Homepage content required for editorial layout was not found');

  const dailyArchive = `<section class="home-daily-notes" id="daily-notes"><div><h3>Daily Notes</h3><p>日々のこと</p><a class="editorial-link" href="blog/?category=daily#journal-articles">過去の記事を見る</a></div><ul>${dailyNotes.slice(0,4).map(post => `<li><a href="blog/#${post.id}"><time datetime="${post.date}">${post.date.replaceAll('-', '.')}</time><span>${post.title}</span></a></li>`).join('')}</ul></section>`;

  const main = `<main id="top">
    <section class="editorial-hero" aria-labelledby="home-title">
      <div class="hero-watch" aria-hidden="true">
        <img src="assets/images/editorial/watch-hero.webp" alt="" width="1672" height="941" fetchpriority="high" />
        <svg viewBox="0 0 100 100" fill="none" focusable="false">
          <path pathLength="1" d="M50 1 99 50 50 99 1 50Z" />
          <path pathLength="1" d="M50 94 6 50 50 6 94 50Z" />
        </svg>
      </div>
      <div class="editorial-hero-copy"><p class="hero-brand-line">MITSUI H&amp;S PARTNERS</p><h1 id="home-title"><span>未来の自分の</span><br /><span>パートナーに。</span></h1><p class="hero-company">株式会社Mitsui H&amp;S Partners</p></div>
      <div class="hero-bottom"><p>モノの価値を、人の想いとともに。</p><a href="#about">私たちについて<svg width="18" height="24" viewBox="0 0 18 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M9 1v21m-7-7 7 7 7-7" /></svg></a>
      </div>
    </section>

    <section class="home-section home-intro" id="about"><div class="editorial-wrap">${title('About Us', '私たちについて')}<div class="home-intro-grid"><div><h3>価値をつなぐ。<br />信用を積み重ねる。</h3><p class="home-equation">「誠実な査定」×「確かな販路」</p><div class="home-copy"><p>モノの価値を正しく見極め、正しく次の持ち主へつなぐ。リユースという仕事の本質は「信用」だと私たちは考えます。</p><p>一つひとつの取引に向き合う誠実な査定と、国内外に築いた確かな販路。その二つを土台に、お客様とともに歩んでいきます。</p></div><a class="editorial-link" href="company/">会社概要を見る</a></div>${businessVisual}</div></div></section>

    <section class="home-photo-story editorial-wrap"><figure><div class="story-photo">${img('company-space', '落ち着いた相談空間')}</div><figcaption>写真は仮の空間イメージです。</figcaption></figure><div><p class="editorial-eyebrow">A place for conversation.</p><h2>まずは、<br />お話を聞くことから。</h2><p>大切なお品物のこと。<br />これからの暮らしのこと。<br />その背景にも、丁寧に向き合います。</p></div></section>

    <section class="home-section"><div class="editorial-wrap">${title('Our Business', '三つの事業', 'business/', 'すべての事業を見る')}<div class="home-business-grid">${[
      ['trust-vintage', 'watch-appraisal', 'Trust vintage', 'ブランド品・時計買取', '品物の状態と市場の動向を見極め、納得につながる査定をお届けします。'],
      ['trust-retail-lab', 'watch-retail', 'Trust Retail Lab', 'リテール研究・EC販売', '相場の研究と販売を通じて、モノがもう一度輝く場所へつなぎます。'],
      ['trust-life', 'journal-desk', 'Trust Life', '遺品整理・ライフサポート', '暮らしの節目に寄り添い、大切な品々を次へつなぐお手伝いを目指します。'],
    ].map(([id, image, en, jp, text]) => `<a class="home-business-card" href="business/#${id}"><figure>${img(image, jp)}</figure><div><h3>${en}</h3><p class="business-jp">${jp}</p><p class="home-copy">${text}</p><span class="editorial-link">事業について</span></div></a>`).join('')}</div></div></section>

    <section class="home-section home-journal"><div class="editorial-wrap">${title('Journal', '私たちの仕事と日常', 'blog/', '社員ブログを見る')}<p class="editorial-meta">現在の記事は確認用サンプルです。</p><div class="home-journal-grid"><a href="blog/#watch-appraisal"><figure>${img('journal-desk', '時計とノート')}</figure><p class="editorial-meta">仕事を知る / 2026.06.20</p><h3>査定の現場から。<br />一本の時計に向き合うということ。</h3></a><a href="blog/#future-of-reuse"><figure>${img('watch-appraisal', '一つひとつの状態を確かめる査定')}</figure><p class="editorial-meta">リユースのこと / 2026.05.15</p><h3>リユースのこれからと、<br />私たちの役割。</h3></a></div>${dailyArchive}<div class="journal-secondary journal-related"><a href="blog/#life-support"><span>仕事を知る</span>遺品整理のご相談で大切にしていること</a></div></div></section>

    <section class="home-section home-news" id="news"><div class="editorial-wrap"><div class="home-news-grid"><div>${title('News', '会社の最新情報')}${newsMark}<a class="editorial-link" href="news/">すべてのお知らせを見る</a></div>${newsList}</div></div></section>

    <section class="home-section home-works"><div class="editorial-wrap">${title('Watch Stories', '時計の買取・販売事例', 'achievements/', 'すべての事例を見る')}<p class="editorial-meta">実際の取引情報ではなく、事例紹介のサンプルです。</p><div class="home-cases">${[watchCases[0], watchCases[2]].map(w => `<a href="achievements/#${w.id}"><figure><img src="assets/images/${w.image}" alt="${w.label}のAI生成イメージ" loading="lazy" /></figure><p class="editorial-meta">${w.label}</p><h3>${w.title}</h3></a>`).join('')}</div></div></section>

    <section class="home-section"><div class="editorial-wrap home-destinations"><a href="message/"><figure>${img('president-portrait', '仮の代表者ポートレート。実際の代表者ではありません')}</figure><span class="editorial-eyebrow">Top Message</span><h2>一つひとつの取引が、<br />会社の信用をつくる。</h2><p class="editorial-link">社長メッセージ</p></a><a href="recruit/"><figure>${img('careers-team', '一緒に仕事を考える架空のスタッフ')}</figure><span class="editorial-eyebrow">Careers</span><h2>人を想う仕事を、<br />ともに。</h2><p class="editorial-link">採用情報</p></a></div></section>

    <section class="home-section home-foundation"><div class="editorial-wrap">${title('Our Foundation', '信頼の土台')}<div class="foundation-links"><a href="company/"><h3>Company</h3><p>会社概要・基本情報</p></a><a href="compliance/"><h3>Integrity</h3><p>誠実な取引への考え方</p></a></div></div></section>

    <section class="home-section contact" id="contact"><div class="editorial-wrap home-contact-grid"><div>${title('Contact', 'お問い合わせ')}<p class="home-copy">買取のご相談、法人のお取引、採用について。<br />こちらのフォームからお問い合わせいただけます。</p><p class="editorial-meta">本フォームはデモのため、入力内容は送信されません。</p></div>${form}</div></section>
  </main>`;
  home = home.replace(/<main id="top">[\s\S]*?<\/main>/, main);
  home = home.replace('<body class="dark-page">', '<body class="dark-page editorial-site home-page">');
  if (!home.includes('css/editorial.css')) home = home.replace('<script src="js/main.js"', '<link rel="stylesheet" href="css/editorial.css" />\n    <script src="js/main.js"');
  fs.writeFileSync(file, readingHtml(home).replace(/[ \t]+$/gm, ''));
}
