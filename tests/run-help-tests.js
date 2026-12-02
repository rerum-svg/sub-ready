// Met (help chat) and the request page: node tests/run-help-tests.js  -> tests/HELP-RESULTS.md
'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const H = require(path.join(root, 'js/help-core.js'));
const R = require(path.join(root, 'js/request-core.js'));
let pass = 0, fail = 0; const rows = [];
function check(g, name, cond, detail) { rows.push([g, name, !!cond, detail || '']); if (cond) pass++; else { fail++; console.log('FAIL', g, '-', name, detail || ''); } }
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const CFG = Object.assign({}, new Function('var window={};' + read('js/config.js') + ';return window.SUB_READY_CONFIG;')());
const days = CFG.TRIAL_DAYS;

// ---------- the FAQ itself ----------
check('faq', 'at least 30 questions in the FAQ (' + H.FAQ.length + ')', H.FAQ.length >= 30);
check('faq', 'every entry has id, question, answer and keywords', H.FAQ.every(e => e.id && e.q && e.a && e.keys && e.keys.length >= 5));
check('faq', 'ids are unique', new Set(H.FAQ.map(e => e.id)).size === H.FAQ.length);
check('faq', 'the trial length is not hardcoded in any answer text', !H.FAQ.some(e => /\b(3|14|three|fourteen)[- ]day/i.test(e.a + e.q)));
check('faq', 'every link points at a page or anchor that exists, or is the contact mailto', H.FAQ.every(e => (e.links || []).every(l => { if (l.href === 'mailto:contact@getsubready.com') return true; const f = l.href.split('#')[0]; return fs.existsSync(path.join(root, f)) && (!l.href.includes('#') || read(f).includes('id="' + l.href.split('#')[1] + '"')); })));
check('faq', 'answers promise no refunds, guarantees or certifications', !H.FAQ.some(e => /we guarantee|money-back guarantee|100% (secure|safe)|is ferpa compliant|are ferpa compliant|will refund/i.test(e.a)));

