/* Sub-Ready request page: builds a prefilled GitHub issue. Pure logic, no network. Works in the browser and in Node tests.
   There is no server, so a request is sent by opening a prefilled new-issue page on GitHub, which the teacher submits
   with their own free GitHub account. The issue is public, so no email or student information is ever added here. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SubReadyRequest = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var REPO = 'rerum-svg/sub-ready';
  var ISSUE_URL = 'https://github.com/' + REPO + '/issues/new';
  var MAX_NEED = 1200, MAX_WHY = 800, MAX_GRADE = 80, MAX_URL = 7500;

  function clean(s, max) { return String(s == null ? '' : s).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max); }
  function oneLine(s) { return s.replace(/\s+/g, ' ').trim(); }

  // build({need, why, grade}) -> { ok, error?, title, body, text, url, tooLong }
  function build(f) {
    f = f || {};
    var need = clean(f.need, MAX_NEED), why = clean(f.why, MAX_WHY), grade = clean(f.grade, MAX_GRADE);
    if (!need) return { ok: false, error: 'Please tell us what you need.', title: '', body: '', text: '', url: '', tooLong: false };
    var t = oneLine(need); if (t.length > 60) t = t.slice(0, 57).replace(/\s+\S*$/, '') + '...';
    var title = 'Feature request: ' + t;
    var body = '### What I need\n' + need + '\n\n' + (why ? '### Why\n' + why + '\n\n' : '') + (grade ? '### Grade or subject\n' + grade + '\n\n' : '') + '---\nSent from the Sub-Ready request page. No student names or personal details.';
    var url = ISSUE_URL + '?title=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body) + '&labels=enhancement';
    var tooLong = url.length > MAX_URL;
    return { ok: true, title: title, body: body, text: title + '\n\n' + body, url: tooLong ? '' : url, tooLong: tooLong };
  }
  return { REPO: REPO, ISSUE_URL: ISSUE_URL, MAX_NEED: MAX_NEED, MAX_WHY: MAX_WHY, MAX_GRADE: MAX_GRADE, MAX_URL: MAX_URL, build: build };
});
