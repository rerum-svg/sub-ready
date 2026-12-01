/* Met, Sub-Ready's help chat (UI). A floating "Ask Met" button on every page opens an accessible chat panel.
   Everything runs in this browser tab: no network calls, nothing typed is stored or sent. Answers come from js/help-core.js. */
(function () {
  'use strict';
  var H = window.SubReadyHelp;
  var CFG = window.SUB_READY_CONFIG || {};
  if (!H || document.getElementById('metBtn')) return;

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }

  var btn = el('button', { type: 'button', id: 'metBtn', 'class': 'met-btn no-print', 'aria-expanded': 'false', 'aria-controls': 'metPanel' }, [
    el('span', { 'class': 'met-ico', 'aria-hidden': 'true', text: '?' }),
    el('span', { text: 'Ask Met' })
  ]);

  var log = el('div', { id: 'metLog', 'class': 'met-log', role: 'log', 'aria-live': 'polite', 'aria-label': 'Conversation with Met', tabindex: '0' });
  var closeBtn = el('button', { type: 'button', id: 'metClose', 'class': 'met-close', 'aria-label': 'Close Met chat', text: '\u00d7' });
  var input = el('input', { type: 'text', id: 'metInput', autocomplete: 'off', maxlength: '300', placeholder: 'Type your question', enterkeyhint: 'send' });
  var send = el('button', { type: 'submit', 'class': 'btn small', id: 'metSend', text: 'Send' });
  var chips = el('div', { 'class': 'met-chips', role: 'group', 'aria-label': 'Suggested questions' });
  var form = el('form', { id: 'metForm', 'class': 'met-form' }, [
    el('label', { 'class': 'sr-only', 'for': 'metInput', text: 'Your question for Met' }), input, send
  ]);
  var panel = el('section', { id: 'metPanel', 'class': 'met-panel no-print', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'metTitle', hidden: '' }, [
    el('div', { 'class': 'met-head' }, [el('h2', { id: 'metTitle', text: 'Ask Met' }), closeBtn]),
    log, chips, form,
    el('p', { 'class': 'met-foot' }, [
      document.createTextNode('Met answers from the facts on this site, in your browser. Nothing you type is sent anywhere. Not what you need? '),
      el('a', { href: 'request.html', text: 'Request a feature' }), document.createTextNode('.')
    ])
  ]);
  document.body.appendChild(btn); document.body.appendChild(panel);

  function scroll() { log.scrollTop = log.scrollHeight; }
  function say(who, text, extra) {
    var m = el('div', { 'class': 'met-msg met-' + who });
    m.appendChild(el('span', { 'class': 'sr-only', text: who === 'bot' ? 'Met says: ' : 'You said: ' }));
    m.appendChild(el('p', { text: text }));
    if (extra) extra(m);
    log.appendChild(m); scroll(); return m;
  }
  function sayAnswer(res) {
    say('bot', res.answer, function (m) {
      var links = res.links || [];
      if (links.length) {
        var p = el('p', { 'class': 'met-links' });
        links.forEach(function (l, i) { if (i) p.appendChild(document.createTextNode(' \u00b7 ')); p.appendChild(el('a', { href: l.href, text: l.text })); });
        m.appendChild(p);
      }
      if (res.related && res.related.length) {
        var r = el('p', { 'class': 'met-related' }); r.appendChild(document.createTextNode('Related: '));
        res.related.forEach(function (x) { r.appendChild(el('button', { type: 'button', 'class': 'met-link-btn', 'data-faq': x.id, text: x.question })); });
        m.appendChild(r);
      }
    });
  }
  function ask(text) {
    text = String(text || '').trim(); if (!text) return;
    say('user', text); sayAnswer(H.answer(text, CFG));
  }
  function askId(id) {
    var res = H.byId(id, CFG); if (!res) return;
    say('user', res.question); sayAnswer(res);
  }

  H.SUGGESTED.forEach(function (id) {
    var r = H.byId(id, CFG);
    chips.appendChild(el('button', { type: 'button', 'class': 'met-chip', 'data-faq': id, text: r.question.replace(/\?$/, '') + '?' }));
  });

  var started = false;
  function open() {
    panel.hidden = false; btn.setAttribute('aria-expanded', 'true');
    if (!started) { started = true; say('bot', H.GREETING); }
    input.focus();
  }
  function close(returnFocus) {
    panel.hidden = true; btn.setAttribute('aria-expanded', 'false');
    if (returnFocus !== false) btn.focus();
  }
  btn.addEventListener('click', function () { if (panel.hidden) open(); else close(); });
  closeBtn.addEventListener('click', function () { close(); });
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); close(); } });
  form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value; input.value = ''; ask(v); input.focus(); });
  panel.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.getAttribute && t.getAttribute('data-faq')) { askId(t.getAttribute('data-faq')); input.focus(); return; }
    var a = t && t.closest ? t.closest('a[href]') : null;
    if (a && a.pathname === location.pathname && a.hash) close(false); // same-page jump: get out of the way
  });
  window.SubReadyMet = { open: open, close: close, ask: ask };
})();
