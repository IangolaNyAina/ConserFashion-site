/* =========================================================
   ConserFashion — main menu
   The "Who we are" sub-menu opens on hover with a mouse (CSS) and
   on click otherwise. Under 1100px the whole menu folds behind the
   "Menu" button and opens as a panel under the header.
   ========================================================= */
(function () {
  'use strict';

  var header = document.querySelector('.site-header');
  var nav = document.getElementById('main-nav');
  var toggle = document.querySelector('.nav-toggle');
  if (!header || !nav) return;
  var triggers = nav.querySelectorAll('.nav-trigger');

  function closeSubMenus(except) {
    triggers.forEach(function (trigger) {
      if (trigger !== except) trigger.setAttribute('aria-expanded', 'false');
    });
  }

  function setMenu(open) {
    header.classList.toggle('is-menu-open', open);
    if (toggle) toggle.setAttribute('aria-expanded', String(open));
    if (!open) closeSubMenus();
  }

  triggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var open = trigger.getAttribute('aria-expanded') !== 'true';
      closeSubMenus(trigger);
      trigger.setAttribute('aria-expanded', String(open));
    });
    // Tabbing out of the sub-menu closes it
    trigger.parentNode.addEventListener('focusout', function (event) {
      if (!trigger.parentNode.contains(event.relatedTarget)) trigger.setAttribute('aria-expanded', 'false');
    });
  });

  if (toggle) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
  }

  // A menu link can point to the page already open (index.html#contact): fold the menu behind it
  nav.addEventListener('click', function (event) {
    if (event.target.closest('a')) setMenu(false);
  });

  document.addEventListener('click', function (event) {
    if (!event.target.closest('.has-sub')) closeSubMenus();
    if (!event.target.closest('.site-header') && header.classList.contains('is-menu-open')) setMenu(false);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    var openTrigger = nav.querySelector('.nav-trigger[aria-expanded="true"]');
    if (openTrigger && window.matchMedia('(min-width: 1101px)').matches) {
      closeSubMenus();
      openTrigger.focus();
    } else if (header.classList.contains('is-menu-open')) {
      setMenu(false);
      if (toggle) toggle.focus();
    }
  });

  // Back on a wide screen, the folded-menu state no longer applies
  window.matchMedia('(min-width: 1101px)').addEventListener('change', function () { setMenu(false); });
})();
