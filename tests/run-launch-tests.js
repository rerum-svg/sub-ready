// Launch-readiness checks: analytics logic, legal pages, footers, meta tags, link integrity, no secrets. node tests/run-launch-tests.js
'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
let pass = 0, fail = 0;
function check(g, name, cond, detail) { if (cond) pass++; else { fail++; console.log('FAIL', g, '-', name, detail || ''); } }
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const A = require('../js/analytics.js');
const PAGES = ['index.html', 'binder.html', 'compare.html', 'request.html', 'privacy.html', 'terms.html', 'refunds.html'];
const html = Object.fromEntries(PAGES.map(p => [p, read(p)]));
const cfgSrc = read('js/config.js');
const CFG = (new Function('window', cfgSrc + '; return window.SUB_READY_CONFIG;'))({});

// ---------- analytics: keys, urls, src labels ----------
let g = 'analytics';
check(g, 'url for a known event', A.urlFor('visit', 'getsubready-com') === 'https://abacus.jasoncameron.dev/hit/getsubready-com/visit');
check(g, 'rejects bad keys (slashes, uppercase, spaces, dots, empty, long, non-strings)', ['a/b', 'Visit', 'a b', 'a.b', '', 'x'.repeat(41), null, 5, '../x', 'a?b=1'].every(k => A.urlFor(k) === ''));
check(g, 'every event key is valid and unique', A.EVENTS.every(k => A.validKey(k)) && new Set(A.EVENTS).size === A.EVENTS.length);
check(g, 'event list is exactly the documented set', A.EVENTS.join() === 'visit,trial_start,binder_pack,plan_built,copy_text,print,subscribe_teacher,subscribe_building,approved_teacher,approved_building');
check(g, 'src: allowed label', A.srcKey('?src=reddit', ['reddit', 'x']) === 'src-reddit');
check(g, 'src: case-insensitive and with other params', A.srcKey('?a=1&src=Reddit&b=2', ['reddit']) === 'src-reddit');
check(g, 'src: unknown label becomes src-other (no new counters can be invented)', A.srcKey('?src=whatever123', ['reddit']) === 'src-other');
check(g, 'src: hostile values become src-other, never a new key', ['?src=../../x', '?src=%E0%A4%A', '?src=a%2Fb', '?src=' + 'x'.repeat(500)].every(q => A.srcKey(q, ['reddit']) === 'src-other'));
check(g, 'src: none or empty -> no counter', A.srcKey('', ['reddit']) === '' && A.srcKey('?x=1', ['reddit']) === '' && A.srcKey('?src=', ['reddit']) === '');
check(g, 'src: the labels used by the site itself are on the config list', ['pack', 'text', 'principal', 'onfile'].every(l => CFG.ANALYTICS_SRC.indexOf(l) >= 0));
check(g, 'src: every configured label makes a valid key', CFG.ANALYTICS_SRC.every(l => A.validKey('src-' + l)));
check(g, 'page names: known pages and root', A.pageName('/') === 'index' && A.pageName('/index.html') === 'index' && A.pageName('/binder.html') === 'binder' && A.pageName('/privacy.html') === 'privacy' && A.pageName('/sub-ready/') === 'index');
check(g, 'page names: unknown page is not counted', A.pageName('/random.html') === '' && A.pageName('/404.html') === '');
const ok0 = { host: 'getsubready.com', protocol: 'https:', dnt: '', gpc: false, webdriver: false, optedOut: false, enabledCfg: true };
check(g, 'allowed on the real site', A.allowed(ok0) === true);
check(g, 'skipped: Do Not Track', A.allowed(Object.assign({}, ok0, { dnt: '1' })) === false);
check(g, 'skipped: Global Privacy Control', A.allowed(Object.assign({}, ok0, { gpc: true })) === false);
check(g, 'skipped: automated browsers (tests never count)', A.allowed(Object.assign({}, ok0, { webdriver: true })) === false);
check(g, 'skipped: opted out with ?nostats=1', A.allowed(Object.assign({}, ok0, { optedOut: true })) === false);
check(g, 'skipped: config switch off', A.allowed(Object.assign({}, ok0, { enabledCfg: false })) === false);
check(g, 'skipped: localhost, 127.0.0.1, file, empty host', ['localhost', '127.0.0.1', ''].every(h => A.allowed(Object.assign({}, ok0, { host: h })) === false) && A.allowed(Object.assign({}, ok0, { protocol: 'file:' })) === false);
check(g, 'count() refuses unknown events', A.count('hacked') === false && A.count('visit') === false /* node: no location/env => not allowed */);

