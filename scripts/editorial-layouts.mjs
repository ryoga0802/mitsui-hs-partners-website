// Eight page compositions share typography, but intentionally have different openings.
export const editorialAssets = {
  'biz-trust-vintage_c3da8c25.png': 'editorial/watch-appraisal.webp',
  'biz-retail-lab_537be947.png': 'editorial/watch-retail.webp',
  'biz-trust-life_96530969.png': 'editorial/journal-desk.webp',
  'office-interior_f7e0e96c.png': 'editorial/company-space.webp',
  'hero-corporate_5385ef0b.png': 'editorial/company-space.webp',
  'banner-office-white_6230cf07.png': 'editorial/company-space.webp',
  'banner-handshake_078c2a92.png': 'editorial/compliance-detail.webp',
  'banner-recruit_04a37a58.png': 'editorial/careers-team.webp',
  'ceo-portrait_e30aa7bf.png': 'editorial/president-portrait.webp',
  'appraisal-desk_8e555556.png': 'editorial/watch-appraisal.webp',
  'store-front_d976b37d.png': 'editorial/watch-retail.webp',
  'popup-event_f7ad5dfa.png': 'editorial/watch-retail.webp',
};
const src = name => `../assets/images/editorial/${name}.webp`;
const photo = (name, alt, className = '', eager = false) => `<img class="${className}" src="${src(name)}" alt="${alt}（AI生成イメージ）" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} />`;
const title = page => `<div class="editorial-title"><p class="masthead-en" lang="en"><span>${page.en[0]}</span>${page.en.slice(1)}</p><h1 id="page-title">${page.title}</h1></div>`;
const lead = page => `<p class="masthead-lead">${page.lead}</p>`;
const breadcrumb = page => `<nav class="editorial-breadcrumb" aria-label="パンくずリスト"><ol class="breadcrumb"><li><a href="../index.html">Home</a></li><li aria-current="page">${page.title}</li></ol></nav>`;

export function editorialMasthead(page) {
  const open = `<section class="editorial-masthead masthead--${page.slug}" aria-labelledby="page-title"><div class="page-wrap">${breadcrumb(page)}`;
  const end = '</div></section>';
  switch (page.slug) {
    case 'business': return open + `<div class="editorial-heading-row">${title(page)}${lead(page)}</div><nav class="business-photo-index" aria-label="事業別に読む">${[
      ['trust-vintage', 'watch-appraisal', 'Trust vintage', 'ブランド品・時計買取'],
      ['trust-retail-lab', 'watch-retail', 'Trust Retail Lab', 'リテール研究・EC販売'],
      ['trust-life', 'journal-desk', 'Trust Life', '遺品整理・ライフサポート'],
    ].map(([id, image, name, jp], index) => `<a href="#${id}">${photo(image, jp, '', index === 0)}<span>${name}<small>${jp}</small></span></a>`).join('')}</nav>` + end;
    case 'company': return open + `<div class="company-opening"><div>${title(page)}<p class="opening-phrase">信用を、<br />ともにつくる。</p>${lead(page)}</div><figure>${photo('company-space', '会社の空間', '', true)}<figcaption>Our place, our perspective. / 写真は仮のイメージです。</figcaption></figure></div>` + end;
    case 'compliance': return open + `<div class="compliance-opening"><div>${title(page)}<p class="opening-phrase">誠実さを、<br />すべての判断に。</p>${lead(page)}</div><figure>${photo('compliance-detail', '大切な記録と時計', '', true)}<figcaption>Integrity in every detail.</figcaption></figure></div>` + end;
    case 'news': return open + `<div class="editorial-heading-row news-heading">${title(page)}${lead(page)}</div><a class="news-cover" href="#appraisal-video">${photo('watch-appraisal', '査定の仕事を伝えるお知らせ', '', true)}<div><span class="eyebrow">Featured / サンプル記事</span><h2>時計の価値を、<br />もっと身近に。</h2><p>査定の現場や取り組みをお伝えする<br />最新情報をご覧ください。</p><span class="plain-link-label">お知らせを読む</span></div></a>` + end;
    case 'recruit': return open + `<div class="recruit-opening">${photo('careers-team', '時計を囲んで対話する仲間', '', true)}<div class="recruit-opening-copy">${title(page)}<p class="opening-phrase">あなたの誠実さが、<br />誰かの安心になる。</p></div></div><div class="recruit-opening-foot"><p>People make the difference.</p>${lead(page)}</div>` + end;
    case 'achievements': return open + `<div class="works-opening">${title(page)}<div><p class="opening-phrase">時計を受け継ぐ、<br />その一つひとつ。</p>${lead(page)}<p class="editorial-meta">買取事例 / 販売事例</p></div></div>` + end;
    case 'blog': return open + `<div class="journal-opening">${title(page)}${lead(page)}<span class="editorial-meta">仕事と、モノと、その向こうの人。</span></div>` + end;
    case 'message': return open + `<div class="president-opening"><div>${title(page)}<p class="opening-phrase">目の前の一人に、<br />誠実であること。</p>${lead(page)}<p class="editorial-meta">代表取締役 / 氏名確認中</p></div><figure>${photo('president-portrait', '仮の代表者ポートレート。実際の代表者ではありません', '', true)}<figcaption>AI生成の仮写真です。実際の代表者ではありません。</figcaption></figure></div>` + end;
    default: throw new Error(`Unknown page layout: ${page.slug}`);
  }
}

export function editorialBody(page, html) {
  for (const [old, next] of Object.entries(editorialAssets)) html = html.replaceAll(old, next);
  if (page.slug === 'company') {
    html = html.replace('<dl class="company-facts">', '<div class="company-information-grid"><dl class="company-facts">');
    html = html.replace('</dl>', `</dl><figure class="company-detail-photo">${photo('compliance-detail', '日々の仕事を支える記録')}<figcaption>Attention to every detail.</figcaption></figure></div>`);
  }
  if (page.slug === 'compliance') html = `<div class="policy-reading-layout"><aside class="policy-sidebar"><p>Our commitment</p><a href="#principles">基本姿勢</a><a href="#improvement">改善への取り組み</a></aside><div>${html.replace('<ol class="principles">', '<ol class="principles" id="principles">').replace('<div class="policy-flow"', '<div id="improvement" class="policy-flow"')}</div></div>`;
  if (page.slug === 'recruit') html = html.replace(/<div class="page-wrap"><figure class="feature-banner">[\s\S]*?<\/figure><\/div>/, `<div class="page-wrap recruit-photo-pair"><figure>${photo('watch-appraisal', '査定の仕事')}<figcaption>モノと向き合う。</figcaption></figure><figure>${photo('company-space', '対話のための空間')}<figcaption>人と向き合う。</figcaption></figure></div>`);
  if (page.slug === 'message') html = html.replace(/<div class="editorial-split"><figure class="image-frame message-portrait">[\s\S]*?<\/figure><div>/, '<div class="message-letter"><div>') + `<figure class="message-ending-photo page-wrap">${photo('journal-desk', '時間を受け継ぐ時計とノート')}<figcaption>大切な時間を、次の持ち主へ。</figcaption></figure>`;
  return html;
}
