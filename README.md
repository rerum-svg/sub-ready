# Sub-Ready

A free, static web tool for teachers: paste rough sub-plan notes, answer 5–8 targeted questions, and print a minute-by-minute substitute script.

- **No backend, no build step, no accounts, no cookies.** Plain HTML/CSS/vanilla JS. The only thing counted is anonymous events (see **Anonymous counters** below).
- **The AI only reorganizes the teacher's own words.** Plain code handles times, layout, validation and checks. Anything the teacher didn't provide prints as *"Not provided — ask the office."* Any line that uses words not found in the teacher's notes is marked **Check**.
- **Privacy:** student names are swapped for `[STUDENT_n]` tokens on the device before any AI step, and restored only in the final output. Nothing is uploaded.

## Plans and payment

- **The one-day tool is free.** The class binder has a **3-day free trial** that starts the first time the binder is opened in a browser (`localStorage` keys `subready.trialStart` and `subready.trialDays`). A trial already in progress keeps the length it started with. After that it asks for the **Teacher plan ($5/month)** or the **Building plan ($49/month)**, both PayPal subscriptions in David's own PayPal business account.
- **Nothing is ever deleted when a trial ends.** The binder is shown read-only (editing, import, delete and printing paused) and **Export always works**.
- **PayPal loads only after a Subscribe click** (`js/paypal.js`). Before that, no page makes any outside request. Only the plan id goes to PayPal; no class or student data.
- After approval, a thank-you panel shows the PayPal subscription ID, and `subready.unlocked` + `subready.subscriptionId` are saved locally. **Restore on another device**: paste the ID to unlock that browser. This is honor-based: there's no server, so the ID is not checked with PayPal.
- Switch: `TRIAL_ON` in `js/config.js` (false = binder free for everyone). An empty plan id shows that plan as "coming soon". Trial math and unlock logic: `js/plan-core.js`.
- Every printed pack and end-of-day note ends with "Made with Sub-Ready (free)", `https://getsubready.com/?src=pack` and a QR drawn on the device. `?src=` labels from a fixed list are counted anonymously (see **Anonymous counters**).

## Class binder

`binder.html` lets a teacher set up once and reuse it:

- **Saved class profile.** Whole-room info (arrival, bathroom, emergency procedures, health notes, dismissal, what to leave done, contacts by role) plus one profile per period or section (times, routines, seating and help notes, helpers, supplies, any-day plan). It is saved only in this browser (`localStorage` key `subready.binder.v1`). **Export** and **Import** move it between computers as `sub-ready-binder.json`.
- **Reusable emergency plan.** One no-prep plan built from the profile and each period's any-day plan, printable any time.
- **Several periods in one day plan.** Tick the periods, type today's lesson for any of them (blank uses the any-day plan), and build one pack.
- **Front-office print pack.** Cover sheet, schedule, one page per period and an emergency sheet. Each sheet prints on its own page.
- **Gap check on the binder.** Lists what a stranger would still need. "Gap-check this period" sends one period to the one-day tool in the same tab (via `sessionStorage`), with the listed student names pre-filled so they're masked before any AI step.
- The binder code makes no network calls and never leaves the browser unless the teacher exports it.

`compare.html` lists only facts each competitor publishes, with a source link and the date checked.

## Newer binder features

- **The sub's end-of-day note:** every print pack ends with a short form for the sub. If the teacher adds their own email or mobile number, the form also prints QR codes (drawn on the device with `js/vendor/qrcode.js`, MIT) that open a prefilled `mailto:` or `sms:` addressed to the teacher. The prefilled text has only the room and date, never student names. Sub-Ready sends nothing.
- **Seating chart per period:** a grid up to 10 x 10. Click a name and then a seat, or drag names onto seats (and seats onto seats to move). Each seat has a first name, how to say it and a short note. Saved only in this browser, printed on one page after that period. Every chart name and pronunciation-list name is added to the names hidden before any AI step.
- **Quick-win fields:** must-follow rules, phone policy, things students may tell you, a go-to adult nearby, name pronunciation. Printed on the schedule page only when filled in.
- **Shared school file (Building plan):** export a school-wide JSON (bell schedule, procedures, contacts by role, any-day lesson bank) and import it into each teacher's binder. It fills blanks only, never overwrites a teacher's own text, and never contains student data (lines that mention a binder name are dropped on export). No live sync.
- **Pass-the-page story:** a paper writing activity (groups, timed turns, pass the page) added to a period's pack. No devices or accounts.

## Look

Frosted-glass design in plain CSS: translucent panels with `backdrop-filter` blur and saturate, layered gradients, system font stack, no outside fonts or CDNs. Solid fallbacks for browsers without `backdrop-filter` and for `prefers-reduced-transparency`; no motion with `prefers-reduced-motion`; print is plain black on white. `node tests/run-design-tests.js` checks AA contrast of the text colours against the worst-case backdrop.

## How the AI step runs

1. **On-device (Chrome built-in Prompt API / Gemini Nano).** The app feature-detects `'LanguageModel' in self`, then calls `LanguageModel.availability({expectedInputs:[{type:'text',languages:['en']}], expectedOutputs:[{type:'text',languages:['en']}]})`. The result is one of `available`, `downloadable`, `downloading` or `unavailable`. The session is created with `LanguageModel.create(...)` (with a download `monitor`) from a button click, and `session.prompt(text, { responseConstraint: jsonSchema })` returns the JSON.
   - Requirements (Chrome docs, checked Nov 2026): desktop Chrome 148+ on Windows/macOS/Linux/Chromebook Plus, 22 GB free disk, and a GPU with >4 GB VRAM or 16 GB RAM with 4+ cores. It does not run on Android, iOS or regular Chromebooks.
