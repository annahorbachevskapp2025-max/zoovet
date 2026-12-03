/* ZooVet — відкладене завантаження зовнішніх iframe (YouTube, Google Maps).
   Доки користувач не натиснув, сторінка не звертається до сторонніх доменів:
   немає сторонніх cookie і немає стороннього JS, який блокує головний потік. */
(function () {
  'use strict';

  function buildFrame(button) {
    var frame = document.createElement('iframe');
    frame.className = 'absolute inset-0 h-full w-full border-0';
    frame.src = button.dataset.src;
    frame.title = button.dataset.title || '';
    frame.loading = 'lazy';
    frame.referrerPolicy = 'no-referrer-when-downgrade';
    frame.allowFullscreen = true;
    if (button.dataset.allow) frame.allow = button.dataset.allow;
    return frame;
  }

  function activate(button) {
    var parent = button.parentNode;
    if (!parent) return;
    parent.replaceChild(buildFrame(button), button);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var buttons = document.querySelectorAll('.lazyframe');
    Array.prototype.forEach.call(buttons, function (button) {
      button.addEventListener('click', function () {
        activate(button);
      });
    });
  });
})();