// ---------- key questions get the right answer ----------
const cases = [
  ['What is Sub-Ready?', 'what-is'], ['what does this site do', 'what-is'], ['Tell me about it', 'what-is'],
  ['How does it work?', 'how-it-works'], ['how do I get started', 'how-it-works'],
  ['Is it free?', 'free-tool'], ['is the one day tool really free', 'free-tool'],
  ['What is the class binder?', 'binder'], ['what\'s in the binder', 'binder'],
  ['How long is the free trial?', 'trial-length'], ['how many days is the trial', 'trial-length'], ['trial length', 'trial-length'],
  ['When does the trial start?', 'trial-start'], ['how many days left in my trial', 'trial-start'],
  ['What happens when the trial ends?', 'trial-end'], ['will I lose my data after the trial', 'trial-end'], ['my trial expired', 'trial-end'],
  ['How much does it cost?', 'pricing'], ['what is the price', 'pricing'], ['how much per month', 'pricing'], ['is it expensive', 'pricing'],
  ['What is in the Teacher plan?', 'teacher-plan'], ['what do I get for $5', 'teacher-plan'],
  ['What is the Building plan?', 'building-plan'], ['do you have a plan for my whole school', 'building-plan'], ['how much is $49 for the school', 'building-plan'],
  ['How do I pay?', 'paypal'], ['is PayPal safe', 'paypal'], ['can I pay by credit card', 'paypal'],
  ['How do I cancel?', 'cancel'], ['I want to unsubscribe', 'cancel'], ['how do I stop my subscription', 'cancel'], ['where do I cancel in PayPal', 'cancel'],
  ['What is the I- subscription id?', 'unlock'], ['I paid but it is still locked', 'unlock'],
  ['How do I use my subscription on another device?', 'restore'], ['restore on a new laptop', 'restore'], ['where do I paste my ID', 'restore'],
  ['Can I get a refund?', 'refund'], ['I was charged twice', 'refund'], ['do you offer a money back guarantee', 'refund'],
  ['Is my data private?', 'privacy'], ['is it safe for student information', 'privacy'], ['do you upload anything', 'privacy'],
  ['Do you use cookies or analytics?', 'tracking'], ['are you tracking me', 'tracking'],
  ['Where is my information saved?', 'storage'], ['is it stored in the cloud', 'storage'], ['my binder disappeared', 'storage'], ['what if I clear my browser data', 'storage'],
  ['How do I delete my data?', 'delete'], ['erase everything', 'delete'],
  ['How are student names protected?', 'tokens'], ['what is tokenizing', 'tokens'], ['do you hide kids names from the AI', 'tokens'], ['what is [STUDENT_1]', 'tokens'],
  ['What should I not put in my notes?', 'what-not-enter'], ['can I include medical info', 'what-not-enter'],
  ['Is it FERPA compliant?', 'compliance'],
  ['How do I print?', 'printing'], ['can I save it as a PDF', 'printing'], ['what is the front office print pack', 'printing'],
  ['What are the QR codes?', 'qr'], ['what is the QR pack at the end', 'qr'], ['can I remove the Made with Sub-Ready footer', 'qr'],
  ['What is the end-of-day note?', 'eod-note'],
  ['How do I export my binder?', 'export'], ['how do I import a json file', 'export'],
  ['How do I ask my principal to pay for it?', 'principal'], ['is there a note I can send my principal', 'principal'],
  ['How does the school file work?', 'school-file'], ['can I share the binder with my colleagues', 'school-file'],
  ['How does the AI work?', 'ai'], ['do you use ChatGPT', 'ai'], ['can I use it without AI', 'ai'],
  ['What does on-device AI need?', 'on-device'], ['why is the on-device option greyed out', 'on-device'], ['does it need Chrome 148', 'on-device'],
  ['How does copy-paste mode work?', 'copy-paste'], ['which chatbot can I paste into', 'copy-paste'],
  ['Will it make things up?', 'accuracy'], ['is the output accurate', 'accuracy'], ['what does Check mean', 'accuracy'],
  ['What is the gap check?', 'gap-check'],
  ['Can I make a seating chart?', 'seating'], ['can I drag students onto seats', 'seating'],
  ['What is the emergency plan?', 'emergency-plan'], ['I need a plan for a surprise sick day', 'emergency-plan'],
  ['Can I plan several periods at once?', 'multi-period'], ['I teach high school with many classes', 'multi-period'],
  ['What is the pass the page story?', 'story'],
  ['Which browsers does it support?', 'browsers'], ['does it work in Safari', 'browsers'], ['does it work on Firefox', 'browsers'],
  ['Can I use it on my phone?', 'mobile'], ['does it work on an iPad', 'mobile'], ['is there an app', 'mobile'],
  ['Does it work offline?', 'offline'], ['can I use it with no internet', 'offline'],
  ['Do I need an account?', 'account'], ['do I have to sign up', 'account'],
  ['Is it available in Spanish?', 'language'],
  ['Does it work with Google Classroom?', 'integrations'], ['can it sync with PowerSchool', 'integrations'],
  ['How does it compare to other tools?', 'compare'], ['what is the difference between you and ChalkHandoff', 'compare'],
  ['What is new?', 'whats-new'], ['what features are coming', 'whats-new'],
  ['Can I request a feature?', 'request'], ['can you add a report card comments feature', 'request'], ['I have a suggestion', 'request'],
  ['How do I contact you?', 'contact'], ['is there a support email', 'contact'], ['I want to report a bug', 'contact'],
  ['Who makes Sub-Ready?', 'who'], ['who built this', 'who'],
  ['how many teachers use it', 'users'], ['how do I get my receipt', 'paypal'], ['Who is Met?', 'met'], ['what does Met mean', 'met'], ['are you a real person', 'met'],
  ['Does Met send what I type anywhere?', 'met-privacy'], ['is this chat private', 'met-privacy'],
  ['How fast do you build requested features?', 'speed'], ['how long will it take you to build my idea', 'speed']
];
const wrong = [];
cases.forEach(([q, id]) => { const r = H.answer(q, CFG); const ok = r.known && r.id === id; check('answers', '"' + q + '" -> ' + id, ok, ok ? '' : 'got ' + r.id); if (!ok) wrong.push(q + ' -> ' + r.id + ' (want ' + id + ')'); });
check('answers', cases.length + ' phrased questions covering ' + new Set(cases.map(c => c[1])).size + ' topics', cases.length >= 100 && new Set(cases.map(c => c[1])).size >= 40);
check('answers', 'every FAQ entry is reachable by its own canonical question', H.FAQ.every(e => { const r = H.answer(e.q, CFG); return r.known && r.id === e.id; }), H.FAQ.filter(e => H.answer(e.q, CFG).id !== e.id).map(e => e.id + '->' + H.answer(e.q, CFG).id).join(', '));

