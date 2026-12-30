window.loadLetter().then(function (d) {
  window.renderLetter(d, document.getElementById('mount'));
}).catch(function () {
  document.getElementById('mount').textContent = 'Letter load nahi ho saka. Server check karein.';
});
document.getElementById('printBtn').addEventListener('click', function () { window.print(); });
