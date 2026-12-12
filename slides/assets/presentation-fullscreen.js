(() => {
  'use strict';
  const status = document.getElementById('present-status');
  const root = document.documentElement;
  let pending = false;

  async function toggleFullscreen() {
    if (pending) return;
    pending = true;
    status.textContent = '';
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (root.requestFullscreen) {
        await root.requestFullscreen({ navigationUI: 'hide' });
      } else {
        throw new Error('unsupported');
      }
    } catch (error) {
      status.textContent = 'Fullscreen could not start. Open this index.html directly in Chrome and press F again.';
    } finally {
      pending = false;
    }
  }

  window.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() !== 'f' || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    toggleFullscreen();
  }, true);
  document.addEventListener('fullscreenchange', () => {
    root.classList.toggle('presentation-fullscreen', Boolean(document.fullscreenElement));
  });
})();
