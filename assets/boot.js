(function () {
  var root = document.documentElement;
  root.classList.add('js');
  try { var m = localStorage.getItem('foxos-motion'); if (m === 'on' || m === 'off') root.setAttribute('data-motion', m); } catch (e) { /* التخزينُ غيرُ متاح */ }
})();
