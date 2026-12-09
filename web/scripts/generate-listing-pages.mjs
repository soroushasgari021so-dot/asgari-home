import { mkdir, rm, writeFile } from 'node:fs/promises';

const SITE = 'https://soroushasgari021so-dot.github.io/asgari-home';
const LISTINGS_DIR = new URL('../public/listings/', import.meta.url);
const SITEMAP_PATH = new URL('../public/sitemap.xml', import.meta.url);
const GUIDE_PATHS = [
  'guide/buy-house.html',
  'guide/rent-house.html',
  'guide/rent-apartment.html',
  'guide/buy-land.html',
  'guide/commercial.html',
  'guide/sell-property.html',
];

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, function (c) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
  });
}
function clean(value, max) {
  return String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 300);
}
function safeImage(value) {
  if (typeof value !== 'string') return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch { return ''; }
}
function dealOf(item) { return clean(item.category || item.deal_type || 'معامله ملکی', 60); }
function titleOf(item) { return clean(item.title || ((item.property_type || 'ملک') + ' برای ' + dealOf(item) + ' در نهاوند'), 110); }
function summaryOf(item) {
  const values = [item.property_type, dealOf(item), item.neighborhood, item.area_m2 ? (item.area_m2 + ' متر مربع') : ''];
  const details = values.map(function (v) { return clean(v, 90); }).filter(Boolean).join('، ');
  return 'مشاهده مشخصات عمومی ' + (details || 'فایل ملکی') + ' در نهاوند از املاک عسگری. برای دریافت اطلاعات تکمیلی و هماهنگی بازدید با دفتر تماس بگیرید.';
}
function guideOf(item) {
  const type = clean(item.property_type, 40);
  const deal = dealOf(item);
  if (/زمین|باغ/.test(type)) return 'guide/buy-land.html';
  if (/مغازه|تجار/.test(type)) return 'guide/commercial.html';
  if (/اجاره|رهن/.test(deal)) return /آپارتمان/.test(type) ? 'guide/rent-apartment.html' : 'guide/rent-house.html';
  if (/فروش|خرید/.test(deal)) return 'guide/buy-house.html';
  return 'guide/sell-property.html';
}
function render(item) {
  const url = SITE + '/listings/' + item.id + '.html';
  const title = titleOf(item);
  const description = summaryOf(item);
  const image = safeImage(Array.isArray(item.image_urls) ? item.image_urls[0] : '');
  const neighborhood = clean(item.neighborhood, 100);
  const type = clean(item.property_type, 60);
  const deal = dealOf(item);
  const area = item.area_m2 ? esc(item.area_m2) + ' متر مربع' : '';
  const bedrooms = item.bedrooms ? esc(item.bedrooms) + ' خواب' : '';
  const price = clean(item.display_price, 120);
  const fileCode = clean(item.file_code, 40);
  const guide = guideOf(item);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description: description,
    url: url,
    inLanguage: 'fa-IR',
    mainEntity: {
      '@type': 'RealEstateListing',
      name: title,
      description: description,
      datePosted: item.created_at || undefined,
      image: image || undefined,
      category: [type, deal].filter(Boolean).join(' - ') || undefined
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'صفحه اصلی', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: 'فایل‌های ملکی', item: SITE + '/#listings' },
        { '@type': 'ListItem', position: 3, name: title, item: url }
      ]
    }
  };
  const safeJson = JSON.stringify(jsonLd).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
  return '<!doctype html>\n<html lang="fa" dir="rtl"><head>\n' +
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n' +
    '<title>' + esc(title) + ' | املاک عسگری نهاوند</title>\n' +
    '<meta name="description" content="' + esc(description) + '">\n' +
    '<meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="' + url + '">\n' +
    '<meta property="og:type" content="article"><meta property="og:locale" content="fa_IR"><meta property="og:site_name" content="ASGARI HOME">\n' +
    '<meta property="og:title" content="' + esc(title) + '"><meta property="og:description" content="' + esc(description) + '"><meta property="og:url" content="' + url + '">\n' +
    (image ? '<meta property="og:image" content="' + esc(image) + '">' : '') +
    '<meta name="twitter:card" content="' + (image ? 'summary_large_image' : 'summary') + '"><meta name="twitter:title" content="' + esc(title) + '"><meta name="twitter:description" content="' + esc(description) + '">\n' +
    '<script type="application/ld+json">' + safeJson + '</script>\n' +
    '<style>*{box-sizing:border-box}body{margin:0;background:#f7f5ef;color:#24221d;font-family:Vazirmatn,Tahoma,Arial,sans-serif;line-height:2}a{color:#806323}.wrap{max-width:900px;margin:36px auto;padding:0 18px}.top{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #dfd6c3;padding-bottom:18px}.brand{font-weight:800;color:#24221d;text-decoration:none}.brand span{display:block;color:#9a782c;font-size:12px;direction:ltr;text-align:right}.card{background:white;border:1px solid #e8e1d3;border-radius:16px;overflow:hidden;margin-top:24px}.photo{width:100%;max-height:430px;object-fit:cover;display:block}.body{padding:26px}.eyebrow{color:#98752a;font-size:13px;font-weight:700}h1{font-size:clamp(22px,4vw,32px);line-height:1.6;margin:8px 0 12px}.facts{display:flex;flex-wrap:wrap;gap:10px;margin:20px 0}.fact{background:#f7f4ec;border:1px solid #eee6d5;border-radius:9px;padding:7px 12px;font-size:14px}.price{font-size:19px;color:#806323;font-weight:800}.note{background:#f7f4ec;border-right:3px solid #b39249;padding:12px 15px;margin-top:22px;font-size:14px}.actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:24px}.btn{display:inline-block;text-decoration:none;padding:10px 18px;border-radius:8px;border:1px solid #b39249}.primary{background:#24221d;color:#f5e8c2}.footer{color:#777;font-size:12px;text-align:center;margin:26px 0}@media(max-width:600px){.wrap{margin:18px auto}.body{padding:18px}.top{align-items:flex-start;flex-direction:column}}</style>\n' +
    '</head><body><main class="wrap"><header class="top"><a class="brand" href="' + SITE + '/">املاک عسگری نهاوند<span>ASGARI HOME</span></a><a href="' + SITE + '/">بازگشت به سایت</a></header>\n' +
    '<article class="card">' + (image ? '<img class="photo" src="' + esc(image) + '" alt="' + esc(title) + '" loading="eager">' : '') +
    '<div class="body"><div class="eyebrow">فایل ملکی در نهاوند · ' + esc(deal) + '</div><h1>' + esc(title) + '</h1><p>' + esc(description) + '</p><div class="facts">' +
    (type ? '<span class="fact">نوع ملک: ' + esc(type) + '</span>' : '') +
    (neighborhood ? '<span class="fact">محله: ' + esc(neighborhood) + '</span>' : '') +
    (area ? '<span class="fact">متراژ: ' + area + '</span>' : '') +
    (bedrooms ? '<span class="fact">' + bedrooms + '</span>' : '') +
    (fileCode ? '<span class="fact">کد فایل: ' + esc(fileCode) + '</span>' : '') +
    '</div>' + (price ? '<div class="price">' + esc(price) + '</div>' : '') +
    '<div class="note">برای حفظ حریم خصوصی، نشانی دقیق، موقعیت دقیق و اطلاعات مالک در این صفحه منتشر نمی‌شود. اطلاعات تکمیلی و هماهنگی بازدید از طریق دفتر املاک عسگری انجام می‌شود.</div>' +
    '<div class="actions"><a class="btn primary" href="https://t.me/amlak_asgari" target="_blank" rel="noopener noreferrer">ارتباط با املاک عسگری</a><a class="btn" href="' + SITE + '/' + guide + '">راهنمای مرتبط با این ملک</a><a class="btn" href="' + SITE + '/#listings">مشاهده سایر فایل‌ها</a></div></div></article>' +
    '<p class="footer">ASGARI HOME · املاک عسگری نهاوند</p></main></body></html>';
}

