"""Launch checks in a real browser: anonymous counters, legal pages, mobile 375px, 404, PayPal unlock path.
Usage: python3 tests/e2e_launch.py [base_url] [prefix]
No URL = local static server, reached as http://getsubready.test:8767/ (mapped to 127.0.0.1) so the counters are not treated as localhost.
The counter service is ALWAYS stubbed, so these tests never add to the real totals. With a live URL (https://getsubready.com/),
one extra check sends a few real counts to a throwaway test namespace and reads them back from the real counter API."""
import json, re, subprocess, sys, time, pathlib, urllib.parse, urllib.request
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
screens = root / 'screens'; screens.mkdir(exist_ok=True)
base = sys.argv[1] if len(sys.argv) > 1 else None
prefix = sys.argv[2] if len(sys.argv) > 2 else ''
live = bool(base)
srv = None
if not base:
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8767', '--bind', '127.0.0.1'], cwd=root, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1); base = 'http://getsubready.test:8767/'
if not base.endswith('/'): base += '/'
host = urllib.parse.urlparse(base).netloc
res = []
def ok(name, cond, detail=''):
    res.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + name, str(detail)[:220])

PAGES = ['index.html', 'binder.html', 'compare.html', 'request.html', 'privacy.html', 'terms.html', 'refunds.html']
HIT = re.compile(r'^https://abacus\.jasoncameron\.dev/hit/([^/]+)/([^/?#]+)$')
NOT_AUTOMATED = "Object.defineProperty(navigator,'webdriver',{get:()=>false});"
PRINT_STUB = "window.print=function(){window.__printed=(window.__printed||0)+1};"
PP_STUB = "window.paypal={Buttons:function(o){window.__pp=o;return {render:function(){return Promise.resolve()}}}};"

def new_ctx(b, w=1280, h=900, scripts=(NOT_AUTOMATED, PRINT_STUB), extra=None):
    ctx = b.new_context(viewport={'width': w, 'height': h}, permissions=['clipboard-read', 'clipboard-write'], **(extra or {}))
    for s in scripts: ctx.add_init_script(s)
    hits = []; hdrs = []
    def stub(r):
        hits.append(r.request.url); hdrs.append(r.request.headers)
        r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body='{"value":1}')
    ctx.route(re.compile(r'https://abacus\.jasoncameron\.dev/.*'), stub)
    ctx.route(re.compile(r'https://github\.com/.*'), lambda r: r.fulfill(status=200, content_type='text/html', body='<title>stub</title>'))
    return ctx, hits, hdrs
def keys(hits): return [HIT.match(u).group(2) if HIT.match(u) else u for u in hits]