// ---------- trial length comes from config ----------
const t3 = H.answer('How long is the free trial?', { TRIAL_ON: true, TRIAL_DAYS: 3 }).answer;
const t7 = H.answer('How long is the free trial?', { TRIAL_ON: true, TRIAL_DAYS: 7 }).answer;
check('trial', 'config 3 -> answer says 3-day free trial', /3-day free trial/.test(t3), t3);
check('trial', 'config 7 -> answer says 7-day free trial (nothing hardcoded)', /7-day free trial/.test(t7) && !/\b3-day/.test(t7), t7);
check('trial', 'the live config value (' + days + ') is what the bot says', new RegExp(days + '-day free trial').test(H.answer('how long is the trial', CFG).answer));
check('trial', 'pricing answer uses the config trial length too', new RegExp(days + '-day free trial').test(H.answer('how much does it cost', CFG).answer));
check('trial', 'no config -> no invented number', !/\d+-day/.test(H.answer('How long is the free trial?', null).answer) && /free trial/.test(H.answer('How long is the free trial?', null).answer));
check('trial', 'TRIAL_ON false -> says the binder is free right now, not a trial', /free for everyone/.test(H.answer('How long is the free trial?', { TRIAL_ON: false, TRIAL_DAYS: 3 }).answer));
check('trial', 'the live config says 3 days (the 14-day trial was cut to 3)', days === 3, String(days));

// ---------- facts that must be stated correctly ----------
const A = (q) => H.answer(q, CFG).answer;
check('facts', 'users: admits it does not know and does not count users', /do not know, and I will not make up a number/.test(A('how many users')));
check('facts', 'pricing: Teacher $5/month and Building $49/month, PayPal, cancel anytime', /\$5 per month/.test(A('how much does it cost')) && /\$49 per month/.test(A('how much does it cost')) && /PayPal/.test(A('how much does it cost')) && /cancel anytime/i.test(A('how much does it cost')));
check('facts', 'cancel: in PayPal, Settings > Payments > Manage automatic payments', /Settings, then Payments, then Manage automatic payments/.test(A('how do I cancel')) && /in PayPal/.test(A('how do I cancel')));
check('facts', 'unlock: ID starts with I-', /starts with I-/.test(A('how does my subscription unlock')));
check('facts', 'restore: honest that the ID is not checked with PayPal', /does not check the ID with PayPal/.test(A('restore on another device')));
check('facts', 'privacy: no server, no account, only anonymous counts', /no server, no account and no database/.test(A('is my data private')) && /anonymous \+1 counts/.test(A('is my data private')));
check('facts', 'storage: browser only, clearing deletes unless exported', /Only in your browser/.test(A('where is my data saved')) && /clearing your browser data deletes the binder unless you exported/.test(A('where is my data saved')));
check('facts', 'tokens: [STUDENT_1] placeholders on device', /\[STUDENT_1\]/.test(A('student names tokenizing')) && /on your device/.test(A('student names tokenizing')));
check('facts', 'on-device AI: Chrome 148, 22 GB, not Android or iOS, dated', /Chrome 148/.test(A('on-device requirements')) && /22 GB/.test(A('on-device requirements')) && /Android, iOS/.test(A('on-device requirements')) && /November 2026/.test(A('on-device requirements')));
check('facts', 'browsers: honest that only Chromium was tested', /tested in a Chromium browser/.test(A('which browsers work')) && /not tested all/.test(A('which browsers work')));
check('facts', 'refund: states the 7-day policy, asks by email for the first-charge date and subscription ID, never card details', /within 7 days of your first charge/.test(A('refund')) && /refunded in full/.test(A('refund')) && /cannot process a refund myself/.test(A('refund')) && /contact@getsubready\.com/.test(A('refund')) && /subscription ID/.test(A('refund')) && /Do not send card details/.test(A('refund')) && /within 7 days of your first charge/.test(read('refunds.html')) && /refund that charge in full/.test(read('refunds.html')) && /contact@getsubready\.com/.test(read('refunds.html')) && /subscription ID/.test(read('refunds.html')) && /Do not send card details/.test(read('refunds.html')) && !/hello@/.test(A('refund') + read('refunds.html')));
check('facts', 'contact: gives contact@getsubready.com for support and refunds, and the request page only for features', /contact@getsubready\.com/.test(A('how do I contact support')) && /request page/.test(A('how do I contact support')) && !/hello@/.test(A('how do I contact support')));
check('facts', 'compliance: no FERPA claim', /makes no compliance claim/.test(A('ferpa')));
check('facts', 'request: "usually within a few days" and "cannot promise every request"', /usually deliver within a few days/.test(A('can I request a feature')) && /cannot promise every request/.test(A('can I request a feature')));
check('facts', 'request: says a free GitHub account is needed and it is public', /free GitHub account/.test(A('can I request a feature')) && /public/.test(A('can I request a feature')));

