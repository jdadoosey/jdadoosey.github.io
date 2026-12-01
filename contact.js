// Contact form: switches between photography and product design questions, then opens the visitor's email app with the message filled in.
(function () {
  var form = document.getElementById('contact-form');
  if (!form) return;
  var TO = 'Jeffreydanieladoosey@gmail.com';
  var PROMPT = {
    'Photography': 'Tell me about the day, the people, and the feeling you want.',
    'Product Design': 'What are you building, and where do you need design help?'
  };
  var message = form.elements.Message, sent = form.querySelector('.sent'), copy = form.querySelector('.copy');
  var kind = function () { return form.querySelector('[name=Inquiry]:checked').value; };

  var sync = function () {
    var k = kind();
    form.querySelectorAll('.kind-fields').forEach(function (f) { f.hidden = f.disabled = f.dataset.kind !== k; });
    message.placeholder = PROMPT[k];
    grow();
  };
  var grow = function () { message.style.height = 'auto'; message.style.height = message.scrollHeight + 'px'; };
  // empty menus and dates are shown in the placeholder colour
  var mark = function () {
    form.querySelectorAll('select, input[type=date]').forEach(function (el) { el.classList.toggle('empty', !el.value); });
  };

  // contact.html#product-design opens straight on that tab
  var applyHash = function () {
    if (location.hash === '#product-design') form.querySelector('[value="Product Design"]').checked = true;
    if (location.hash === '#photography') form.querySelector('[value="Photography"]').checked = true;
    sync();
  };
  form.addEventListener('change', function (e) { if (e.target.name === 'Inquiry') { sync(); sent.hidden = true; } mark(); });
  form.addEventListener('input', mark);
  message.addEventListener('input', grow);
  window.addEventListener('resize', grow);
  window.addEventListener('hashchange', applyHash);
  window.addEventListener('pageshow', function () { sync(); mark(); });
  applyHash(); mark();

  var compose = function () {
    var v = function (n) { return (form.elements[n].value || '').trim(); };
    var lines = ['Name: ' + v('Name'), 'Email: ' + v('Email')];
    form.querySelectorAll('.kind-fields:not([hidden]) [name]').forEach(function (el) {
      if (el.value.trim()) lines.push(el.name + ': ' + el.value.trim());
    });
    return { subject: kind() + ' inquiry from ' + v('Name'), body: lines.join('\n') + '\n\n' + v('Message') };
  };
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var m = compose();
    sent.hidden = false;
    copy.textContent = 'Copy message';
    window.location.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(m.subject) + '&body=' + encodeURIComponent(m.body.replace(/\n/g, '\r\n'));
  });
  copy.addEventListener('click', function () {
    var m = compose(), text = m.subject + '\n\n' + m.body;
    var done = function () { copy.textContent = 'Copied'; };
    var fallback = function () {
      var t = document.createElement('textarea');
      t.value = text; document.body.appendChild(t); t.select();
      try { if (document.execCommand('copy')) done(); } catch (err) { /* copying unavailable */ }
      t.remove();
    };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  });
})();
