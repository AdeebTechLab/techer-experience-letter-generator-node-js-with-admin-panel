(function () {
  var data = {};
  var mount = document.getElementById('mount');
  var msg = document.getElementById('msg');
  function show(text, ok) { msg.textContent = text; msg.className = 'message ' + (ok ? 'ok' : 'err'); }
  function collect() {
    document.querySelectorAll('[data-field]').forEach(function (input) {
      data[input.getAttribute('data-field')] = input.value;
    });
    document.getElementById('signatureColorHex').textContent = data.signatureColor || '';
    return data;
  }
  function fill() {
    document.querySelectorAll('[data-field]').forEach(function (input) {
      input.value = data[input.getAttribute('data-field')] || '';
    });
    document.getElementById('signatureColorHex').textContent = data.signatureColor || '';
    window.renderLetter(data, mount);
  }
  window.loadLetter().then(function (d) { data = d; fill(); })
    .catch(function () { show('Data load nahi ho saka.', false); });

  document.querySelectorAll('[data-field]').forEach(function (input) {
    input.addEventListener('input', function () { window.renderLetter(collect(), mount); });
  });
  document.getElementById('saveBtn').addEventListener('click', function () {
    fetch('/api/letter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(collect()) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (res.ok) { data = res.j; show('Save ho gaya. Output page par naya letter nazar aayega.', true); }
        else show(res.j.error || 'Save nahi ho saka.', false);
      });
  });
  document.getElementById('resetBtn').addEventListener('click', function () {
    fetch('/api/reset', { method: 'POST' }).then(function (r) { return r.json(); })
      .then(function (d) { data = d; fill(); show('Sample data wapas aa gaya.', true); });
  });
})();
