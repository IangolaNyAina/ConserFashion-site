/* =========================================================
   ConserFashion — photo viewer
   Every button of a [data-lightbox] group opens its photo full size
   in the #lightbox dialog; the arrows (buttons or keys) browse the
   other photos of the same group. With data-preview="9", the group
   shows its first 9 photos only, the last one counting the others.
   ========================================================= */
(function () {
  'use strict';

  var lightbox = document.getElementById('lightbox');
  if (!lightbox) return;
  var image = lightbox.querySelector('img');
  var caption = lightbox.querySelector('.lightbox-caption');
  var items = [];
  var current = 0;

  function showPhoto(index) {
    current = (index + items.length) % items.length;
    var img = items[current].querySelector('img');
    image.src = img.currentSrc || img.src;
    image.alt = img.alt;
    caption.textContent = img.alt;
  }

  // Keeps the first photos of a long group on screen; the others stay reachable in the viewer
  function limitPreview(group, buttons) {
    var preview = Number(group.getAttribute('data-preview'));
    if (!preview || buttons.length <= preview) return;
    buttons.slice(preview).forEach(function (button) { (button.closest('li') || button).hidden = true; });
    var more = document.createElement('span');
    more.className = 'gallery-more';
    more.textContent = '+' + (buttons.length - preview);
    buttons[preview - 1].appendChild(more);
  }

  document.querySelectorAll('[data-lightbox]').forEach(function (group) {
    var buttons = Array.prototype.slice.call(group.querySelectorAll('button'));
    buttons.forEach(function (button, index) {
      button.addEventListener('click', function () {
        items = buttons;
        showPhoto(index);
        lightbox.showModal();
      });
    });
    limitPreview(group, buttons);
  });

  lightbox.querySelector('[data-prev]').addEventListener('click', function () { showPhoto(current - 1); });
  lightbox.querySelector('[data-next]').addEventListener('click', function () { showPhoto(current + 1); });
  lightbox.querySelector('[data-close]').addEventListener('click', function () { lightbox.close(); });
  // A click on the backdrop (outside the dialog box) closes it
  lightbox.addEventListener('click', function (event) { if (event.target === lightbox) lightbox.close(); });
  lightbox.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowLeft') showPhoto(current - 1);
    if (event.key === 'ArrowRight') showPhoto(current + 1);
  });
  // Return focus to the photo that was open, or to the tile counting it when it is beyond the preview
  lightbox.addEventListener('close', function () {
    var index = current;
    while (index > 0 && items[index].closest('[hidden]')) index--;
    items[index].focus();
  });
})();
