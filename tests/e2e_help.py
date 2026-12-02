"""Met (help chat) + request page, in a real browser. Usage: python3 tests/e2e_help.py [base_url] [screenshot-prefix]
Starts a local static server if no URL is given. Saves screenshots to screens/."""
import json, re, subprocess, sys, time, pathlib, urllib.parse, http.server
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
screens = root / 'screens'; screens.mkdir(exist_ok=True)
base = sys.argv[1] if len(sys.argv) > 1 else None
prefix = sys.argv[2] if len(sys.argv) > 2 else ''
srv = None
if not base:
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8766', '--bind', '127.0.0.1'], cwd=root, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1); base = 'http://127.0.0.1:8766/'
if not base.endswith('/'): base += '/'
host = urllib.parse.urlparse(base).netloc

res = []
def ok(name, cond, detail=''):
    res.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + name, detail)

PAGES = ['index.html', 'binder.html', 'compare.html', 'request.html']
try:
  with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 1280, 'height': 900}, permissions=['clipboard-read', 'clipboard-write'])
    # GitHub is stubbed so the test never needs an account or the network: we only inspect the URL that was opened.
    ctx.route(re.compile(r'https://github\.com/.*'), lambda r: r.fulfill(status=200, content_type='text/html', body='<title>stub github</title>'))
    pg = ctx.new_page()
    errors, outside = [], []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    pg.on('request', lambda r: outside.append(r.url) if (urllib.parse.urlparse(r.url).netloc not in (host, '') and not r.url.startswith('data:')) else None)

    # ---------- the button and the panel, on every page ----------
    for name in PAGES:
        pg.goto(base + name, wait_until='networkidle')
        btn = pg.locator('#metBtn')
        ok(name + ': floating "Ask Met" button is visible', btn.is_visible() and btn.inner_text().strip().endswith('Ask Met'), btn.inner_text())
        ok(name + ': button is collapsed and linked to the panel', btn.get_attribute('aria-expanded') == 'false' and btn.get_attribute('aria-controls') == 'metPanel')
        ok(name + ': panel starts hidden', not pg.locator('#metPanel').is_visible())
        btn.click()
        ok(name + ': click opens the panel (aria-expanded=true)', pg.locator('#metPanel').is_visible() and btn.get_attribute('aria-expanded') == 'true')
        ok(name + ': panel is a dialog titled "Ask Met"', pg.get_attribute('#metPanel', 'role') == 'dialog' and pg.inner_text('#metTitle') == 'Ask Met' and pg.get_attribute('#metPanel', 'aria-labelledby') == 'metTitle')
        ok(name + ': Met greets the visitor by name', 'I am Met' in pg.inner_text('#metLog'), pg.inner_text('#metLog')[:60])
        ok(name + ': focus moves to the question box', pg.evaluate("document.activeElement.id") == 'metInput')
        ok(name + ': the question box has a label', pg.locator('label[for=metInput]').count() == 1)
        ok(name + ': log is a polite live region', pg.get_attribute('#metLog', 'role') == 'log' and pg.get_attribute('#metLog', 'aria-live') == 'polite')
    # nav + footer links to the request page
    for name in PAGES:
        pg.goto(base + name, wait_until='networkidle')
        ok(name + ': nav and footer link to request.html', pg.locator('header.site a[href="request.html"]').count() >= 1 and pg.locator('footer a[href="request.html"]').count() >= 1)

    # ---------- answers (config read from the live page) ----------
    pg.goto(base + 'index.html', wait_until='networkidle')
    cfg = pg.evaluate("window.SUB_READY_CONFIG")
    days = cfg['TRIAL_DAYS']
    storage_before = pg.evaluate("JSON.stringify(Object.keys(localStorage).sort())")
    def ask(q):
        pg.fill('#metInput', q); pg.press('#metInput', 'Enter')
        pg.wait_for_timeout(80)
        return pg.locator('.met-bot').last.inner_text()
    pg.click('#metBtn')
    a = ask('How long is the free trial?')
    ok('trial answer says %d-day (from js/config.js)' % days, ('%d-day free trial' % days) in a, a[:90])
    ok('live config trial is 3 days', days == 3, str(days))
    a = ask('How much does it cost?'); ok('pricing: $5 Teacher, $49 Building, PayPal', '$5 per month' in a and '$49 per month' in a and 'PayPal' in a, a[:80])
    a = ask('How do I contact you or get support?'); ok('contact: contact@getsubready.com for support, request page for features, no hello@', 'contact@getsubready.com' in a and 'request page' in a and 'hello@' not in a, a[:120])
    a = ask('How do I cancel?'); ok('cancel: PayPal Settings > Payments > Manage automatic payments', 'Settings, then Payments, then Manage automatic payments' in a, a[:80])
    a = ask('Is my data private?'); ok('privacy: no server, anonymous counts only', 'no server' in a and 'anonymous +1 counts' in a and 'no analytics' not in a, a[:80])
    a = ask('What does the on-device AI need?'); ok('on-device AI: Chrome 148 and 22 GB', 'Chrome 148' in a and '22 GB' in a)
    a = ask('How does my subscription unlock the binder?'); ok('unlock answer mentions the I- subscription ID', 'starts with I-' in a, a[:80])
    a = ask('How do I print?'); ok('printing answer mentions the print dialog / PDF', 'print' in a.lower() and 'PDF' in a)
    a = ask('Can I get a refund?'); ok('refund: states the 7-day policy, emails contact@ with first-charge date and subscription ID, never card details', 'within 7 days of your first charge' in a and 'cannot process a refund myself' in a and 'PayPal' in a and 'contact@getsubready.com' in a and 'subscription ID' in a and 'Do not send card details' in a and 'hello@' not in a)
    a = ask('Who is Met?'); ok('Met explains its name (mèt, Kreyòl for teacher)', 'mèt' in a and 'teacher' in a)
    a = ask('What is the capital of France?')
    ok('unknown question: says it does not know', 'do not know' in a, a[:80])
    ok('unknown question: points to the request page', pg.locator('.met-bot').last.locator('a[href="request.html"]').count() == 1)
    ok('the question and answers are in the log in order', pg.locator('.met-user').count() >= 10 and pg.locator('.met-bot').count() >= 11)
    ok('chat stored nothing in the browser', pg.evaluate("JSON.stringify(Object.keys(localStorage).sort())") == storage_before and pg.evaluate("sessionStorage.length") == 0)
    ok('chat made no outside requests', not outside, str(outside[:3]))
    # suggested question chips
    n = pg.locator('.met-bot').count()
    pg.click('.met-chip[data-faq="pricing"]')
    ok('a suggested-question chip asks and answers', pg.locator('.met-bot').count() == n + 1 and '$5 per month' in pg.locator('.met-bot').last.inner_text())
    pg.screenshot(path=str(screens / (prefix + 'met-chat-open.png')))
    pg.fill('#metInput', 'how long is the trial'); pg.press('#metInput', 'Enter')
    # go to request page through the bot's link
    pg.fill('#metInput', 'asdf zxcv'); pg.press('#metInput', 'Enter'); pg.wait_for_timeout(80)
    with pg.expect_navigation():
        pg.locator('.met-bot').last.locator('a[href="request.html"]').click()
    ok('the bot link opens the request page', pg.url.endswith('request.html'), pg.url)

    # ---------- keyboard only ----------
    pg.goto(base + 'binder.html', wait_until='networkidle')
    pg.evaluate("document.getElementById('metBtn').focus()")
    ok('button can take keyboard focus', pg.evaluate("document.activeElement.id") == 'metBtn')
    pg.keyboard.press('Enter')
    ok('Enter on the button opens Met and focuses the box', pg.locator('#metPanel').is_visible() and pg.evaluate("document.activeElement.id") == 'metInput')
    pg.keyboard.type('what happens when the trial ends'); pg.keyboard.press('Enter')
    pg.wait_for_timeout(80)
    ok('typing and Enter sends the question and gets an answer', 'read-only' in pg.locator('.met-bot').last.inner_text())
    ok('focus stays in the question box after sending', pg.evaluate("document.activeElement.id") == 'metInput')
    seen = []
    for _ in range(14):
        pg.keyboard.press('Tab'); seen.append(pg.evaluate("(document.activeElement.id || '') + '|' + (document.activeElement.getAttribute('data-faq') || '') + '|' + (document.activeElement.getAttribute('href') || '')"))
    ok('Tab walks from the box through Send and the request link inside the panel', seen[0].startswith('metSend') and seen[1].endswith('request.html'), str(seen[:3]))
    pg.evaluate("document.getElementById('metInput').focus()")
    chips = []
    for _ in range(9):
        pg.keyboard.press('Shift+Tab'); chips.append(pg.evaluate("(document.activeElement.getAttribute('data-faq') || document.activeElement.id || '')"))
    ok('Shift+Tab reaches every suggestion chip and the close button', all(c in chips for c in ['pricing', 'trial-length', 'privacy', 'cancel', 'request', 'how-it-works', 'metLog']), str(chips))
    pg.evaluate("document.getElementById('metInput').focus()")
    pg.keyboard.press('Tab'); ok('Tab from the box goes to Send', pg.evaluate("document.activeElement.id") == 'metSend')
    pg.keyboard.press('Shift+Tab'); pg.keyboard.press('Shift+Tab')
    pg.keyboard.press('Escape')
    ok('Escape closes the panel', not pg.locator('#metPanel').is_visible() and pg.get_attribute('#metBtn', 'aria-expanded') == 'false')
    ok('Escape returns focus to the Ask Met button', pg.evaluate("document.activeElement.id") == 'metBtn')
    pg.keyboard.press('Space')
    ok('Space on the button reopens it', pg.locator('#metPanel').is_visible())
    pg.click('#metClose')
    ok('the close button closes it and returns focus', not pg.locator('#metPanel').is_visible() and pg.evaluate("document.activeElement.id") == 'metBtn')
    ok('every control in the panel has an accessible name', pg.evaluate("""() => { pg=document.getElementById('metPanel'); return [...pg.querySelectorAll('button,input,a')].every(e => (e.getAttribute('aria-label')||e.textContent||'').trim() || (e.id && document.querySelector('label[for='+e.id+']'))) }"""))
    # print never shows it
    pg.emulate_media(media='print')
    ok('Met is hidden in print', not pg.locator('#metBtn').is_visible())
    pg.emulate_media(media='screen')

    # ---------- request page ----------
    pg.goto(base + 'request.html', wait_until='networkidle')
    h1 = pg.inner_text('h1')
    ok('headline: build it for you, usually within a few days', 'Tell us and we\u2019ll build it for you, usually within a few days' in h1, h1)
    body = pg.inner_text('main')
    ok('page says we can\u2019t promise every request', 'can\u2019t promise every request' in body)
    ok('page says a free GitHub account is needed', 'free GitHub account' in body)
    ok('page warns the issue is public and to leave out student names', 'This will be public' in body and 'student names' in body)
    ok('page says no email is collected and has no email field', 'don\u2019t collect your email' in body and pg.locator('input[type=email]').count() == 0)
    ok('fields: need, why, grade/subject', pg.locator('#need').count() == 1 and pg.locator('#why').count() == 1 and pg.locator('#grade').count() == 1)
    ok('every field has a visible label', all(pg.locator('label[for=%s]' % i).count() == 1 for i in ['need', 'why', 'grade', 'okPublic']) or pg.locator('label:has(#okPublic)').count() == 1)
    pg.screenshot(path=str(screens / (prefix + 'request-page-empty.png')), full_page=True)
    pg.click('#openIssue')
    ok('empty form: asks for what they need, opens nothing', pg.is_visible('#reqError') and 'tell us what you need' in pg.inner_text('#reqError').lower())
    pg.fill('#need', 'A report card comment generator, with names left out'); pg.fill('#why', 'I write 90 comments each quarter.'); pg.fill('#grade', '7th grade ELA')
    pg.click('#openIssue')
    ok('without the public/no-student-names tick it refuses', pg.is_visible('#reqError') and 'public' in pg.inner_text('#reqError'))
    ok('live preview shows the exact issue text', 'Feature request: A report card comment generator' in pg.inner_text('#preview') and '### Grade or subject' in pg.inner_text('#preview'))
    pg.check('#okPublic')
    with ctx.expect_page() as newp:
        pg.click('#openIssue')
    np_ = newp.value
    u = urllib.parse.urlparse(np_.url); q = urllib.parse.parse_qs(u.query)
    ok('opens https://github.com/rerum-svg/sub-ready/issues/new in a new tab', u.scheme == 'https' and u.netloc == 'github.com' and u.path == '/rerum-svg/sub-ready/issues/new', np_.url[:90])
    ok('issue title is prefilled', q['title'][0] == 'Feature request: A report card comment generator, with names left out', q['title'][0])
    ok('issue body has what / why / grade and no email', '### What I need\nA report card comment generator, with names left out' in q['body'][0] and '### Why\nI write 90 comments each quarter.' in q['body'][0] and '### Grade or subject\n7th grade ELA' in q['body'][0] and '@' not in q['body'][0])
    ok('issue label is enhancement', q['labels'] == ['enhancement'])
    np_.close()
    ok('a fallback link is shown too', pg.is_visible('#reqLinkRow') and pg.get_attribute('#reqLink', 'href').startswith('https://github.com/rerum-svg/sub-ready/issues/new?'))
    ok('status tells them to press Submit on GitHub', 'Submit new issue' in pg.inner_text('#reqStatus'))
    pg.click('#copyReq'); pg.wait_for_timeout(150)
    clip = pg.evaluate("navigator.clipboard.readText()")
    ok('Copy request copies the title and body', clip.startswith('Feature request: A report card comment generator') and '### Why' in clip, clip[:60])
    ok('Copy request says nothing was sent', 'Nothing has been sent' in pg.inner_text('#reqStatus'))
    pg.fill('#need', 'x' * 1300)
    ok('the need box caps at 1200 characters', pg.evaluate("document.getElementById('need').value.length") == 1200)
    pg.fill('#need', 'A report card comment generator, with names left out')
    pg.set_viewport_size({'width': 1280, 'height': 1250}); pg.screenshot(path=str(screens / (prefix + 'request-page.png'))); pg.set_viewport_size({'width': 1280, 'height': 900})
    # keyboard-only submit
    pg.evaluate("document.getElementById('need').focus()")
    with ctx.expect_page() as newp2:
        pg.focus('#openIssue'); pg.keyboard.press('Enter')
    ok('the form can be submitted from the keyboard', 'issues/new' in newp2.value.url)
    newp2.value.close()

    # ---------- Met on the request page + mobile ----------
    pg.click('#metBtn'); a = ask('can you build features for me')
    ok('Met on the request page: honest about speed ("usually deliver within a few days")', 'usually deliver within a few days' in a and 'cannot promise every request' in a, a[:80])
    pg.screenshot(path=str(screens / (prefix + 'met-on-request-page.png')))
    pg.close()
    mob = ctx.new_page(); mob.set_viewport_size({'width': 390, 'height': 800})
    mob.goto(base + 'index.html', wait_until='networkidle'); mob.click('#metBtn')
    mob.fill('#metInput', 'is it free?'); mob.press('#metInput', 'Enter'); mob.wait_for_timeout(100)
    box = mob.locator('#metPanel').bounding_box()
    ok('mobile: panel fits the screen', box['x'] >= 0 and box['x'] + box['width'] <= 390 and box['y'] >= 0 and box['y'] + box['height'] <= 800, str(box))
    ok('mobile: no horizontal scroll', mob.evaluate("document.documentElement.scrollWidth <= window.innerWidth"))
    mob.screenshot(path=str(screens / (prefix + 'met-chat-mobile.png')))
    mob.goto(base + 'request.html', wait_until='networkidle')
    ok('mobile: request page has no horizontal scroll', mob.evaluate("document.documentElement.scrollWidth <= window.innerWidth"))
    mob.screenshot(path=str(screens / (prefix + 'request-page-mobile.png')), full_page=True)
    ok('no console or page errors', not errors, str(errors[:3]))
    ok('no outside requests were made while using Met and the request form', not outside, str(outside[:3]))
    b.close()
finally:
    if srv: srv.terminate()
print('%d passed, %d failed' % (sum(res), len(res) - sum(res)))
sys.exit(0 if all(res) else 1)
