/* Sub-Ready anonymous counters. No cookies, no accounts, no personal data, no class or student content.
   Each event is ONE request to the free Abacus counter API (https://abacus.jasoncameron.dev) that adds 1 to a named
   counter, for example .../hit/getsubready-com/visit. The request carries no page address, no referrer, no ID and no
   cookie, and the counter name is a fixed word from the list below (or a ?src= label from the allowed list).
   Skipped entirely when: the browser sends Do Not Track or Global Privacy Control, the page is opened from localhost or
   a file, the browser is automated (navigator.webdriver, so tests never count), or this browser opted out
   (open any page with ?nostats=1; ?nostats=0 turns it back on).
   Read the totals with scripts/stats.sh (it only reads). */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.SubReadyStats = api; api.init(); }
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';
  var API = 'https://abacus.jasoncameron.dev/hit/';
  var DEFAULT_NS = 'getsubready-com';
  var EVENTS = ['visit', 'trial_start', 'binder_pack', 'tool_seen', 'gaps_checked', 'plan_built', 'try_example', 'copy_text', 'print',
    'subscribe_teacher', 'subscribe_building', 'approved_teacher', 'approved_building'];
  var PAGES = ['index', 'binder', 'compare', 'request', 'privacy', 'terms', 'refunds'];
  var SRC_DEFAULT = ['pack', 'text', 'principal', 'onfile', 'x', 'reddit', 'facebook', 'producthunt', 'directory', 'school', 'friend'];
  var SESSION_FLAG = 'subready.counted.';
  var OPT_OUT = 'subready.nostats';

  function cfg() { return (root && root.SUB_READY_CONFIG) || {}; }
  function ns() { var n = cfg().ANALYTICS_NS; return /^[A-Za-z0-9_.-]{3,60}$/.test(n || '') ? n : DEFAULT_NS; }
  function srcList() { var l = cfg().ANALYTICS_SRC; return Array.isArray(l) ? l : SRC_DEFAULT; }

  // key rules: letters, digits, underscore, dash only. Anything else is rejected, never sent.
  function validKey(k) { return typeof k === 'string' && /^[a-z0-9_-]{1,40}$/.test(k); }
  function urlFor(key, namespace) { return validKey(key) ? API + (namespace || ns()) + '/' + key : ''; }
  // ?src=Reddit -> 'src-reddit'; a label that is not on the allowed list -> 'src-other'; none -> ''.
  function srcKey(search, list) {
    var m = /[?&]src=([^&#]*)/.exec(search || '');
    if (!m) return '';
    var v = ''; try { v = decodeURIComponent(m[1]).toLowerCase().trim(); } catch (e) { return 'src-other'; }
    if (!v) return '';
    return (list || srcList()).indexOf(v) >= 0 && validKey('src-' + v) ? 'src-' + v : 'src-other';
  }
  function pageName(pathname) {
    var f = String(pathname || '/').split('/').pop().replace(/\.html$/, '');
    return !f ? 'index' : (PAGES.indexOf(f) >= 0 ? f : '');
  }
  // env: { host, protocol, dnt, gpc, webdriver, optedOut, enabledCfg }
  function allowed(env) {
    if (env.enabledCfg === false) return false;
    if (env.dnt === '1' || env.dnt === 'yes' || env.gpc === true) return false;
    if (env.webdriver === true) return false;
    if (env.optedOut) return false;
    if (env.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(env.host || '')) return false;
    return true;
  }

  function memStore() { var m = {}; return { getItem: function (k) { return k in m ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; } }; }
  function safe(kind) { try { var s = root[kind]; s.setItem('subready.t', '1'); s.removeItem('subready.t'); return s; } catch (e) { return memStore(); } }

  function env() {
    var n = root.navigator || {}, loc = root.location || {};
    var local = safe('localStorage');
    return { host: loc.hostname, protocol: loc.protocol, dnt: n.doNotTrack || root.doNotTrack || '', gpc: n.globalPrivacyControl === true,
      webdriver: n.webdriver === true, optedOut: local.getItem(OPT_OUT) === '1', enabledCfg: cfg().ANALYTICS_ON };
  }
  function send(url) {
    try {
      if (typeof root.fetch === 'function') { root.fetch(url, { mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true, cache: 'no-store' }).catch(function () {}); return true; }
      var i = new Image(); i.referrerPolicy = 'no-referrer'; i.src = url; return true;
    } catch (e) { return false; }
  }
  // count(key): sends one +1 for a known event key. Returns true if a request was made.
  function count(key) {
    if (EVENTS.indexOf(key) < 0 && !/^page-[a-z]+$/.test(key) && !/^src-[a-z0-9-]+$/.test(key)) return false;
    if (!allowed(env())) return false;
    var u = urlFor(key); return u ? send(u) : false;
  }
  // once(key): same, but at most once per browser tab session (sessionStorage; cleared when the tab closes).
  function once(key) {
    var s = safe('sessionStorage');
    if (s.getItem(SESSION_FLAG + key) === '1') return false;
    var ok = count(key);
    if (ok) s.setItem(SESSION_FLAG + key, '1');
    return ok;
  }
  function init() {
    var loc = root.location || {};
    var q = /[?&]nostats=([01])/.exec(loc.search || '');
    if (q) { var l = safe('localStorage'); if (q[1] === '1') l.setItem(OPT_OUT, '1'); else l.removeItem(OPT_OUT); }
    var p = pageName(loc.pathname);
    if (p) once('page-' + p);
    var s = safe('sessionStorage');
    if (s.getItem(SESSION_FLAG + 'visit') !== '1') { // first page of this tab session: count the visit and where it came from
      if (once('visit')) { var k = srcKey(loc.search); if (k) count(k); }
    }
  }
  return { API: API, EVENTS: EVENTS, PAGES: PAGES, SRC_DEFAULT: SRC_DEFAULT, validKey: validKey, urlFor: urlFor, srcKey: srcKey, pageName: pageName, allowed: allowed, count: count, once: once, init: init };
});