try:
  with sync_playwright() as p:
    b = p.chromium.launch(args=['--host-resolver-rules=MAP getsubready.test 127.0.0.1'])

    # ---------- counters: a fresh visit with ?src= ----------
    ctx, hits, hdrs = new_ctx(b)
    pg = ctx.new_page(); errors = []
    pg.on('pageerror', lambda e: errors.append(str(e))); pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    pg.goto(base + '?src=reddit', wait_until='networkidle'); pg.wait_for_timeout(300)
    ok('visit: page-index, visit and src-reddit are counted, nothing else', sorted(keys(hits)) == ['page-index', 'src-reddit', 'visit'], keys(hits))
    ok('visit: every request is a plain GET to the counter with no query string', all(HIT.match(u) for u in hits) and all(u.endswith(('/page-index', '/visit', '/src-reddit')) for u in hits))
    ok('visit: counter namespace is getsubready-com', all('/hit/getsubready-com/' in u for u in hits))
    ok('visit: no referrer, no cookie, no auth header sent to the counter', all(not h.get('referer') and not h.get('cookie') and not h.get('authorization') for h in hdrs), [h.get('referer') for h in hdrs])
    ok('visit: the site set no cookies', ctx.cookies() == [], ctx.cookies())
    n = len(hits); pg.reload(wait_until='networkidle'); pg.wait_for_timeout(300)
    ok('reload in the same tab: not counted again', len(hits) == n, keys(hits))
    pg.goto(base + 'binder.html?src=onfile', wait_until='networkidle'); pg.wait_for_timeout(300)
    ks = keys(hits)[n:]
    ok('binder, same session: page-binder and trial_start only (visit and src not repeated)', sorted(ks) == ['page-binder', 'trial_start'], ks)
    n = len(hits); pg.reload(wait_until='networkidle'); pg.wait_for_timeout(300)
    ok('binder reload: the trial start is not counted twice', len(hits) == n, keys(hits)[n:])
    # binder: build the emergency pack -> binder_pack; print
    pg.click('#emergencyBtn'); pg.wait_for_timeout(300)
    ok('binder: building a print pack counts binder_pack once', keys(hits)[n:] == ['binder_pack'], keys(hits)[n:])
    n = len(hits); pg.click('#printBtn'); pg.wait_for_timeout(300)
    ok('binder: print button counts print', keys(hits)[n:] == ['print'] and pg.evaluate('window.__printed') == 1, keys(hits)[n:])
    ok('no JS errors (counter run)', not errors, errors[:3])
    ctx.close()

    # ---------- counters: one-day tool, copy as text, print ----------
    ctx, hits, hdrs = new_ctx(b)
    pg = ctx.new_page()
    pg.goto(base, wait_until='networkidle'); pg.wait_for_timeout(200); n = len(hits)
    ok('one-day tool: step 1 not counted as seen while still at the top of the page', 'tool_seen' not in keys(hits), keys(hits))
    pg.locator('#step-input').scroll_into_view_if_needed(); pg.wait_for_timeout(400)
    ok('one-day tool: scrolling to step 1 counts tool_seen once', keys(hits)[n:] == ['tool_seen'], keys(hits)[n:])
    n = len(hits); pg.evaluate('window.scrollTo(0,0)'); pg.wait_for_timeout(300); pg.locator('#step-input').scroll_into_view_if_needed(); pg.wait_for_timeout(400)
    ok('one-day tool: scrolling back to step 1 is not counted again', keys(hits)[n:] == [], keys(hits)[n:])
    pg.check('input[name=mode][value=none]')
    pg.fill('#plan', '8:15 morning work\nreading groups\nmath pg 112 1-15 odd\nlunch 11:30\npack up')
    pg.click('#findGaps'); pg.wait_for_selector('#writeScript', state='visible'); pg.wait_for_timeout(200)
    ok('one-day tool: Find the gaps counts gaps_checked', keys(hits)[n:] == ['gaps_checked'], keys(hits)[n:])
    n = len(hits); pg.click('#writeScript'); pg.wait_for_selector('.script')
    ok('one-day tool: finishing a plan counts plan_built', keys(hits)[n:] == ['plan_built'], keys(hits)[n:])
    n = len(hits); pg.click('#copyTextBtn'); pg.wait_for_function("document.getElementById('copyTextStatus').textContent.length > 0"); pg.wait_for_timeout(200)
    ok('copy as text counts copy_text', keys(hits)[n:] == ['copy_text'], keys(hits)[n:])
    n = len(hits); pg.click('#printBtn'); pg.wait_for_timeout(200)
    ok('print counts print', keys(hits)[n:] == ['print'], keys(hits)[n:])
    ok('counts carry no plan text: nothing but the fixed key in any counter URL', all(HIT.match(u) and re.fullmatch(r'[a-z0-9_-]+', HIT.match(u).group(2)) for u in hits))
    # Subscribe click and approval (PayPal itself stubbed)
    ctx.close()
    ctx, hits, hdrs = new_ctx(b, scripts=(NOT_AUTOMATED, PRINT_STUB, PP_STUB))
    pg = ctx.new_page(); pg.goto(base, wait_until='networkidle'); pg.wait_for_timeout(200); n = len(hits)
    pg.click('#plans [data-subscribe=teacher]'); pg.wait_for_function('window.__pp'); pg.wait_for_timeout(200)
    ok('Subscribe (Teacher) click counts subscribe_teacher', keys(hits)[n:] == ['subscribe_teacher'], keys(hits)[n:])
    ok('PayPal receives the Teacher plan id from config', pg.evaluate("window.__pp.createSubscription({}, {subscription:{create:function(o){return o.plan_id}}})") == 'P-4HY43543H4125745JNMEW6UY')
    n = len(hits); pg.evaluate("window.__pp.onApprove({subscriptionID:'I-AB12CD34EF56'})"); pg.wait_for_timeout(300)
    ok('approval counts approved_teacher and unlocks the browser', keys(hits)[n:] == ['approved_teacher'] and 'I-AB12CD34EF56' in pg.text_content('[data-thanks]') and pg.evaluate("localStorage.getItem('subready.unlocked')") == '1', keys(hits)[n:])
    pg.screenshot(path=str(screens / (prefix + 'launch-thanks.png')))
    ok('thank-you panel keeps the cancel instructions and links to the binder', 'Manage automatic payments' in pg.text_content('[data-thanks]') and pg.locator('[data-thanks] a[href="binder.html"]').count() == 1)
    n = len(hits); pg.goto(base + 'binder.html', wait_until='networkidle'); pg.wait_for_timeout(300)
    ok('an unlocked browser opens the binder as Teacher plan and does not start a trial', 'trial_start' not in keys(hits)[n:] and 'Teacher plan' in pg.text_content('#accessLabel'), pg.text_content('#accessLabel'))
    ctx.close()
    ctx, hits, hdrs = new_ctx(b, scripts=(NOT_AUTOMATED, PRINT_STUB, PP_STUB))
    pg = ctx.new_page(); pg.goto(base, wait_until='networkidle'); pg.wait_for_timeout(200); n = len(hits)
    pg.click('#plans [data-subscribe=building]'); pg.wait_for_function('window.__pp'); pg.wait_for_timeout(200)
    ok('Subscribe (Building) click counts subscribe_building and uses the Building plan id', keys(hits)[n:] == ['subscribe_building'] and pg.evaluate("window.__pp.createSubscription({}, {subscription:{create:function(o){return o.plan_id}}})") == 'P-1TV20312FM9343509NMEXBEQ', keys(hits)[n:])
    n = len(hits); pg.evaluate("window.__pp.onApprove({subscriptionID:'I-ZZ99YY88XX77'})"); pg.wait_for_timeout(300)
    ok('approval counts approved_building', keys(hits)[n:] == ['approved_building'], keys(hits)[n:])
    ctx.close()
    ctx, hits, hdrs = new_ctx(b)
    pg = ctx.new_page(); pg.goto(base, wait_until='networkidle')
    pg.click('[data-restore] summary'); pg.fill('[data-restore-input]', 'hello'); pg.click('[data-restore-btn]')
    ok('a bad subscription id is rejected with a message and does not unlock', 'doesn' in pg.text_content('[data-restore-msg]') and pg.evaluate("localStorage.getItem('subready.unlocked')") is None, pg.text_content('[data-restore-msg]'))
    pg.fill('[data-restore-input]', ' i-ab12cd34ef56 '); pg.click('[data-restore-btn]')
    ok('a good subscription id (any case, with spaces) unlocks this browser', pg.evaluate("localStorage.getItem('subready.unlocked')") == '1' and pg.evaluate("localStorage.getItem('subready.subscriptionId')") == 'I-AB12CD34EF56')
    ctx.close()

    # ---------- counters: every way they are switched off ----------
    ctx, hits, _ = new_ctx(b, scripts=(NOT_AUTOMATED, "Object.defineProperty(navigator,'doNotTrack',{get:()=>'1'});"))
    pg = ctx.new_page(); pg.goto(base + '?src=reddit', wait_until='networkidle'); pg.wait_for_timeout(300)
    ok('Do Not Track: nothing is counted', hits == [], keys(hits)); ctx.close()
    ctx, hits, _ = new_ctx(b, scripts=(NOT_AUTOMATED, "Object.defineProperty(navigator,'globalPrivacyControl',{get:()=>true});"))
    pg = ctx.new_page(); pg.goto(base, wait_until='networkidle'); pg.wait_for_timeout(300)
    ok('Global Privacy Control: nothing is counted', hits == [], keys(hits)); ctx.close()
    ctx, hits, _ = new_ctx(b, scripts=())  # an automated browser (webdriver = true), like these tests
    pg = ctx.new_page(); pg.goto(base, wait_until='networkidle'); pg.wait_for_timeout(300)
    ok('automated browser: nothing is counted', hits == [], keys(hits)); ctx.close()
    ctx, hits, _ = new_ctx(b)
    pg = ctx.new_page(); pg.goto(base + '?nostats=1', wait_until='networkidle'); pg.wait_for_timeout(300)
    ok('?nostats=1: opts this browser out, nothing counted', hits == [] and pg.evaluate("localStorage.getItem('subready.nostats')") == '1', keys(hits))
    pg.goto(base + 'privacy.html', wait_until='networkidle'); pg.wait_for_timeout(300)
    ok('opt-out persists across pages', hits == [], keys(hits))
    pg.goto(base + '?nostats=0', wait_until='networkidle'); pg.wait_for_timeout(300)
    ok('?nostats=0: counting resumes', 'visit' in keys(hits), keys(hits)); ctx.close()
    ctx, hits, _ = new_ctx(b)
    pg = ctx.new_page(); pg.goto(base + '?src=notonthelist', wait_until='networkidle'); pg.wait_for_timeout(300)
    ok('unknown ?src= label is counted as src-other only', sorted(keys(hits)) == ['page-index', 'src-other', 'visit'], keys(hits)); ctx.close()
    ctx, hits, _ = new_ctx(b)
    ctx.route(re.compile(r'https://abacus\.jasoncameron\.dev/.*'), lambda r: r.abort())  # counter service down
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(base, wait_until='networkidle'); pg.wait_for_timeout(300)
    pg.check('input[name=mode][value=none]'); pg.fill('#plan', '8:15 morning work\nlunch 11:30'); pg.click('#findGaps'); pg.wait_for_selector('#writeScript', state='visible'); pg.click('#writeScript'); pg.wait_for_selector('.script')
    ok('counter service down: the site still works and throws no errors', not errs and pg.locator('.script').count() >= 1, errs[:2]); ctx.close()

    # ---------- legal pages, footers, Met links ----------
    ctx, hits, _ = new_ctx(b)
    pg = ctx.new_page()
    for name in PAGES:
        r = pg.goto(base + name, wait_until='networkidle')
        links = pg.eval_on_selector_all('footer a', 'els => els.map(e => e.getAttribute("href"))')
        ok(name + ': loads (HTTP %s) and footer links Privacy, Terms, Refunds' % r.status, r.status == 200 and all(x in links for x in ['privacy.html', 'terms.html', 'refunds.html']), links)
    for name, must in [('privacy.html', ['Abacus', 'Do Not Track', '?nostats=1']), ('terms.html', ['$5 per month', 'Manage automatic payments', 'not legal, medical']), ('refunds.html', ['within 7 days of your first charge', 'Manage automatic payments'])]:
        pg.goto(base + name, wait_until='networkidle'); t = pg.text_content('main')
        ok(name + ': key text present on the rendered page', all(m in t for m in must))
    ctx.close()

    # ---------- mobile 375px on every page ----------
    ctx, hits, _ = new_ctx(b, w=375, h=812, extra={'is_mobile': True, 'has_touch': True, 'device_scale_factor': 2})
    pg = ctx.new_page()
    for name in PAGES + ['binder.html?src=onfile']:
        pg.goto(base + name, wait_until='networkidle'); pg.wait_for_timeout(200)
        w = pg.evaluate('[document.documentElement.scrollWidth, document.documentElement.clientWidth]')
        wide = pg.evaluate("Array.from(document.querySelectorAll('body *')).filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > 376 && getComputedStyle(e).position !== 'fixed' && !e.closest('table, .compare-wrap, pre, .seat-editor, .chart-scroll, [hidden]') }).slice(0, 4).map(e => e.tagName + '.' + e.className)")
        ok('375px ' + name + ': no sideways scrolling (%s of %s)' % (w[0], w[1]), w[0] <= w[1] + 1 and not wide, wide)
        small = pg.evaluate("Array.from(document.querySelectorAll('.btn, button')).filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !e.closest('[hidden], .chart-scroll, .seat-editor') && !e.classList.contains('small') && !e.classList.contains('chip-name') && r.height < 36 }).slice(0, 3).map(e => e.textContent.trim().slice(0, 20) + ' ' + Math.round(e.getBoundingClientRect().height))")
        ok('375px ' + name + ': regular buttons are at least 36px tall', not small, small)
    pg.goto(base, wait_until='networkidle'); pg.screenshot(path=str(screens / (prefix + 'mobile-375-index.png')), full_page=False)
    pg.goto(base + 'privacy.html', wait_until='networkidle'); pg.screenshot(path=str(screens / (prefix + 'mobile-375-privacy.png')), full_page=True)
    pg.goto(base + 'binder.html', wait_until='networkidle'); pg.screenshot(path=str(screens / (prefix + 'mobile-375-binder.png')), full_page=False)
    pg.goto(base, wait_until='networkidle')
    pg.click('#metBtn'); pg.wait_for_timeout(300)
    r = pg.evaluate("(() => { const e = document.getElementById('metPanel').getBoundingClientRect(); return [e.left, e.right, e.top, e.bottom, innerWidth, innerHeight] })()")
    ok('375px: Met panel fits inside the screen', r[0] >= 0 and r[1] <= r[4] and r[2] >= 0 and r[3] <= r[5], r)
    pg.screenshot(path=str(screens / (prefix + 'mobile-375-met.png')))
    ctx.close()

    # ---------- 404 ----------
    ctx, hits, _ = new_ctx(b)
    pg = ctx.new_page()
    r = pg.goto(base + 'definitely-not-a-page.html')
    if live:
        ok('404: unknown address gets HTTP 404 and our own page', r.status == 404 and 'That page isn' in pg.text_content('main') and pg.locator('a[href="/privacy.html"]').count() == 1, r.status)
        r2 = pg.goto(base + 'a/b/c/nope', wait_until='networkidle')
        ok('404: nested address still styled (absolute paths)', r2.status == 404 and pg.evaluate("getComputedStyle(document.querySelector('header.site')).display") != 'inline', r2.status)
    else:
        r = pg.goto(base + '404.html')
        ok('404.html renders with the site header and links', r.status == 200 and 'That page isn' in pg.text_content('main') and pg.locator('a[href="/#tool"]').count() >= 1)
    ctx.close()

    # ---------- live only: real counter round trip into a throwaway namespace ----------
    if live:
        ns = 'getsubready-livetest-' + str(int(time.time()))
        ctx = b.new_context(viewport={'width': 1280, 'height': 900}); ctx.add_init_script(NOT_AUTOMATED)
        seen = []
        def reroute(r):
            u = r.request.url.replace('/hit/getsubready-com/', '/hit/' + ns + '/'); seen.append(u); r.continue_(url=u)
        ctx.route(re.compile(r'https://abacus\.jasoncameron\.dev/.*'), reroute)
        pg = ctx.new_page(); pg.goto(base + '?src=pack', wait_until='networkidle'); pg.wait_for_timeout(2500)
        vals = {}
        for k in ['visit', 'page-index', 'src-pack']:
            for _ in range(3):
                try:
                    vals[k] = json.load(urllib.request.urlopen('https://abacus.jasoncameron.dev/get/%s/%s' % (ns, k), timeout=15))['value']; break
                except Exception as e:
                    vals[k] = str(e); time.sleep(1.5)
        ok('LIVE: real counter API received visit, page-index and src-pack from the live site (test namespace %s)' % ns, vals == {'visit': 1, 'page-index': 1, 'src-pack': 1}, vals)
        ctx.close()
    b.close()
finally:
    if srv: srv.terminate()
print('%d passed, %d failed' % (sum(res), len(res) - sum(res)))
sys.exit(0 if all(res) else 1)