// ---------- analytics: privacy of the code itself ----------
const js = read('js/analytics.js');
g = 'analytics-privacy';
check(g, 'no cookies', !/document\.cookie/.test(js));
check(g, 'never reads what the teacher typed or stored binder data', !/subready\.binder|getElementById|querySelector|\.value\b|innerText|textContent/.test(js));
check(g, 'sends no referrer and no credentials', /referrerPolicy: 'no-referrer'/.test(js) && /credentials: 'omit'/.test(js));
check(g, 'only one outside host in the code (Abacus)', (js.match(/https?:\/\/[a-z0-9.-]+/gi) || []).filter(u => !/jasoncameron/.test(u)).length === 0);
check(g, 'only analytics.js reads ?src= or location.search', ['js/app.js', 'js/binder.js', 'js/paypal.js', 'js/core.js', 'js/binder-core.js', 'js/plan-core.js'].every(f => !/location\.search|URLSearchParams/.test(read(f))));
check(g, 'hooks exist for every promised event', [['js/binder.js', "count('trial_start')"], ['js/binder.js', "count('binder_pack')"], ['js/binder.js', "count('print')"], ['js/app.js', "count('plan_built')"], ['js/app.js', "count('copy_text')"], ['js/app.js', "count('print')"], ['js/paypal.js', "count('subscribe_' + key)"], ['js/paypal.js', "count('approved_' + key)"]].every(([f, s]) => read(f).indexOf(s) > -1));
check(g, 'analytics.js is loaded right after config.js on every app page', ['index.html', 'binder.html', 'compare.html', 'request.html', 'privacy.html', 'terms.html', 'refunds.html'].every(p => /js\/config\.js"><\/script>\s*<script src="js\/analytics\.js"><\/script>/.test(html[p])));
check(g, 'config has the switch, namespace and src list', CFG.ANALYTICS_ON === true && /^[a-z0-9-]{3,60}$/.test(CFG.ANALYTICS_NS) && Array.isArray(CFG.ANALYTICS_SRC));
const stats = read('scripts/stats.sh');
check(g, 'stats script is read-only (/get only, never /hit)', /\/get\//.test(stats) && !/\/hit\//.test(stats.replace(/^#.*$/gm, '')));
check(g, 'stats script reads every event and every src label', A.EVENTS.every(e => stats.indexOf(e) > -1) && CFG.ANALYTICS_SRC.every(l => new RegExp('\\b' + l + '\\b').test(stats)) && A.PAGES.every(p => stats.indexOf('page-' + p) > -1));

// ---------- legal pages ----------
g = 'legal';
['privacy.html', 'terms.html', 'refunds.html'].forEach(p => {
  const h = html[p], text = h.replace(/<[^>]+>/g, ' ');
  check(g, p + ': has title, h1, canonical and a last-updated date', /<title>[^<]+<\/title>/.test(h) && /<h1>/.test(h) && h.indexOf('rel="canonical" href="https://getsubready.com/' + p) > -1 && /Last updated December 2, 2026/.test(h));
  check(g, p + ': says operated by Rerum Solutions and not legal advice', /operated by Rerum Solutions/.test(h) && /not legal advice/.test(h));
  const emails = text.match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi) || [];
  check(g, p + ': lists contact@getsubready.com as a mailto, and no hello@', emails.length > 0 && emails.every(e => e.toLowerCase() === 'contact@getsubready.com') && /mailto:contact@getsubready\.com/.test(h) && !/hello@/i.test(h));
});
const priv = html['privacy.html'], terms = html['terms.html'], ref = html['refunds.html'];
check(g, 'privacy: states what is counted, third party named, opt-outs, no cookies', /Abacus/.test(priv) && /\?nostats=1/.test(priv) && /Do Not Track/.test(priv) && /Global Privacy Control/.test(priv) && /sets none/.test(priv) && /localStorage/.test(priv) && /PayPal/.test(priv) && /GitHub Pages/.test(priv));
check(g, 'privacy: lists every counted event', ['A visit', 'Where a visit came from', 'trial starting', 'print pack', 'Copy as text', 'Subscribe button', 'approved subscription'].every(s => priv.indexOf(s) > -1));
check(g, 'privacy: does not claim "no analytics" or "no tracking"', !/no analytics|no tracking/i.test(priv));
check(g, 'terms: plans, prices, cancel in PayPal, backups, review before printing, liability, not advice', /\$5 per month/.test(terms) && /\$49 per month/.test(terms) && /cancel in PayPal/i.test(terms) && /backups/.test(terms) && /Read every plan/.test(terms) && /liab/i.test(terms) && /not legal, medical, safety or compliance advice/.test(terms) && /3 days/.test(terms));
check(g, 'refunds: cancel in PayPal steps, the 7-day policy, and email contact@ with first-charge date and subscription ID, never card details', /Manage automatic payments/.test(ref) && /within 7 days of your first charge/.test(ref) && /refund that charge in full/.test(ref) && /mailto:contact@getsubready\.com/.test(ref) && /date of your first charge/.test(ref) && /subscription ID/.test(ref) && /Do not send card details/.test(ref) && !/hello@/i.test(ref) && /3 days/.test(ref));
check(g, 'refunds: matches pricing page wording', /full refund if you ask within 7 days of your first charge/.test(html['index.html']) && /terms\.html/.test(html['index.html']) && /refunds\.html/.test(html['index.html']));
check(g, 'Subscribe area links to terms and refunds', /terms\.html/.test(read('js/paypal.js')) && /refunds\.html/.test(read('js/paypal.js')));
check(g, 'no other Rerum brand named anywhere on the legal pages', !/scripto|phenomenon|preacheritage|\bbless\b|nail salon|fed tzuu/i.test(priv + terms + ref));
check(g, 'trial is 3 days everywhere (no 14-day wording in pages)', PAGES.every(p => !/14[- ]day|14 days|fourteen/i.test(html[p])) && CFG.TRIAL_DAYS === 3);

// ---------- footers, meta, assets, 404 ----------
g = 'site';
PAGES.forEach(p => {
  const h = html[p];
  check(g, p + ': footer links to privacy, terms and refunds', /<footer[\s\S]*href="privacy\.html"[\s\S]*href="terms\.html"[\s\S]*href="refunds\.html"[\s\S]*<\/footer>/.test(h));
  check(g, p + ': footer has mailto contact@ and a separate feature-request link', /<footer[\s\S]*href="mailto:contact@getsubready\.com"[\s\S]*href="request\.html"[\s\S]*<\/footer>/.test(h) && !/Contact \/ request a feature/.test(h));
  check(g, p + ': footer does not claim "no tracking"', !/no tracking|no analytics/i.test(h.split('<footer')[1] || ''));
  check(g, p + ': title, description, og:title, og:image, twitter card, canonical, favicon', /<title>[^<]{5,}/.test(h) && /name="description" content="[^"]{30,}/.test(h) && /property="og:title"/.test(h) && /property="og:image" content="https:\/\/getsubready\.com\/og-image\.png"/.test(h) && /name="twitter:card" content="summary_large_image"/.test(h) && /rel="canonical"/.test(h) && /rel="icon"[^>]*favicon\.svg/.test(h) && /apple-touch-icon/.test(h));
});
check(g, 'assets exist: og-image 1200x630, favicon, apple-touch-icon, 404', (() => { const b = fs.readFileSync(path.join(root, 'og-image.png')); return b.readUInt32BE(16) === 1200 && b.readUInt32BE(20) === 630; })() && fs.existsSync(path.join(root, 'favicon.svg')) && fs.existsSync(path.join(root, 'apple-touch-icon.png')) && fs.existsSync(path.join(root, '404.html')));
check(g, '404 page uses absolute paths, links home, and lists contact@', /href="\/styles\.css"/.test(read('404.html')) && /href="\/"/.test(read('404.html')) && /noindex/.test(read('404.html')) && /mailto:contact@getsubready\.com/.test(read('404.html')) && /href="\/request\.html"/.test(read('404.html')));
check(g, 'CNAME untouched', read('CNAME').trim() === 'getsubready.com');

// every local link and script/css reference resolves to a real file; every #fragment exists
g = 'links';
const ids = {}; PAGES.forEach(p => { ids[p] = new Set((html[p].match(/\sid="([^"]+)"/g) || []).map(s => s.slice(5, -1))); });
let bad = [];
PAGES.concat(['404.html']).forEach(p => {
  const h = p === '404.html' ? read(p) : html[p];
  (h.match(/(?:href|src)="([^"#][^"]*)"/g) || []).forEach(m => {
    let u = m.replace(/^(href|src)="/, '').slice(0, -1);
    if (/^(https?:|mailto:|sms:|data:|tel:)/.test(u)) return;
    const [file, frag] = u.split('#'); const f = file.split('?')[0].replace(/^\//, '');
    if (!fs.existsSync(path.join(root, f))) bad.push(p + ' -> ' + u);
    else if (frag && /\.html$/.test(f) && ids[f] && !ids[f].has(frag)) bad.push(p + ' -> ' + u + ' (no #' + frag + ')');
  });
  (h.match(/href="#([^"]+)"/g) || []).forEach(m => { const fr = m.slice(7, -1); if (fr && p !== '404.html' && !ids[p].has(fr)) bad.push(p + ' -> #' + fr); });
});
check(g, 'all local links, scripts, styles and #anchors resolve', bad.length === 0, bad.join(' | '));
check(g, 'external links open safely (target=_blank has rel=noopener)', PAGES.every(p => (html[p].match(/<a [^>]*target="_blank"[^>]*>/g) || []).every(a => /noopener/.test(a))));

// ---------- no secrets, PayPal ids ----------
g = 'config';
const allFiles = fs.readdirSync(path.join(root, 'js')).filter(f => /\.js$/.test(f)).map(f => read('js/' + f)).concat(PAGES.map(p => html[p]));
check(g, 'no secrets or private keys in site files', !allFiles.some(t => /client[_-]?secret|BEGIN [A-Z ]*PRIVATE KEY|ghp_[A-Za-z0-9]{20}|sk_live_|AKIA[0-9A-Z]{16}|password\s*[:=]\s*['"][^'"]{4}/i.test(t)));
check(g, 'PayPal plan ids and client id are present and well-formed', /^P-[A-Z0-9]{20,30}$/.test(CFG.TEACHER_PLAN_ID) && /^P-[A-Z0-9]{20,30}$/.test(CFG.BUILDING_PLAN_ID) && CFG.TEACHER_PLAN_ID !== CFG.BUILDING_PLAN_ID && /^[A-Za-z0-9_-]{40,120}$/.test(CFG.PAYPAL_CLIENT_ID));
g = 'contact-email';
const everything = PAGES.concat(['404.html', 'js/help-core.js', 'js/app.js', 'js/binder.js', 'js/paypal.js', 'README.md']).map(f => read(f)).join('\n');
check(g, 'no hello@ anywhere in the site files', !/hello@/i.test(everything));
const published = everything.match(/[\w.+-]+@getsubready\.com/gi) || [];
check(g, 'the only getsubready.com address on the site is contact@, and hello@ is absent', published.length > 0 && published.every(e => e.toLowerCase() === 'contact@getsubready.com') && !/hello@/i.test(everything), published.join(', '));
check(g, 'request.html is for public feature requests, and points support and refunds to contact@', /only for public feature requests/.test(html['request.html']) && /mailto:contact@getsubready\.com/.test(html['request.html']) && /support or a refund/.test(html['request.html']));
check(g, 'Met contact and refund answers use contact@ and never hello@', /contact@getsubready\.com/.test(read('js/help-core.js')) && /Do not send card details/.test(read('js/help-core.js')) && !/no support email or phone line published/.test(read('js/help-core.js')) && !/hello@/i.test(read('js/help-core.js')));
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
