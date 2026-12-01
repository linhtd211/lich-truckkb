(() => {
  const activeListener = { passive: false };
  const preventZoom = event => event.preventDefault();

  // WebKit exposes pinch gestures even when it ignores the viewport scale limits.
  document.addEventListener('gesturestart', preventZoom, activeListener);
  document.addEventListener('gesturechange', preventZoom, activeListener);

  const preventPinch = event => {
    if (event.touches.length > 1) preventZoom(event);
  };
  document.addEventListener('touchstart', preventPinch, activeListener);
  document.addEventListener('touchmove', preventPinch, activeListener);

  document.addEventListener('wheel', event => {
    if (event.ctrlKey) preventZoom(event);
  }, activeListener);

  window.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && ['+', '=', '-', '0'].includes(event.key)) {
      preventZoom(event);
    }
  });
})();
