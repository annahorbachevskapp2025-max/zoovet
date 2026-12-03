/* =========================================================
   ZooVet — завантаження контенту з data.json
   Самостійна робота
   ========================================================= */
(function () {
  'use strict';

  const wrapper  = document.querySelector('.reviews-swiper .swiper-wrapper');
  const fallback = document.getElementById('reviews-fallback');

  if (!wrapper) {
    console.warn('[ZooVet] Контейнер відгуків не знайдено.');
    return;
  }

  // Картка одного відгуку. Текст підставляється через textContent,
  // тому HTML із файлу даних виконатися не може.
  function buildSlide(review) {
    const slide = document.createElement('div');
    slide.className = 'swiper-slide h-auto';

    const fig = document.createElement('figure');
    fig.className = 'flex h-full flex-col rounded-2xl border border-slate-200 bg-slate-50 ' +
                    'p-6 shadow-md dark:border-slate-700 dark:bg-slate-800';

    const stars = document.createElement('div');
    stars.className = 'mb-3 text-lg tracking-widest text-orchid';
    stars.setAttribute('role', 'img');
    stars.setAttribute('aria-label', 'Оцінка 5 з 5');
    stars.textContent = '★★★★★';

    const quote = document.createElement('blockquote');
    quote.className = 'flex-1';
    const text = document.createElement('p');
    text.className = 'text-slate-800 dark:text-slate-100';
    text.textContent = '«' + review.text + '»';
    quote.appendChild(text);

    const cap = document.createElement('figcaption');
    cap.className = 'mt-5 flex items-center gap-3';

    const avatar = document.createElement('span');
    avatar.className = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full ' +
                       'bg-blush font-heading font-bold text-link dark:bg-slate-700 dark:text-orchid';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = review.initials;

    const who = document.createElement('span');
    who.className = 'text-sm';
    const nm = document.createElement('span');
    nm.className = 'font-semibold text-slate-800 dark:text-slate-100';
    nm.textContent = review.name;
    const rl = document.createElement('span');
    rl.className = 'text-slate-500 dark:text-slate-400';
    rl.textContent = review.role;
    who.append(nm, document.createElement('br'), rl);

    cap.append(avatar, who);
    fig.append(stars, quote, cap);
    slide.appendChild(fig);
    return slide;
  }

  async function loadContent() {
    try {
      const response = await fetch('data.json');
      if (!response.ok) throw new Error('HTTP ' + response.status);

      const data = await response.json();
      const reviews = Array.isArray(data.reviews) ? data.reviews : [];
      if (!reviews.length) throw new Error('у файлі немає відгуків');

      if (fallback) fallback.remove();
      reviews.forEach(function (review) {
        wrapper.appendChild(buildSlide(review));
      });

      // Swiper ініціалізується раніше, ніж приходять дані,
      // тому повідомляємо його про нові слайди.
      document.dispatchEvent(new CustomEvent('zoovet:reviewsloaded'));

    } catch (error) {
      // Сторінка лишається робочою навіть коли файл недоступний,
      // наприклад при відкритті через file:// без локального сервера.
      console.warn('[ZooVet] Не вдалося завантажити data.json:', error.message);
      if (fallback) {
        fallback.textContent = 'Відгуки тимчасово недоступні.';
      }
    }
  }

  loadContent();
})();
