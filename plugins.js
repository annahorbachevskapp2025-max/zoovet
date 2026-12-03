/* =========================================================
   ZooVet — ініціалізація підключених JS-бібліотек
   Лабораторна робота №10
   Swiper.js 11 · Fancybox 5 · Typed.js 2
   ========================================================= */
document.addEventListener('DOMContentLoaded', function () {

  /* ---------- 1. Swiper — слайдер відгуків ---------- */
  let reviewsSwiper = null;

  function initReviewsSwiper() {
    if (reviewsSwiper) { reviewsSwiper.update(); return; }

    reviewsSwiper = new Swiper('.reviews-swiper', {
      loop: true,
      spaceBetween: 24,
      grabCursor: true,
      slidesPerView: 1,

      autoplay: {
        delay: 3500,                 // пауза між слайдами, мс
        disableOnInteraction: false, // автоплей не вимикається після дотику
        pauseOnMouseEnter: true      // зупинка при наведенні миші
      },

      pagination: {
        el: '.swiper-pagination',
        clickable: true
      },

      navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev'
      },

      // адаптивність: ширина екрана -> кількість видимих слайдів
      breakpoints: {
        320:  { slidesPerView: 1 },
        768:  { slidesPerView: 2 },
        1024: { slidesPerView: 3 }
      }
    });
  }

  /* Слайди приходять із data.json уже після завантаження сторінки.
     Якщо створити Swiper раніше, режим loop не запрацює —
     бібліотека не побачить жодного слайда. */
  document.addEventListener('zoovet:reviewsloaded', initReviewsSwiper);

  /* Вкладка «Галерея» спочатку прихована, а Swiper рахує ширину слайдів
     лише для видимих елементів. Після показу вкладки оновлюємо розміри. */
  document.addEventListener('zoovet:tabchange', function (e) {
    if (e.detail && e.detail.tab === 'gallery' && reviewsSwiper) reviewsSwiper.update();
  });

  /* ---------- 2. Fancybox — галерея клініки ---------- */
  Fancybox.bind("[data-fancybox='zoovet-gallery']", {
    Carousel: {
      Transition: 'fade'           // плавне перетікання між фото
    },
    Images: {
      Panzoom: { maxScale: 3 }     // максимальне наближення — 3x
    }
  });

  /* ---------- 3. QR-код на адресу сайту (ЛР12) ----------
     Рівень корекції H витримує перекриття до 30% площі коду.
     Темний код на білому тлі — щоб камера впевнено зчитувала. */
  const qrBox = document.getElementById('qrcode');
  if (qrBox && typeof QRCode !== 'undefined') {
    new QRCode(qrBox, {
      text: 'https://zoovet-hdju.vercel.app',
      width: 180,
      height: 180,
      colorDark: '#0F172A',
      colorLight: '#FFFFFF',
      correctLevel: QRCode.CorrectLevel.H
    });
  }

  /* ---------- 4. Typed.js — ефект друку в Hero ---------- */
  new Typed('#typed-text', {
    strings: [
      'вакцинація за записом',
      'УЗД та аналізи на місці',
      'хірургія без черги',
      'окремий зал для котів'
    ],
    typeSpeed: 50,
    backSpeed: 30,
    backDelay: 1800,
    loop: true
  });

});
