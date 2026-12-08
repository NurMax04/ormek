/** Product — галерея: миниатюры, стрелки клавиатуры, zoom по курсору, свайп-слайдер на мобильных */
(function () {
  'use strict';

  var gallery = document.querySelector('.gallery');
  if (!gallery) return;

  var thumbs = Array.prototype.slice.call(gallery.querySelectorAll('.gallery__thumb'));
  var slides = Array.prototype.slice.call(gallery.querySelectorAll('.gallery__slide'));
  var dots = Array.prototype.slice.call(gallery.querySelectorAll('.gallery__dot'));
  var track = gallery.querySelector('.gallery__track');
  var counter = gallery.querySelector('.gallery__counter-current');
  var mobile = window.matchMedia('(max-width: 900px)');
  var current = 0;

  function mark(index) {
    current = index;
    slides.forEach(function (slide, i) { slide.classList.toggle('is-active', i === index); });
    thumbs.forEach(function (thumb, i) {
      thumb.classList.toggle('is-active', i === index);
      thumb.setAttribute('aria-selected', String(i === index));
    });
    dots.forEach(function (dot, i) { dot.classList.toggle('is-active', i === index); });
    if (counter) counter.textContent = index + 1;
  }

  function go(index) {
    index = (index + slides.length) % slides.length;
    if (mobile.matches) {
      track.scrollTo({ left: track.clientWidth * index, behavior: 'smooth' });
    }
    mark(index);
  }

  thumbs.forEach(function (thumb, i) {
    thumb.addEventListener('click', function () { go(i); });
  });

  gallery.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); go(current + 1); thumbs[current].focus(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); go(current - 1); thumbs[current].focus(); }
  });

  /* --- мобильный свайп: определяем активный слайд по прокрутке --- */
  var scrollTimer = null;
  track.addEventListener('scroll', function () {
    if (!mobile.matches) return;
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(function () {
      mark(Math.round(track.scrollLeft / track.clientWidth));
    }, 60);
  }, { passive: true });

  /* --- zoom по курсору (только десктоп с мышью) --- */
  var canHover = window.matchMedia('(hover: hover)');

  slides.forEach(function (slide) {
    var img = slide.querySelector('.gallery__image');

    slide.addEventListener('click', function () {
      if (mobile.matches || !canHover.matches) return;
      slide.classList.toggle('is-zoomed');
    });

    slide.addEventListener('mousemove', function (e) {
      if (!slide.classList.contains('is-zoomed')) return;
      var rect = slide.getBoundingClientRect();
      var x = ((e.clientX - rect.left) / rect.width) * 100;
      var y = ((e.clientY - rect.top) / rect.height) * 100;
      img.style.transformOrigin = x + '% ' + y + '%';
    });

    slide.addEventListener('mouseleave', function () {
      slide.classList.remove('is-zoomed');
    });
  });
})();