async function main() {
  const apiUrl = process.env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, '').replace(/(?:\/rest\/v1)+$/i, '');
  const apiKey = process.env.VITE_SUPABASE_ANON_KEY?.trim();
  let listings = [];
  if (apiUrl && apiKey) {
    const endpoint = new URL(apiUrl + '/rest/v1/public_listings');
    endpoint.search = new URLSearchParams({
      select: 'id,title,property_type,deal_type,area_m2,bedrooms,display_price,category,neighborhood,image_urls,created_at,file_code,is_published',
      is_published: 'eq.true',
      order: 'created_at.desc',
      limit: '500'
    }).toString();
    let offset = 0;
    while (true) {
      const response = await fetch(endpoint, {
        headers: { apikey: apiKey, Authorization: 'Bearer ' + apiKey, Range: offset + '-' + (offset + 499) }
      });
      if (!response.ok) throw new Error('Public listings fetch failed: HTTP ' + response.status);
      const batch = await response.json();
      if (!Array.isArray(batch)) throw new Error('Public listings response was not an array.');
      listings.push(...batch);
      if (batch.length < 500) break;
      offset += 500;
      if (offset >= 10000) throw new Error('Published listings exceeded the configured safety limit.');
    }
  } else {
    console.warn('Supabase public credentials are not configured; dynamic listing pages will be omitted from this build.');
  }
  listings = listings.filter(function (item) {
    return item && item.is_published === true &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(item.id || ''));
  });
  await rm(LISTINGS_DIR, { recursive: true, force: true });
  await mkdir(LISTINGS_DIR, { recursive: true });
  for (const item of listings) {
    await writeFile(new URL(item.id + '.html', LISTINGS_DIR), render(item), 'utf8');
  }
  const urls = [SITE + '/', ...GUIDE_PATHS.map(function (path) { return SITE + '/' + path; })]
    .concat(listings.map(function (item) { return SITE + '/listings/' + item.id + '.html'; }));
  const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map(function (url) { return '  <url><loc>' + esc(url) + '</loc></url>'; }).join('\n') +
    '\n</urlset>\n';
  await writeFile(SITEMAP_PATH, sitemap, 'utf8');
  console.log('Generated ' + listings.length + ' public listing pages and a sitemap with ' + urls.length + ' URLs.');
}
main().catch(function (error) { console.error(error); process.exitCode = 1; });
