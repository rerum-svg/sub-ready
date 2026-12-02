/* Met, Sub-Ready's help chat: the answers and the matching. Pure logic, no network, works in the browser and in Node tests.
   Every answer below is written from what the site and its code actually do. Nothing here is sent anywhere.
   The trial length is NOT written into the answers: it is filled in from js/config.js (TRIAL_DAYS) when Met answers. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SubReadyHelp = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var REQ = { text: 'Request a feature', href: 'request.html' };
  var CONTACT = { text: 'contact@getsubready.com', href: 'mailto:contact@getsubready.com' };
  var PRICING = { text: 'Pricing', href: 'index.html#pricing' };
  var BINDER = { text: 'Class binder', href: 'binder.html' };
  var TOOL = { text: 'One-day tool', href: 'index.html#tool' };
  var PRIVACY = { text: 'Privacy, plainly', href: 'privacy.html' };
  var COMPARE = { text: 'Compare', href: 'compare.html' };

  // {TRIAL} = "3-day free trial" style phrase, {DAYS} = number text. Both come from config at answer time.
  var FAQ = [
    { id: 'what-is', q: 'What is Sub-Ready?',
      a: 'Sub-Ready is a free web tool for teachers. You paste your rough sub-plan notes, answer 5 to 8 questions about the gaps a stranger would hit, and print a minute-by-minute substitute script. There is also a class binder that keeps your reusable info (periods, seating charts, contacts, emergency plan). It runs in your browser.',
      keys: ['what does it do', 'about', 'tell me about', 'overview', 'explain', 'purpose', 'sub plan tool', 'what is this site', 'what is this'], links: [TOOL, BINDER] },
    { id: 'how-it-works', q: 'How does it work?',
      a: 'Three steps. 1) Paste your shorthand plan (typos are fine). 2) Fill the gaps: Sub-Ready flags every line a stranger could not act on and asks you 5 to 8 specific questions. 3) Print the script: times, where things are, routines, helpers, emergency info and what to leave done.',
      keys: ['how does it work', 'how do i use', 'how to use', 'steps', 'get started', 'getting started', 'start', 'tutorial', 'instructions', 'make a sub plan', 'create a plan', 'workflow'], links: [TOOL] },
    { id: 'free-tool', q: 'Is the one-day tool free?',
      a: 'Yes. The one-day tool (paste notes, find the gaps, print the script) is free. You do not need an account or a card.',
      keys: ['free', 'one-day tool', 'one day tool', 'is it free', 'free tier', 'free version', 'catch', 'really free', 'gratis', 'without paying'], links: [TOOL] },
    { id: 'binder', q: 'What is the class binder?',
      a: 'The class binder lets you set up once and reuse it: a saved profile for your room and each period, a reusable emergency plan, a day plan that covers several periods, seating charts, and a front-office print pack. It is saved only in your browser. Export and Import move it between computers as a .json file.',
      keys: ['class binder', 'binder', 'what is the binder', 'saved profile', 'periods', 'sections', 'emergency folder', 'front office pack', 'sub folder', 'what is in the binder', 'binder features'], links: [BINDER] },
    { id: 'trial-length', q: 'How long is the free trial?',
      a: 'The class binder has a {TRIAL} with no card and no account. A trial that was already running in your browser keeps the length it started with. The one-day tool is free regardless.',
      keys: ['trial', 'how long is the trial', 'trial length', 'free trial', 'how many days', 'trial period', 'days free', 'try it', 'try before', 'test drive', 'demo'], links: [BINDER, PRICING] },
    { id: 'trial-start', q: 'When does the trial start?',
      a: 'The trial starts the first time you open the class binder in a browser, and the clock is kept in that browser. A different browser or device counts as a new start in that browser. There is no server, so Sub-Ready cannot see or reset it.',
      keys: ['when does the trial start', 'trial start', 'trial begin', 'start of trial', 'clock', 'trial clock', 'how do i start the trial', 'start trial', 'begin trial', 'trial countdown', 'days left'], links: [BINDER] },
    { id: 'trial-end', q: 'What happens when the trial ends?',
      a: 'The binder becomes read-only: editing, import, delete and printing are paused until you subscribe to the Teacher plan. If you cannot edit or print your binder, a finished trial is the most likely reason. Nothing you saved is deleted, and Export always works so you can keep a copy.',
      keys: ['trial ends', 'trial end', 'trial over', 'trial expires', 'trial expire', 'after the trial', 'after trial', 'trial is over', 'locked', 'read-only', 'read only', 'lose my data after trial', 'lose data', 'what happens after', 'trial finished', 'trial ended', 'cant edit', 'cannot edit', 'cant print', 'cannot print', 'editing paused', 'why cant i edit'], links: [PRICING] },
    { id: 'pricing', q: 'How much does it cost?',
      a: 'The one-day tool is free. After the {TRIAL}, the class binder is part of the Teacher plan at $5 per month per teacher. Schools can get the Building plan at $49 per month per school. Prices are in US dollars. Checkout runs on PayPal and you can cancel anytime in PayPal.',
      keys: ['price', 'pricing', 'cost', 'how much', 'fee', 'subscription cost', 'monthly', 'per month', 'plans', 'plan prices', 'dollar', 'afford', 'expensive', 'cheap', 'money', 'rates', 'charge'], links: [PRICING] },
    { id: 'teacher-plan', q: 'What is in the Teacher plan?',
      a: 'The Teacher plan is $5 per month per teacher. It covers the class binder: saved periods, seating charts, contacts, the reusable emergency plan, day plans for several periods, and the front-office print pack. New features are included.',
      keys: ['teacher plan', 'individual plan', 'single teacher', 'personal plan', '$5', '5 dollars', 'five dollars', 'what do i get', 'what is included', 'included in plan'], links: [PRICING] },
    { id: 'building-plan', q: 'What is the Building plan?',
      a: 'The Building plan is $49 per month per school. It includes everything in the Teacher plan for the whole school, plus a shared school file: one person keeps the bell schedule, procedures, contacts by role and an any-day lesson bank, exports it, and each teacher imports it into their own binder. It never contains student information and has no live sync.',
      keys: ['building plan', 'school plan', 'whole school', 'for schools', 'school license', 'district', 'principal', 'school pricing', '$49', 'team plan', 'staff', 'multiple teachers', 'whole building', 'my school pay', 'school subscription'], links: [PRICING] },
    { id: 'paypal', q: 'How do I pay, and is PayPal safe?',
      a: 'Click Subscribe on the Teacher or Building plan. The PayPal button loads only after you click Subscribe, and checkout happens on PayPal. Sub-Ready never sees your card or PayPal login, and sends PayPal no class or student data, only which plan you chose. PayPal\'s checkout may also offer paying by card; that is up to PayPal.',
      keys: ['pay', 'paypal', 'payment', 'subscribe', 'checkout', 'credit card', 'debit card', 'card', 'buy', 'purchase', 'how do i pay', 'payment methods', 'safe to pay', 'billing', 'invoice', 'receipt'], links: [PRICING] },
    { id: 'cancel', q: 'How do I cancel?',
      a: 'You cancel in PayPal, not on Sub-Ready: open PayPal and go to Settings, then Payments, then Manage automatic payments, and cancel the Sub-Ready subscription. You will not be charged after you cancel. Your saved binder stays in your browser, and Export always works.',
      keys: ['cancel', 'unsubscribe', 'stop subscription', 'stop paying', 'end subscription', 'cancel subscription', 'quit', 'stop billing', 'stop charging', 'terminate', 'how do i cancel', 'cancel anytime', 'automatic payments', 'manage subscription'], links: [PRICING] },
    { id: 'unlock', q: 'How does my subscription unlock the binder?',
      a: 'After you approve the subscription in PayPal, Sub-Ready shows a thank-you with your PayPal subscription ID (it starts with I-) and unlocks the binder in that browser. Keep that ID. It is also in your PayPal receipt.',
      keys: ['unlock', 'subscription id', 'i- id', 'i-', 'activate', 'activated', 'not unlocked', 'still locked', 'paid but locked', 'subscribed but', 'plan active', 'thank you panel', 'confirmation', 'after paying', 'after i subscribe'], links: [PRICING] },
    { id: 'restore', q: 'How do I use my subscription on another device?',
      a: 'On the pricing section, open "Restore on another device" and paste your PayPal subscription ID (it starts with I-). That unlocks the binder in that browser. Honest limit: there is no server, so Sub-Ready does not check the ID with PayPal; it trusts you. Your binder data does not move by itself, so use Export on one device and Import on the other.',
      keys: ['restore', 'another device', 'other device', 'new computer', 'other computer', 'my other computer', 'new laptop', 'second device', 'switch device', 'paste id', 'paste my id', 'subscription id', 'lost id', 'lost my id', 'reinstall', 'home and school', 'multiple computers', 'sync', 'sync devices', 'different computer'], links: [PRICING] },
    { id: 'refund', q: 'Can I get a refund?',
      a: 'The refund policy: if you ask within 7 days of your first charge, that charge is refunded in full. After that, renewals are not refunded, but you can cancel in PayPal any time to stop future charges. A charge made by mistake, such as a duplicate, will be fixed. To ask, email contact@getsubready.com with the date of your first charge and your PayPal subscription ID (it starts with I-). Do not send card details. I cannot process a refund myself. PayPal also has its own dispute process.',
      keys: ['refund', 'money back', 'charged by mistake', 'charged twice', 'double charged', 'wrong charge', 'dispute', 'guarantee', 'warranty', 'chargeback', 'reimburse', 'overcharged'], links: [{ text: 'Refunds & cancellation', href: 'refunds.html' }, CONTACT] },
    { id: 'privacy', q: 'Is my data private?',
      a: 'Sub-Ready is a static web page with no server, no account and no database, so nothing you type is uploaded. Your binder is saved in your own browser. Three things are outside that: Sub-Ready adds anonymous +1 counts (a page opened, a button clicked) to a free counting service, with no personal data and nothing you typed; if you subscribe, checkout runs on PayPal; and if you use copy-paste AI mode, you paste a prompt into a chatbot you choose, under that chatbot\'s own rules. Like any website, the host can see ordinary page requests.',
      keys: ['privacy', 'private', 'safe', 'secure', 'security', 'confidential', 'is my data safe', 'who can see', 'uploaded', 'upload', 'sent anywhere', 'share my data', 'data', 'sell my data', 'gdpr', 'collect', 'personal information', 'trust', 'student data', 'student information', 'is it safe for students', 'server', 'servers'], links: [PRIVACY] },
    { id: 'tracking', q: 'Do you use analytics, cookies or tracking?',
      a: 'No cookies, no tracking scripts, no ad scripts and no accounts. Sub-Ready does count anonymous events, such as a page being opened or a button clicked, with a small +1 request to a free counter service. The counts carry no personal data, no ID and nothing you typed, and a ?src= label such as ?src=pack is counted only as a label. Counting is skipped if your browser sends Do Not Track, and you can opt out by adding ?nostats=1 to any Sub-Ready address. PayPal loads only after you click Subscribe. The browser storage Sub-Ready uses is for your own saved binder and plan status, not for tracking.',
      keys: ['analytics', 'cookies', 'cookie', 'tracking', 'track', 'tracker', 'spy', 'google analytics', 'ads', 'advertising', 'telemetry', 'monitor', 'watching me', 'fingerprint', 'third party'], links: [PRIVACY] },
    { id: 'storage', q: 'Where is my information saved?',
      a: 'Only in your browser (localStorage on your own device). Nothing is saved on a Sub-Ready server because there is none. That means clearing your browser data deletes the binder unless you exported it, and a different browser or device starts empty until you Import. Use Export (.json) to keep a copy.',
      keys: ['where is my data', 'where saved', 'saved', 'storage', 'stored', 'store', 'localstorage', 'local storage', 'browser storage', 'keep my data', 'how long is it kept', 'lost my binder', 'binder disappeared', 'binder gone', 'clear browser', 'clear cache', 'cache', 'incognito', 'private window', 'save my notes', 'servers', 'on your servers', 'clear browser data', 'stored in the cloud', 'backup', 'back up', 'data loss', 'disappeared', 'missing'], links: [BINDER] },
    { id: 'delete', q: 'How do I delete my data?',
      a: 'In the class binder, use "Delete from this browser". Because everything is stored only in your browser, clearing your browser\'s site data for Sub-Ready also removes it. There is nothing on a server to delete. (After a trial ends, deleting is paused along with editing, but nothing is removed on its own.)',
      keys: ['delete', 'erase', 'remove my data', 'clear data', 'wipe', 'get rid of', 'delete account', 'remove binder', 'delete binder', 'forget me', 'right to delete'], links: [BINDER] },
    { id: 'tokens', q: 'How are student names protected?',
      a: 'Before any AI step, the names you list are swapped for placeholders like [STUDENT_1] on your device, and put back only in the final printout. Names from your seating charts and pronunciation list are added to that list too. Preview what the AI will see before you continue. Check the preview: everyday-word names (Will, May, Grace) are only hidden where they are clearly names, and a name you did not list is not hidden.',
      keys: ['student names', 'names', 'tokenize', 'tokenizing', 'tokenise', 'mask', 'masking', 'hidden', 'hide names', 'placeholder', 'student_1', 'anonymize', 'anonymous', 'redact', 'pseudonym', 'protect students', 'student privacy', 'children', 'kids', 'minors', 'roster', 'detect names'], links: [TOOL] },
    { id: 'what-not-enter', q: 'What should I not put in my notes?',
      a: 'Do not put passwords, medical details or student ID numbers in your notes. Keep those in your printed binder or with the office. Contacts in the binder are meant to be roles and extensions, not personal phone numbers.',
      keys: ['what not to enter', 'sensitive', 'medical', 'passwords', 'password', 'student id', 'allergy', 'health', 'iep', '504', 'what should i avoid', 'shouldn\'t put', 'should not put', 'personal phone', 'medical info', 'include medical', 'medical information', 'health information', 'student information in notes'], links: [PRIVACY] },
    { id: 'compliance', q: 'Is it FERPA compliant?',
      a: 'I cannot give legal or compliance advice, and Sub-Ready makes no compliance claim. What I can say factually: it has no server or account, so it does not collect or store student data, and student names are hidden before any AI step. Check with your school or district about what they allow.',
      keys: ['ferpa', 'compliance', 'compliant', 'coppa', 'legal', 'district approval', 'approved', 'it department', 'district policy', 'vetted', 'sdpc', 'privacy agreement', 'dpa', 'certified', 'soc 2', 'hipaa'], links: [PRIVACY] },
    { id: 'printing', q: 'How do I print?',
      a: 'Use the Print or "Print / save as PDF" button. It opens your browser\'s print dialog, where you can print on paper or save a PDF. Print is plain black on white. In the binder, the front-office pack puts each sheet (cover, schedule, one page per period, emergency sheet) on its own page.',
      keys: ['print', 'printing', 'pdf', 'save as pdf', 'paper', 'printout', 'printer', 'hard copy', 'print pack', 'front office', 'cover sheet', 'one page', 'page break', 'download pdf', 'how many pages', 'black and white'], links: [BINDER] },
    { id: 'qr', q: 'What are the QR codes on the printed pack?',
      a: 'Every printed pack and end-of-day note ends with a small line: "Made with Sub-Ready (free)", the site address and a QR code for it. If you add your own email or mobile number in the binder, the sub\'s end-of-day note also prints QR codes that open a blank, prefilled email or text addressed to you, with only the room and date. The QR codes are drawn on your device, and Sub-Ready sends nothing.',
      keys: ['qr', 'qr code', 'qr codes', 'scan', 'barcode', 'qr pack', 'made with sub-ready', 'footer', 'branding', 'watermark', 'remove branding', 'remove footer'], links: [BINDER] },
    { id: 'eod-note', q: 'What is the sub\'s end-of-day note?',
      a: 'A short printed form at the end of every pack where the sub tells you how the day went. If you add your email or mobile number in the binder, it also prints QR codes the sub can scan to open a ready-to-send email or text to you. The prefilled text has only the room and date, never student names. Sub-Ready sends nothing itself.',
      keys: ['end of day', 'end-of-day note', 'sub note', 'note from sub', 'sub report', 'feedback from sub', 'how the day went', 'report back', 'sub feedback', 'email me', 'text me', 'sub leaves a note'], links: [BINDER] },
    { id: 'export', q: 'How do I export or import my binder?',
      a: 'In the class binder toolbar, "Export (.json)" saves your binder as sub-ready-binder.json, and "Import" loads one. Use it to back up, to move between computers, or to keep a copy. Export always works, even after a trial ends.',
      keys: ['export', 'import', 'json', 'download', 'backup', 'back up', 'move binder', 'transfer', 'save a copy', 'share binder', 'file', 'sub-ready-binder', 'save file', 'upload binder', 'move to another computer'], links: [BINDER] },
    { id: 'principal', q: 'How do I ask my school or principal to pay for it?',
      a: 'In the pricing section there is a short note you can send your principal from your own email. You can open it in your email app or copy it. Sub-Ready never sees or sends it. The Building plan is one subscription for the whole school.',
      keys: ['principal', 'ask my school', 'administrator', 'admin', 'boss', 'school to pay', 'school pay', 'school cover', 'reimburse', 'purchase order', 'po', 'note to principal', 'convince', 'email my principal', 'department head', 'who pays', 'cover the cost'], links: [PRICING] },
    { id: 'school-file', q: 'How does the shared school file work?',
      a: 'It is a Building plan feature. One person (the office or a team lead) enters the building\'s bell schedule, procedures, contacts by role and any-day lessons in the binder, then clicks "Export a school file". Each teacher imports that file. It fills in blanks and never overwrites what a teacher wrote. A school file never contains student information. There is no live sync: import again when the school updates the file.',
      keys: ['school file', 'shared file', 'share with staff', 'bell schedule', 'lesson bank', 'import school', 'share with teachers', 'shared binder', 'collaborate', 'team', 'colleagues', 'share with colleagues', 'share the binder with colleagues'], links: [BINDER] },
    { id: 'ai', q: 'How does the AI part work?',
      a: 'The AI only reorganizes your own words. Plain code handles times, layout and checks. You pick one of three ways: 1) Chrome\'s built-in on-device model (runs on your computer), 2) copy-paste: you copy a ready-made prompt, with names already hidden, into any chatbot you already use and paste the reply back, or 3) no AI: checklist questions and a basic script from your own lines.',
      keys: ['ai', 'artificial intelligence', 'chatgpt', 'gpt', 'gemini', 'claude', 'llm', 'language model', 'on-device', 'on device', 'chrome ai', 'gemini nano', 'copy paste', 'copy-paste', 'prompt', 'which ai', 'how is ai used', 'machine learning', 'bot', 'no ai', 'without ai'], links: [TOOL] },
    { id: 'on-device', q: 'What does the on-device AI need?',
      a: 'Per Chrome\'s documentation (checked November 2026): desktop Chrome 148 or newer on Windows, macOS, Linux or Chromebook Plus, about 22 GB of free disk, and a GPU with more than 4 GB of VRAM or 16 GB of RAM with 4 or more cores. It does not run on Android, iOS or regular Chromebooks. The first use downloads the model once. Sub-Ready shows whether it is available on your device; if not, use copy-paste or no AI. I have not been able to test this path on every machine.',
      keys: ['on-device requirements', 'requirements', 'system requirements', 'gemini nano', 'chrome 148', 'disk space', 'gpu', 'ram', 'download model', 'model download', 'why is on-device greyed out', 'greyed out', 'not available on this device', 'not supported', 'on-device not working', 'device ai', 'unavailable'], links: [TOOL] },
    { id: 'copy-paste', q: 'How does copy-paste mode work?',
      a: 'Sub-Ready shows a ready-made prompt with student names already replaced by placeholders. You copy it into any chatbot you already use, then paste the whole reply back and click "Read reply". You can see exactly what you are pasting. Note that what you paste goes to that chatbot under its own privacy rules. If a reply is messy, Sub-Ready tolerates prose around it and common formatting slips, or you can skip the AI.',
      keys: ['copy-paste mode', 'copy paste mode', 'paste into chatgpt', 'paste reply', 'read reply', 'which chatbot', 'any chatbot', 'ready-made prompt', 'copy prompt', 'paste the reply', 'chatbot reply', 'reply format', 'json block', 'messy reply'], links: [TOOL] },
    { id: 'accuracy', q: 'Will it make things up?',
      a: 'It is built not to. It only reorganizes what you wrote and never invents activities, page numbers or rules. Anything you did not provide prints as "Not provided - ask the office". Lines that use words not found in your notes are marked "Check". It is still a new, small tool, so read the final plan before you print it.',
      keys: ['make things up', 'hallucinate', 'hallucination', 'accurate', 'accuracy', 'wrong', 'mistakes', 'errors', 'invent', 'reliable', 'trust the output', 'check', 'what does check mean', 'not provided', 'ask the office', 'fabricate', 'correct'], links: [TOOL] },
    { id: 'gap-check', q: 'What is the gap check?',
      a: 'It finds lines in your plan a stranger could not act on, like "the usual warm-up" or "the blue bin", and asks you 5 to 8 specific questions. In the binder, "Check my binder" lists what a stranger would still need, and "Gap-check this period" sends one period to the one-day tool in the same tab.',
      keys: ['gap check', 'gaps', 'find the gaps', 'what is missing', 'check my binder', 'readiness', 'flags', 'blue bin', 'unclear lines', 'questions it asks', 'check plan'], links: [TOOL] },
    { id: 'seating', q: 'Can I make a seating chart?',
      a: 'Yes, in the class binder. Each period has a grid up to 10 x 10. Click a name then a seat, or drag names onto seats (and seats onto seats to move them). Each seat can hold a first name, how to say it and a short note. It is saved only in your browser and prints on one page after that period.',
      keys: ['seating chart', 'seating', 'seats', 'seat', 'desks', 'chart', 'grid', 'drag', 'classroom layout', 'seating plan', 'pronunciation seat'], links: [BINDER] },
    { id: 'emergency-plan', q: 'What is the emergency plan?',
      a: 'One standing plan for surprise sick days, built from your binder and each period\'s any-day plan (no-prep work a sub can run on any date). Build it once while you are well, print it and leave a copy with the office.',
      keys: ['emergency plan', 'emergency sub plan', 'surprise sick day', 'sick day', 'any-day plan', 'any day plan', 'no prep', 'no-prep', 'emergency folder', 'on file', 'sudden absence', 'last minute', 'unplanned absence'], links: [BINDER] },
    { id: 'multi-period', q: 'Can I plan several periods at once?',
      a: 'Yes. In the binder, "Today\'s plan" lets you tick the periods the sub will cover, type today\'s lesson for any of them (leave blank to use that period\'s any-day plan), and build one print pack.',
      keys: ['several periods', 'multiple periods', 'multiple classes', 'secondary', 'middle school', 'high school', 'many classes', 'day plan', 'todays plan', 'multi period', 'all my classes', 'block schedule', 'multiple sections', 'one day plan for all'], links: [BINDER] },
    { id: 'quick-fields', q: 'What else can the binder hold?',
      a: 'Beyond the basics, optional fields for must-follow rules, phone policy, things students may tell the sub that are not true, a go-to adult nearby, health and allergy notes, and name pronunciation. They print on the schedule page only when filled in.',
      keys: ['phone policy', 'rules', 'must-follow', 'go-to adult', 'pronounce', 'pronunciation', 'allergy notes', 'health notes', 'optional fields', 'extra fields', 'what else', 'things students may tell you', 'neighbor teacher', 'fields'], links: [BINDER] },
    { id: 'story', q: 'What is the pass-the-page story?',
      a: 'A paper writing activity for the sub pack: groups, timed turns, pass the page. No devices or accounts needed. You add it to a period\'s pack.',
      keys: ['pass the page', 'pass-the-page', 'story', 'writing activity', 'activity', 'lesson idea', 'filler activity', 'writing game', 'group writing', 'timed turns'], links: [BINDER] },
    { id: 'browsers', q: 'Which browsers does it work on?',
      a: 'Sub-Ready is plain HTML, CSS and JavaScript with nothing to install. It has been tested in a Chromium browser (Chrome\'s engine) on desktop and at phone-sized screens. Other current browsers should work but I have not tested all of them. Only desktop Chrome can run the on-device AI; copy-paste and no-AI modes work in any browser. Saved data lives in one browser on one device.',
      keys: ['browser', 'browsers', 'chrome', 'safari', 'firefox', 'edge', 'support', 'supported', 'compatible', 'compatibility', 'works on', 'ie', 'internet explorer', 'brave', 'chromebook', 'windows', 'mac', 'linux', 'what devices', 'doesn\'t work', 'not working', 'broken'], links: [TOOL] },
    { id: 'mobile', q: 'Can I use it on my phone or tablet?',
      a: 'Yes, the pages adapt to phone-sized screens and the copy-paste and no-AI modes work on phones. The on-device AI does not run on Android or iOS. Printing from a phone depends on your phone\'s print or save-as-PDF options. Your saved binder lives only in the browser on that phone, so use Export and Import to move it.',
      keys: ['phone', 'mobile', 'tablet', 'ipad', 'iphone', 'android', 'smartphone', 'on my phone', 'small screen', 'responsive', 'app', 'app store', 'download app', 'install', 'ios'], links: [BINDER] },
    { id: 'offline', q: 'Does it work offline or without internet?',
      a: 'It is not built as an offline app, and I do not promise offline use. You need a connection to load the page, and PayPal needs one to subscribe. Once the page has loaded, the planning and saving run on your device.',
      keys: ['offline', 'no internet', 'wifi', 'wi-fi', 'without internet', 'use without internet', 'no connection', 'internet connection', 'airplane mode', 'no wifi'], links: [] },
    { id: 'account', q: 'Do I need an account?',
      a: 'No. There are no accounts. You do not sign up or log in. Your saved work lives in your own browser, and a paid plan is tied to your PayPal subscription ID, which you paste to unlock a browser.',
      keys: ['account', 'sign up', 'signup', 'log in', 'login', 'register', 'password', 'username', 'sign in', 'create account', 'email address needed', 'need an email', 'registration'], links: [] },
    { id: 'language', q: 'Is it available in other languages?',
      a: 'Sub-Ready is in English only right now, and the on-device AI is set to English. If you want other languages, say so on the request page.',
      keys: ['language', 'languages', 'spanish', 'french', 'translate', 'translation', 'kreyol', 'creole', 'english', 'espanol', 'multilingual', 'bilingual', 'non-english'], links: [REQ] },
    { id: 'integrations', q: 'Does it connect to my school systems?',
      a: 'No. There is no roster or student-information-system sync, no texting a plan to the sub, no office dashboard and no absence or substitute management. If you need those, the tools on the Compare page offer them. If you want something Sub-Ready lacks, tell us on the request page.',
      keys: ['integration', 'integrations', 'google classroom', 'classroom', 'canvas', 'powerschool', 'sis', 'infinite campus', 'skyward', 'clever', 'roster sync', 'google docs', 'schoology', 'absence management', 'sub management', 'dashboard', 'connect', 'api', 'zapier', 'sso', 'import roster', 'google drive'], links: [COMPARE, REQ] },
    { id: 'compare', q: 'How does it compare to other tools?',
      a: 'The Compare page lists only facts each company publishes on its own site, with a source link and the date checked. Other tools do more than Sub-Ready in places (roster sync, dashboards, absence management). Sub-Ready costs less and keeps student data on your device.',
      keys: ['compare', 'comparison', 'alternative', 'alternatives', 'competitor', 'competitors', 'versus', 'vs', 'better than', 'chalkhandoff', 'subplans', 'subhubedu', 'fillmyclass', 'dayready', 'different from', 'difference between', 'other tools', 'similar', 'how is it different'], links: [COMPARE] },
    { id: 'whats-new', q: 'What is new?',
      a: 'Sub-Ready is actively being built and new features land regularly. Recent ones include the sub\'s end-of-day note with QR codes, seating charts, a shared school file, the pass-the-page story, the class binder and a sourced comparison page. See "What\'s new" on the home page.',
      keys: ['new', 'whats new', 'what\'s new', 'updates', 'recent', 'changelog', 'new features', 'latest', 'roadmap', 'coming soon', 'planned', 'future', 'upcoming'], links: [{ text: 'What\'s new', href: 'index.html#whatsNew' }] },
    { id: 'request', q: 'Can I request a feature?',
      a: 'Yes. Use the request page: tell us what you need and why. We aim to build requests for teachers and usually deliver within a few days, but we cannot promise every request. A request opens a prefilled public GitHub issue (you need a free GitHub account to submit it), so do not include student names or personal details.',
      keys: ['request', 'feature request', 'suggest', 'suggestion', 'enhancement', 'can you add', 'could you add', 'wish', 'i want', 'i need', 'missing feature', 'idea', 'improve', 'improvement', 'build for me', 'custom', 'feedback', 'wishlist', 'add a feature', 'please add', 'would be nice'], links: [REQ] },
    { id: 'contact', q: 'How do I contact you or get support?',
      a: 'Email contact@getsubready.com for support, refunds and other questions. There is no phone line. For a feature request, use the request page, which opens a prefilled public GitHub issue (a free GitHub account is needed). Because those issues are public, do not include student names, payment details or personal information there.',
      keys: ['contact', 'support', 'help', 'email', 'phone number', 'human', 'customer service', 'customer support', 'reach', 'touch', 'in touch', 'report a bug', 'bug', 'problem', 'issue', 'complaint', 'owner', 'creator', 'who do i call', 'live chat', 'call'], links: [CONTACT, REQ] },
    { id: 'who', q: 'Who makes Sub-Ready?',
      a: 'Sub-Ready is a small, new tool that is actively being built and is operated by Rerum Solutions. The site does not publish more about the team, so I will not invent details. You can reach the builders at contact@getsubready.com.',
      keys: ['who made', 'who built', 'who makes', 'who is behind', 'developer', 'company', 'founder', 'team behind', 'author', 'who runs'], links: [CONTACT] },
    { id: 'met', q: 'Who is Met?',
      a: 'I am Met, Sub-Ready\'s help chat. The name comes from the Haitian Kreyòl word mèt, which means teacher. I run in your browser and answer from the facts written on this site. I do not send what you type anywhere, and I will say so when I do not know something.',
      keys: ['met', 'who are you', 'your name', 'what are you', 'are you a bot', 'are you human', 'are you ai', 'are you real', 'chatbot', 'who am i talking to', 'what is met', 'meaning of met', 'why met', 'name'], links: [] },
    { id: 'met-privacy', q: 'Does Met send what I type anywhere?',
      a: 'No. Met runs entirely in your browser. What you type to me is matched against the answers already on this page. It is not sent to a server or an AI service, and it is not saved after you close or reload the page.',
      keys: ['does met send', 'do you store', 'do you save', 'chat history', 'is this chat private', 'do you record', 'are you recording', 'chat saved', 'chat private', 'what i type', 'my messages', 'are you listening', 'do you log'], links: [PRIVACY] },
    { id: 'users', q: 'How many teachers use Sub-Ready?',
      a: 'I do not know, and I will not make up a number. Sub-Ready has no accounts, only anonymous page and button counts, and the site does not publish usage numbers. It is a new tool that is actively being built.',
      keys: ['how many teachers use', 'how many users', 'how many people use', 'user count', 'popular', 'customers', 'reviews', 'testimonials', 'who uses', 'schools using', 'number of users', 'ratings', 'is it widely used', 'how many schools'], links: [] },
    { id: 'speed', q: 'How fast do you build requested features?',
      a: 'We aim to build what teachers ask for and usually deliver within a few days, but we cannot promise every request or a date for any single one. Send yours on the request page.',
      keys: ['how fast', 'how long to build', 'turnaround', 'how quickly', 'deliver', 'delivery time', 'timeline', 'when will', 'eta', 'how soon', 'quick', 'fast', 'build for us', 'custom feature', 'will you build'], links: [REQ] }
  ];

  var SMALLTALK = [
    { re: /\b(get(ting)? started|get going|where (do|should) i start)\b/i, id: 'how-it-works' },
    { re: /^\s*(how (do|can|should) (i|we) use( it| this| the (site|tool|website)| sub[- ]?ready)?|how to use( it| this| sub[- ]?ready)?)[\s!.,?]*$/i, id: 'how-it-works' },
    { re: /^\s*(who|what) (are|r) (you|u)( really)?[\s!.,?]*$|^\s*are (you|u) (a |an )?(bot|robot|human|real|ai|person)\b.*$/i, id: 'met' },
    { re: /^\s*(hi|hello|hey|hiya|howdy|bonjou|good (morning|afternoon|evening)|yo|sup)\b[\s!.,?]*$/i,
      a: 'Hi! I am Met. Ask me anything about Sub-Ready: pricing, the free trial, privacy, printing, the AI options and more.' },
    { re: /^\s*(thanks|thank you|thx|ty|merci|mesi|great thanks|ok thanks|cool thanks|awesome|perfect|got it)[\s!.,?]*$/i,
      a: 'You are welcome! Anything else about Sub-Ready I can help with?' },
    { re: /^\s*(bye|goodbye|see you|later|ciao|that is all|that\'s all|no thanks|nope)[\s!.,?]*$/i,
      a: 'Bye for now. Good luck with the sub plans!' }
  ];

  var STOP = {}; ('a an the is are was were be been am do does did i me my we our you your it its this that these those of to in on at for with and or but if so as by from can get could would should will may might has have had not no just very really please also than then there here today tomorrow anything everything something speak talk code codes use what whats which who whom how when where why any some there s t re ll ve d m got want like need know tell say let lets us them they their he she him her').split(' ').forEach(function (w) { STOP[w] = 1; });
  // Words that carry meaning even though they look like stop words here.
  var KEEP = { 'free': 1, 'pay': 1, 'new': 1, 'ai': 1, 'qr': 1, 'ie': 1, 'po': 1, 'who': 1 };
  var NAMEWORDS = { sub: 1, ready: 1 };   // the product name is in many answers, so it says little about which one is meant

  // Words that mean the same thing for matching. Each group maps to its first word.
  var SYN = [
    ['price', 'cost', 'pricing', 'fee', 'dollar', 'expensive', 'cheap', 'afford', 'rate', 'money', 'charge', 'much'],
    ['pay', 'payment', 'paypal', 'subscribe', 'subscription', 'checkout', 'purchase', 'buy', 'billing', 'invoice', 'receipt', 'card'],
    ['cancel', 'unsubscribe', 'terminate', 'quit'],
    ['private', 'privacy', 'confidential', 'secure', 'security', 'safe'],
    ['save', 'store', 'storage', 'localstorage', 'keep', 'cache', 'backup'],
    ['delete', 'erase', 'remove', 'wipe', 'clear'],
    ['print', 'pdf', 'paper', 'printout', 'printer'],
    ['phone', 'mobile', 'iphone', 'android', 'smartphone', 'ios'],
    ['tablet', 'ipad'],
    ['browser', 'chrome', 'safari', 'firefox', 'edge', 'brave'],
    ['free', 'gratis'],
    ['trial', 'tryout', 'demo'],
    ['request', 'suggest', 'suggestion', 'enhancement', 'wish', 'wishlist', 'idea', 'feedback'],
    ['help', 'support', 'contact', 'reach'],
    ['student', 'kid', 'child', 'children', 'pupil', 'minor'],
    ['name', 'names'],
    ['school', 'district'],
    ['ai', 'chatbot', 'gpt', 'chatgpt', 'gemini', 'claude', 'llm'],
    ['seat', 'seating', 'desk'],
    ['export', 'download'],
    ['refund', 'reimburse', 'chargeback'],
    ['information', 'info', 'detail']
  ];
  var CANON = {}; SYN.forEach(function (g) { g.forEach(function (w) { CANON[stem(w)] = stem(g[0]); }); });

  function stem(w) {
    if (w.length <= 3) return w;
    if (/ies$/.test(w) && w.length > 4) return w.slice(0, -3) + 'y';
    if (/(sses|xes|ches|shes)$/.test(w)) return w.slice(0, -2);
    if (/ing$/.test(w) && w.length > 5) w = w.slice(0, -3);
    else if (/ed$/.test(w) && w.length > 4) w = w.slice(0, -2);
    else if (/s$/.test(w) && !/(ss|us|is)$/.test(w)) w = w.slice(0, -1);
    // running -> run, stopped -> stop; and a trailing e goes (expire/expired -> expir)
    if (w.length > 3 && /([^aeioulsfz])\1$/.test(w)) w = w.slice(0, -1);
    if (w.length > 4 && /e$/.test(w)) w = w.slice(0, -1);
    return w;
  }
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/[\u2018\u2019\u201b']/g, '').replace(/\$(\d+)/g, ' dollar$1 ').replace(/[^a-z0-9\u00e8\u00e9\u00f2\u00e0 -]+/g, ' ').replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
  }
  // Content tokens: lower-cased, stop words dropped, stemmed, synonyms folded to one word.
  function tokens(s) {
    var out = [];
    norm(s).split(' ').forEach(function (w) {
      if (!w) return;
      if (STOP[w] && !KEEP[w]) return;
      var st = stem(w);
      out.push(CANON[st] || st);
    });
    return out;
  }

  // ---------- index ----------
  var index = null;
  function build() {
    var df = {};
    var docs = FAQ.map(function (e) {
      var kt = {}, phrases = [];
      e.keys.forEach(function (k) {
        var t = tokens(k);
        t.forEach(function (x) { kt[x] = 1; });
        if (t.length > 1) phrases.push(t.join(' '));
      });
      var qt = {}; tokens(e.q).forEach(function (x) { qt[x] = 1; });
      var all = {}; Object.keys(kt).concat(Object.keys(qt)).forEach(function (x) { all[x] = 1; });
      Object.keys(all).forEach(function (x) { df[x] = (df[x] || 0) + 1; });
      return { e: e, kt: kt, qt: qt, all: all, phrases: phrases };
    });
    var n = FAQ.length;
    var idf = function (t) { return Math.log(1 + n / (df[t] || 0.5)) * (NAMEWORDS[t] ? 0.15 : 1); };
    index = { docs: docs, idf: idf, maxIdf: Math.log(1 + n / 0.5) };
  }

  function score(qTokens, qJoined, d) {
    var s = 0, hit = 0;
    qTokens.forEach(function (t) {
      if (d.qt[t]) { s += index.idf(t) * (d.kt[t] ? 1.15 : 1.0); hit++; }
      else if (d.kt[t]) { s += index.idf(t) * 0.7; hit++; }
    });
    d.phrases.forEach(function (p) { var pt = p.split(' '); if (pt.every(function (x) { return qTokens.indexOf(x) > -1; })) s += 2.2 + pt.length * 1.0; });
    return { s: s, hit: hit };
  }

  var THRESHOLD = 1.6;       // minimum score for an answer
  var MIN_COVERAGE = 0.45;
  var STRONG = 4.6;          // a score this high is accepted even when the question has extra words   // share of the question's meaningful words that must be matched

  function trialInfo(cfg) {
    var d = cfg && parseInt(cfg.TRIAL_DAYS, 10);
    var on = !cfg || cfg.TRIAL_ON !== false;
    if (!(d > 0 && d < 366)) return { on: on, days: 0, phrase: 'free trial', num: 'a' };
    return { on: on, days: d, phrase: d + '-day free trial', num: String(d) };
  }
  // Answers are templates: {TRIAL} comes from config, so a change to TRIAL_DAYS changes every answer.
  function fill(text, cfg) {
    var t = trialInfo(cfg);
    var out = text.replace(/\{TRIAL\}/g, t.phrase);
    if (!t.on && /\{TRIAL\}|free trial/.test(text) && /^The class binder has a/.test(text)) out = 'The class binder is currently free for everyone as early access, so there is no trial to run out. The one-day tool is free too. This can change, and the pricing section shows the current plans.';
    return out;
  }

  var UNKNOWN = 'I do not know the answer to that, and I would rather say so than guess. I only answer from what is written on this site. For a question I could not answer, email contact@getsubready.com. If you need something Sub-Ready does not do, tell us on the request page. Feature requests open a public GitHub issue, so keep student names and personal details out of it.';

  // answer(question, config) -> { known, id, question, answer, links, related: [{id, question}], score }
  function answer(question, cfg) {
    if (!index) build();
    var raw = String(question == null ? '' : question).trim();
    var base = { known: false, id: 'unknown', question: raw, answer: UNKNOWN, links: [CONTACT, REQ], related: [], score: 0 };
    if (!raw) return base;
    for (var i = 0; i < SMALLTALK.length; i++) if (SMALLTALK[i].re.test(raw)) return SMALLTALK[i].id ? byId(SMALLTALK[i].id, cfg) : { known: true, id: 'smalltalk', question: raw, answer: SMALLTALK[i].a, links: [], related: [], score: 99 };
    var qt = tokens(raw), qj = qt.join(' ');
    if (!qt.length) return base;
    if (qt.every(function (t) { return NAMEWORDS[t]; })) return byId('what-is', cfg);
    var ranked = index.docs.map(function (d) { var r = score(qt, qj, d); return { d: d, s: r.s, hit: r.hit }; }).sort(function (a, b) { return b.s - a.s; });
    var top = ranked[0];
    var total = 0; qt.forEach(function (t) { total += index.idf(t) || index.maxIdf; });
    var matchedW = 0; qt.forEach(function (t) { if (top.d.all[t]) matchedW += index.idf(t); });
    var phraseHit = top.s - matchedW > 1.5;
    var coverage = total ? matchedW / total : 0;
    // Unmatched words of a long question dilute coverage; one strong key word in a short question is enough.
    if (top.s < THRESHOLD || (coverage < MIN_COVERAGE && !phraseHit && top.s < STRONG)) { base.score = top.s; return base; }
    var related = ranked.slice(1, 4).filter(function (r) { return r.s >= THRESHOLD && r.s >= top.s * 0.6; }).slice(0, 2).map(function (r) { return { id: r.d.e.id, question: r.d.e.q }; });
    return { known: true, id: top.d.e.id, question: top.d.e.q, answer: fill(top.d.e.a, cfg), links: top.d.e.links || [], related: related, score: top.s };
  }
  function byId(id, cfg) {
    for (var i = 0; i < FAQ.length; i++) if (FAQ[i].id === id) return { known: true, id: id, question: FAQ[i].q, answer: fill(FAQ[i].a, cfg), links: FAQ[i].links || [], related: [], score: 99 };
    return null;
  }

  var SUGGESTED = ['how-it-works', 'pricing', 'trial-length', 'privacy', 'cancel', 'request'];
  var GREETING = 'Bonjou! I am Met, Sub-Ready\'s helper. Ask me about pricing, the free trial, privacy, printing or the AI options. I run in your browser and answer only from what is written on this site. If I do not know, I will say so.';

  return { FAQ: FAQ, answer: answer, byId: byId, tokens: tokens, trialInfo: trialInfo, fill: fill, UNKNOWN: UNKNOWN, GREETING: GREETING, SUGGESTED: SUGGESTED, NAME: 'Met' };
});