// ---------- it admits what it does not know ----------
const unknowns = ['What is the capital of France?', 'Who won the world cup', 'Can you write me a poem about dogs', 'tell me a joke', 'what is the weather today', 'asdf qwerty zxcv', 'How do I bake a chocolate cake', 'Does Sub-Ready have a discount code?', 'what is the CEO\'s home address', 'Can I get a student discount', 'what time does the sun set', 'explain quantum physics', 'do you speak Klingon'];
unknowns.forEach(q => { const r = H.answer(q, CFG); check('unknown', '"' + q + '" -> says it does not know', !r.known && /do not know/.test(r.answer), 'got ' + r.id); });
const u = H.answer('What is the capital of France?', CFG);
check('unknown', 'the unknown reply points to contact@ for questions and the request page for features, and warns issues are public', u.links.some(l => l.href === 'mailto:contact@getsubready.com') && u.links.some(l => l.href === 'request.html') && /contact@getsubready\.com/.test(u.answer) && /public GitHub issue/.test(u.answer) && !/hello@/.test(u.answer));
check('unknown', 'the unknown reply does not invent anything (no numbers, no prices)', !/\$|\d/.test(u.answer));
check('unknown', 'empty or punctuation-only input is handled', !H.answer('', CFG).known && !H.answer('???', CFG).known && !H.answer(null, CFG).known);
check('unknown', 'no discount or promo codes are ever offered', !H.FAQ.some(e => /promo code|discount code|coupon/i.test(e.a)));
check('smalltalk', 'hello and thanks get a friendly reply, not "I do not know"', H.answer('hello', CFG).known && H.answer('thank you!', CFG).known && !/do not know/.test(H.answer('hi', CFG).answer));

// ---------- Met: the name ----------
check('met', 'the bot is named Met', H.NAME === 'Met');
check('met', 'greeting introduces Met', /\bI am Met\b/.test(H.GREETING) && /do not know, I will say so/.test(H.GREETING));
check('met', 'the Met entry explains the Haitian Kreyol origin (mèt = teacher)', /Haitian Kreyòl word mèt/.test(A('who is Met')) && /teacher/.test(A('who is Met')));
check('met', 'Met says it sends nothing anywhere', /not sent to a server or an AI service/.test(A('does Met send what I type anywhere')));
const helpJs = read('js/help.js');
check('met', 'panel title says "Ask Met" and the button says "Ask Met"', /Ask Met/.test(helpJs) && (helpJs.match(/Ask Met/g) || []).length >= 2);
check('met', 'help.js has no "Questions?" label left over', !/Questions\?/.test(helpJs));