2. **Copy-paste (any device).** The app shows a ready-made prompt with names already hidden. The teacher pastes it into any chatbot, then pastes the reply back. The parser tolerates prose around the reply, unterminated code fences, trailing commas, smart quotes, unquoted keys, single quotes, comments and truncated replies.
3. **No AI.** Built-in checklist questions plus a basic script built from the teacher's own lines.

## Files

```
index.html        landing + tool (one page)
styles.css        warm, mobile-readable design + print stylesheet
binder.html       class binder, emergency plan, multi-period plan, print pack
compare.html      sourced comparison with other sub-plan tools
js/config.js      PayPal client id, plan ids, TRIAL_ON / TRIAL_DAYS
js/plan-core.js   trial clock, local unlock, restore (pure, Node-testable)
js/paypal.js      pricing cards; loads the PayPal SDK only on a Subscribe click; thank-you + restore
js/vendor/qrcode.js  MIT QR code generator (Kazuhiko Arase), used for the end-of-day note QR codes
js/binder-core.js binder logic: validation, save/load, export/import, gap check, print pack
js/binder.js      binder UI
js/core.js        pure logic: masking, lint, prompts, JSON repair, time math, grounding, render
js/app.js         UI wiring
tests/            node unit/pipeline tests + Playwright browser E2E/screenshots
screens/          screenshots
```

## Tests

```bash
node tests/run-tests.js              # pipeline + edge cases -> tests/RESULTS.md, tests/out/*.html
node tests/run-binder-tests.js       # binder: save/reload, export/import, flag, gap check, print pack -> tests/BINDER-RESULTS.md
node tests/run-design-tests.js       # frosted-glass look: AA contrast, fallbacks, reduced motion, plain print, honest what's-new -> tests/DESIGN-RESULTS.md
python3 tests/e2e_binder.py          # binder in a real browser, incl. print-to-PDF page count
python3 tests/e2e_screens.py         # browser E2E on a local server -> screens/*.png
python3 tests/e2e_screens.py https://<live-url>/ live-   # same checks against a deployed URL
```

## Deploy (free)

### GitHub Pages

```bash
gh repo create <owner>/sub-ready --public --source=. --remote=origin --push \
  --description "Free tool: turn rough notes into a sub plan a stranger can follow. Runs in your browser."
gh api -X POST repos/<owner>/sub-ready/pages -f "source[branch]=main" -f "source[path]=/"
gh api repos/<owner>/sub-ready/pages --jq .html_url   # -> https://<owner>.github.io/sub-ready/
```

The `.nojekyll` file makes Pages serve files as-is. Note that the owner name becomes part of the URL (`<owner>.github.io`).

### Cloudflare Pages

Dashboard: Workers & Pages → Create → Pages → connect the GitHub repo. Build command: *(none)*. Output directory: `/`.
Or with the CLI: `npx wrangler pages deploy . --project-name sub-ready`. You get `https://sub-ready.pages.dev`, a URL with no owner name in it.

## Turning on paid plans later

Everything is controlled in `js/config.js`:

- Today: `PRO_URL: ''`, `EARLY_ACCESS: true`. The binder is free and labeled "Free early access". Plan buttons say "coming soon" and link nowhere.
- When a checkout link exists, set `PRO_URL` to it and `EARLY_ACCESS: false`. The binder then shows a "Get the Teacher plan" button, and opens for browsers holding the unlock (`localStorage['subready.unlocked'] = '1'`, to be set by a post-checkout page). Planned prices are $5/month (Teacher) and $49/month (Building). With no server the unlock is honor-based, which is the trade-off for storing no student data.

## Anonymous counters (launch, Dec 2 2026)

`js/analytics.js` adds +1 to named counters on the free, no-account Abacus API (`https://abacus.jasoncameron.dev/hit/getsubready-com/<event>`). No cookies, no IDs, no referrer, no page address, nothing typed. Skipped for Do Not Track, Global Privacy Control, localhost/file pages, automated browsers (`navigator.webdriver`, so tests never count) and browsers opted out with `?nostats=1` (`?nostats=0` undoes it). Config: `ANALYTICS_ON`, `ANALYTICS_NS`, `ANALYTICS_SRC` in `js/config.js`. `privacy.html` states exactly what is counted; change both together.

Events: `visit` (once per tab session), `page-<name>`, `src-<label>` (labels on the `ANALYTICS_SRC` list, otherwise `src-other`), `trial_start`, `tool_seen` (step 1 of the one-day tool scrolled into view, once per tab), `gaps_checked` (Find the gaps run), `plan_built`, `try_example`, `binder_pack`, `copy_text`, `print`, `subscribe_teacher|building`, `approved_teacher|building`.

**Read the totals:** `scripts/stats.sh` (read-only), or one counter: `curl -s https://abacus.jasoncameron.dev/get/getsubready-com/visit`. Caveats: the counters are public and unauthenticated, so anyone who knows a name can raise it; treat them as a rough guide. They are all-time totals, and a counter expires after 6 months without a hit or read. PayPal's own dashboard is the only real source for revenue.

## Legal pages

`privacy.html`, `terms.html`, `refunds.html` (linked from every footer), `404.html`. The refund policy (full refund if asked within 7 days of the first charge) is a proposal that needs the owner's approval. There is no private contact address yet, so contact and refund requests go through the request page (public GitHub issues).

## Tests

`node tests/run-tests.js`, `run-binder-tests.js`, `run-help-tests.js`, `run-design-tests.js`, `run-launch-tests.js`, then `python3 tests/e2e_screens.py`, `e2e_binder.py`, `e2e_help.py`, `e2e_launch.py` (no URL = local server; pass `https://getsubready.com/` for the live run).
