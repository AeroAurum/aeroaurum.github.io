// The shared locale links are set at load. Reflect later section jumps too.
window.addEventListener('hashchange', function () {
  if (window.V2) window.V2.syncLang();
});
