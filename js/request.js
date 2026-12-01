/* Sub-Ready request page UI. Nothing is sent until the teacher clicks through and submits on GitHub. */
(function () {
  'use strict';
  var R = window.SubReadyRequest;
  var $ = function (id) { return document.getElementById(id); };
  var form = $('reqForm');
  if (!form || !R) return;

  function fields() { return { need: $('need').value, why: $('why').value, grade: $('grade').value }; }
  function status(msg) { $('reqStatus').textContent = msg || ''; }
  function error(msg) { var e = $('reqError'); e.hidden = !msg; e.textContent = msg || ''; }

  function refresh() {
    var f = fields();
    $('needCount').textContent = String(f.need.length);
    var b = R.build(f);
    $('preview').textContent = b.ok ? b.text : 'Fill in what you need above.';
    return b;
  }
  ['need', 'why', 'grade'].forEach(function (id) { $(id).addEventListener('input', function () { refresh(); error(''); status(''); }); });
  $('okPublic').addEventListener('change', function () { error(''); });

  function validate() {
    var b = refresh();
    if (!b.ok) { error(b.error); $('need').focus(); return null; }
    if (!$('okPublic').checked) { error('Please confirm that you understand this will be public and has no student names.'); $('okPublic').focus(); return null; }
    error(''); return b;
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var b = validate(); if (!b) return;
    if (b.tooLong) { error('That request is too long to open as a link. Use Copy request, or shorten it a little.'); return; }
    var w = null;
    try { w = window.open(b.url, '_blank'); if (w) w.opener = null; } catch (e) { w = null; }
    $('reqLink').href = b.url; $('reqLinkRow').hidden = false;
    status(w ? 'Opened GitHub in a new tab. Press "Submit new issue" there to send it.' : 'Your browser blocked the new tab. Use the link below.');
  });

  $('copyReq').addEventListener('click', function () {
    var b = validate(); if (!b) return;
    function done(ok) { status(ok ? 'Copied. Nothing has been sent.' : 'Couldn\u2019t copy automatically. Select the preview text and copy it.'); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(b.text).then(function () { done(true); }, function () { done(false); });
    else {
      var ta = document.createElement('textarea'); ta.value = b.text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta); done(ok);
    }
  });
  refresh();
})();
