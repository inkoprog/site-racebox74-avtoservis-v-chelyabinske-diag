(() => {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* мобильное меню */
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('main-nav');
  var desktopQuery = window.matchMedia('(min-width: 1024px)');

  function setMenu(open) {
    if (!burger || !nav) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    nav.classList.toggle('is-open', open);
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    desktopQuery.addEventListener('change', function () {
      setMenu(false);
    });
  }

  /* аккордеон услуг */
  var accButtons = document.querySelectorAll('.acc-btn');

  function toggleAcc(btn, open) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    var item = btn.closest('.acc-item');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (panel) panel.hidden = !open;
    if (item) item.classList.toggle('is-open', open);
  }

  accButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      toggleAcc(btn, btn.getAttribute('aria-expanded') !== 'true');
    });
  });

  /* запись с выбором услуги */
  var form = document.getElementById('request-form');
  var msgField = document.getElementById('f-msg');

  document.querySelectorAll('[data-service]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (msgField) msgField.value = 'Хочу записаться: ' + btn.getAttribute('data-service');
      var target = document.getElementById('contacts');
      if (target) target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      var nameField = document.getElementById('f-name');
      if (nameField) {
        window.setTimeout(function () {
          nameField.focus({ preventScroll: true });
        }, reduceMotion ? 0 : 500);
      }
    });
  });

  /* форма заявки: письмо через mailto */
  function setError(input, errId, text) {
    var err = document.getElementById(errId);
    var field = input.closest('.field');
    if (err) err.textContent = text;
    if (field) field.classList.toggle('has-error', Boolean(text));
    input.setAttribute('aria-invalid', text ? 'true' : 'false');
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name;
      var phone = form.elements.phone;
      var car = form.elements.car;
      var message = form.elements.message;
      var ok = true;

      if (!name.value.trim()) {
        setError(name, 'err-name', 'Укажите, как к вам обращаться');
        ok = false;
      } else {
        setError(name, 'err-name', '');
      }

      var digits = phone.value.replace(/\D/g, '');
      if (digits.length < 10) {
        setError(phone, 'err-phone', 'Введите номер телефона полностью');
        ok = false;
      } else {
        setError(phone, 'err-phone', '');
      }

      if (!ok) {
        var firstBad = form.querySelector('[aria-invalid="true"]');
        if (firstBad) firstBad.focus();
        return;
      }

      var lines = [
        'Имя: ' + name.value.trim(),
        'Телефон: ' + phone.value.trim()
      ];
      if (car.value.trim()) lines.push('Автомобиль: ' + car.value.trim());
      if (message.value.trim()) lines.push('Задача: ' + message.value.trim());

      var href = 'mailto:turbobox774@mail.ru'
        + '?subject=' + encodeURIComponent('Запись в RaceBox74')
        + '&body=' + encodeURIComponent(lines.join('\n'));
      window.location.href = href;
    });

    form.addEventListener('input', function (e) {
      var t = e.target;
      if (t.name === 'name' && t.value.trim()) setError(t, 'err-name', '');
      if (t.name === 'phone' && t.value.replace(/\D/g, '').length >= 10) setError(t, 'err-phone', '');
    });
  }

  /* лайтбокс галереи */
  var lightbox = document.getElementById('lightbox');
  var items = Array.prototype.slice.call(document.querySelectorAll('.g-btn'));
  var lbImg = lightbox ? lightbox.querySelector('.lb-img') : null;
  var lbCaption = lightbox ? lightbox.querySelector('.lb-caption') : null;
  var lbClose = lightbox ? lightbox.querySelector('.lb-close') : null;
  var lbPrev = lightbox ? lightbox.querySelector('.lb-prev') : null;
  var lbNext = lightbox ? lightbox.querySelector('.lb-next') : null;
  var current = 0;
  var lastFocus = null;

  function showSlide(index) {
    if (!items.length || !lbImg) return;
    current = (index + items.length) % items.length;
    var btn = items[current];
    var img = btn.querySelector('img');
    var cap = btn.parentElement.querySelector('figcaption');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    if (lbCaption) lbCaption.textContent = cap ? cap.textContent : '';
  }

  function openLightbox(index) {
    if (!lightbox) return;
    lastFocus = document.activeElement;
    showSlide(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  items.forEach(function (btn, i) {
    btn.addEventListener('click', function () {
      openLightbox(i);
    });
  });

  if (lightbox) {
    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', function () { showSlide(current - 1); });
    if (lbNext) lbNext.addEventListener('click', function () { showSlide(current + 1); });
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (lightbox && !lightbox.hidden) {
        closeLightbox();
      } else if (burger && burger.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        burger.focus();
      }
      return;
    }
    if (lightbox && !lightbox.hidden) {
      if (e.key === 'ArrowLeft') showSlide(current - 1);
      if (e.key === 'ArrowRight') showSlide(current + 1);
      if (e.key === 'Tab') {
        var focusable = Array.prototype.slice.call(lightbox.querySelectorAll('button'));
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
  });

  /* плавное появление секций */
  var revealItems = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && !reduceMotion) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(function (el) { observer.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  }
})();