// ---------- privacy and cost of the chat code ----------
check('privacy', 'help code makes no network calls', !/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|new Image|\.src\s*=|importScripts/.test(helpJs + read('js/help-core.js')));
check('privacy', 'help code does not store what people type', !/localStorage|sessionStorage|indexedDB|document\.cookie/.test(helpJs) && !/localStorage\.|sessionStorage|indexedDB|document\.cookie/.test(read('js/help-core.js')));
check('privacy', 'no outside scripts, styles or fonts added', !/<(script)[^>]+src="(https?:)?\/\//i.test(['index.html', 'binder.html', 'compare.html', 'request.html', 'privacy.html', 'terms.html', 'refunds.html'].map(read).join('\n')) && !/<link[^>]+rel="(stylesheet|preload|prefetch)"[^>]*href="(https?:)?\/\//i.test(['index.html', 'binder.html', 'compare.html', 'request.html', 'privacy.html', 'terms.html', 'refunds.html'].map(read).join('\n')));

// ---------- on every page ----------
['index.html', 'binder.html', 'compare.html', 'request.html'].forEach(p => {
  const h = read(p);
  check('pages', p + ' loads config.js, help-core.js and help.js (in that order)', /config\.js[\s\S]*help-core\.js[\s\S]*help\.js/.test(h));
  check('pages', p + ' links to request.html in the header and the footer', /<header[\s\S]*request\.html[\s\S]*<\/header>/.test(h) && /<footer[\s\S]*request\.html[\s\S]*<\/footer>/.test(h));
});

// ---------- request page: the GitHub issue URL ----------
const sample = { need: 'A report card comment generator', why: 'I write 90 comments each quarter.', grade: '7th grade ELA' };
const b = R.build(sample);
const u2 = new URL(b.url);
check('request', 'URL goes to github.com/rerum-svg/sub-ready/issues/new', u2.origin === 'https://github.com' && u2.pathname === '/rerum-svg/sub-ready/issues/new', b.url);
check('request', 'title is prefixed and one line', u2.searchParams.get('title') === 'Feature request: A report card comment generator' && !/\n/.test(u2.searchParams.get('title')));
check('request', 'body has what, why and grade/subject', /### What I need\nA report card comment generator/.test(u2.searchParams.get('body')) && /### Why\nI write 90 comments each quarter\./.test(u2.searchParams.get('body')) && /### Grade or subject\n7th grade ELA/.test(u2.searchParams.get('body')));
check('request', 'label is enhancement', u2.searchParams.get('labels') === 'enhancement');
check('request', 'there is no email in the issue and no email field in the form', !/@/.test(b.body) && !/type="email"/.test(read('request.html')));
check('request', 'optional grade is omitted when blank', !/Grade or subject/.test(R.build({ need: 'x', why: 'y', grade: '' }).body));
check('request', 'a blank "what I need" is refused', R.build({ need: '   ', why: 'y' }).error && !R.build({ need: '   ', why: 'y' }).url);
check('request', 'special characters survive encoding (& ? # % newline unicode)', (() => { const x = new URL(R.build({ need: 'Tom & Jerry? #1 100% \u00e9\u00e8 \u2713\nline2', why: 'a=b&c=d' }).url); return x.searchParams.get('body').includes('Tom & Jerry? #1 100% \u00e9\u00e8 \u2713\nline2') && x.searchParams.get('body').includes('a=b&c=d'); })());
check('request', 'a very long request is trimmed and the URL stays under the limit', (() => { const x = R.build({ need: 'n'.repeat(5000), why: 'w\n'.repeat(3000), grade: 'g'.repeat(500) }); return x.url.length <= R.MAX_URL && !x.tooLong; })());
check('request', 'newline-heavy input that would blow the URL limit disables the GitHub button but still copies', (() => { const x = R.build({ need: '\u00e9'.repeat(R.MAX_NEED), why: '\u00e9'.repeat(R.MAX_WHY), grade: '\u00e9'.repeat(R.MAX_GRADE) }); return x.text && x.text.length > 0 && (x.tooLong ? !x.url : x.url.length <= R.MAX_URL); })());
check('request', 'the copyable text has the title and body', /^Feature request: A report card comment generator\n\n### What I need/.test(b.text));
check('request', 'a note on the issue says it came from the request page and has no student names', /Sent from the Sub-Ready request page/.test(b.body));
const reqHtml = read('request.html');
check('request', 'headline promises building for teachers, "usually within a few days"', /we(&rsquo;|')ll build it for you, usually within a few days/i.test(reqHtml));
check('request', 'page says we can\u2019t promise every request', /can(&rsquo;|')t promise every request/i.test(reqHtml));
check('request', 'page says a free GitHub account is needed', /free GitHub account/i.test(reqHtml));
check('request', 'page warns that GitHub issues are public and to leave out student names', /public/i.test(reqHtml) && /student names/i.test(reqHtml));
check('request', 'the student-names confirmation checkbox is required', /<input[^>]+id="okPublic"[^>]*required/.test(reqHtml));
check('request', 'a Copy request button exists', /id="copyReq"/.test(reqHtml));
check('request', 'page says no email is collected', /don(&rsquo;|')t collect (your )?email/i.test(reqHtml));

fs.writeFileSync(path.join(root, 'tests/HELP-RESULTS.md'), '# Met + request page tests\n\n' + pass + ' passed, ' + fail + ' failed\n\n| Group | Check | Result | Detail |\n|---|---|---|---|\n' + rows.map(r => '| ' + r[0] + ' | ' + r[1].replace(/\|/g, '\\|') + ' | ' + (r[2] ? 'PASS' : 'FAIL') + ' | ' + String(r[3]).replace(/\|/g, '\\|').replace(/\n/g, ' ') + ' |').join('\n') + '\n');
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
