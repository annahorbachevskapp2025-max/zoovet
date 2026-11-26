/* =========================================================
   ZooVet — калькулятор вартості послуг
   Лабораторна робота №11: інтерактивний віджет
   з захисним кодом та обробкою Edge Cases
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Бізнес-правила ---------- */
  const PRICE_PER_DAY = 350;   // вартість доби стаціонару, ₴
  const MAX_DAYS      = 30;    // максимальний термін перебування
  const MIN_DAYS      = 0;

  // коефіцієнт складності за видом тварини
  const ANIMAL_K = {
    'Кіт':     1,
    'Собака':  1.15,
    'Гризун':  1.3
  };

  /* ---------- Пошук елементів ----------
     Якщо хоч одного обов'язкового елемента немає, віджет мовчки
     вимикається і НЕ валить інші скрипти сторінки.               */
  const form    = document.getElementById('calc-form');
  const animal  = document.getElementById('animal');
  const weight  = document.getElementById('weight');
  const days    = document.getElementById('calc-days');
  const daysErr = document.getElementById('calc-days-error');
  const list    = document.getElementById('calc-list');
  const totalEl = document.getElementById('calc-total');
  const petEl   = document.getElementById('calc-pet');

  if (!form || !animal || !weight || !days || !list || !totalEl || !petEl) {
    console.warn('[ZooVet] Калькулятор: не знайдено частину елементів, віджет вимкнено.');
    return;
  }

  /* ---------- Допоміжні функції ---------- */

  // Форматування суми. Будь-яке «погане» число перетворюється на 0,
  // щоб користувач ніколи не побачив NaN або Infinity.
  function money(n) {
    if (!Number.isFinite(n) || n < 0) n = 0;
    return Math.round(n).toLocaleString('uk-UA') + ' ₴';
  }

  function showError(message) {
    days.classList.remove('border-slate-300');
    days.classList.add('border-red-500', 'ring-2', 'ring-red-200');
    days.setAttribute('aria-invalid', 'true');
    if (daysErr) {
      daysErr.textContent = message;
      daysErr.classList.remove('hidden');
    }
  }

  function clearError() {
    days.classList.remove('border-red-500', 'ring-2', 'ring-red-200');
    days.classList.add('border-slate-300');
    days.setAttribute('aria-invalid', 'false');
    if (daysErr) {
      daysErr.textContent = '';
      daysErr.classList.add('hidden');
    }
  }

  /* ---------- Нормалізація числового поля ----------
     Повертає безпечне ціле число діб у межах 0…30.
     Стратегія Fail-Safe: розрахунок не зупиняється ніколи,
     користувач отримує зрозуміле пояснення.                      */
  function readDays() {
    const raw = days.value.trim();

    // порожнє поле — це не помилка, стаціонар просто не потрібен
    if (raw === '') {
      clearError();
      return 0;
    }

    const parsed = Number(raw);

    // текст, спецсимволи, кілька крапок
    if (!Number.isFinite(parsed)) {
      showError('Введіть кількість діб числом, наприклад 3.');
      return 0;
    }

    if (parsed < MIN_DAYS) {
      showError('Кількість діб не може бути від’ємною.');
      return 0;
    }

    if (parsed > MAX_DAYS) {
      showError('Максимальний термін стаціонару — ' + MAX_DAYS + ' діб.');
      return MAX_DAYS;
    }

    // неповна доба тарифікується як повна
    if (!Number.isInteger(parsed)) {
      showError('Неповна доба рахується як повна — округлено до ' + Math.ceil(parsed) + '.');
      return Math.ceil(parsed);
    }

    clearError();
    return parsed;
  }

  /* ---------- Чиста функція розрахунку ----------
     Нічого не чіпає в DOM, лише рахує. Так її легко перевіряти
     окремо від інтерфейсу.                                        */
  function calculate(services, weightK, animalK, nights) {
    let total = 0;
    const rows = [];

    services.forEach(function (svc) {
      let price = Number(svc.price);
      if (!Number.isFinite(price) || price < 0) price = 0;

      // операції дорожчають залежно від ваги та виду тварини
      if (svc.type === 'surgery') {
        price = price * weightK * animalK;
      }
      total += price;
      rows.push({ name: svc.name, price: price });
    });

    if (nights > 0) {
      const stay = PRICE_PER_DAY * nights * animalK;
      total += stay;
      rows.push({ name: 'Стаціонар, ' + nights + ' діб', price: stay });
    }

    if (!Number.isFinite(total) || total < 0) total = 0;
    return { total: total, rows: rows };
  }

  /* ---------- Рендеринг ---------- */
  function render(result) {
    list.textContent = '';   // безпечніше за innerHTML

    if (!result.rows.length) {
      const empty = document.createElement('li');
      empty.className = 'text-slate-700';
      empty.textContent = 'Оберіть послуги в списку.';
      list.appendChild(empty);
    }

    result.rows.forEach(function (row) {
      const li = document.createElement('li');
      li.className = 'flex justify-between gap-4';

      const name = document.createElement('span');
      name.textContent = row.name;              // не innerHTML — захист від XSS

      const cost = document.createElement('span');
      cost.className = 'font-semibold';
      cost.textContent = money(row.price);

      li.appendChild(name);
      li.appendChild(cost);
      list.appendChild(li);
    });

    totalEl.textContent = money(result.total);
  }

  /* ---------- Збір даних і перерахунок ---------- */
  function recalc() {
    // коефіцієнт ваги: якщо значення раптом зіпсоване — беремо 1
    let weightK = parseFloat(weight.value);
    if (!Number.isFinite(weightK) || weightK <= 0) weightK = 1;

    const animalName = animal.value;
    const animalK = ANIMAL_K[animalName] || 1;   // невідомий вид — без надбавки

    const option = weight.options[weight.selectedIndex];
    const weightLabel = option && option.dataset.label ? option.dataset.label : '';
    petEl.textContent = animalName + (weightLabel ? ', ' + weightLabel : '');

    const services = [];
    form.querySelectorAll('input[name="svc"]:checked').forEach(function (cb) {
      services.push({
        name:  cb.dataset.name || 'Послуга',
        price: cb.dataset.price,
        type:  cb.dataset.type
      });
    });

    render(calculate(services, weightK, animalK, readDays()));
  }

  /* ---------- Слухачі подій ----------
     input  — для текстового поля, відгук миттєвий;
     change — для select і чекбоксів.                              */
  days.addEventListener('input', recalc);
  form.addEventListener('change', recalc);

  recalc();   // перший розрахунок одразу після завантаження

  /* Браузер відновлює введені значення після перезавантаження сторінки,
     але подій input і change при цьому не надсилає. Без цих двох рядків
     підсумок лишався б застарілим: load спрацьовує після відновлення,
     pageshow — ще й при поверненні кнопкою «Назад». */
  window.addEventListener('load', recalc);
  window.addEventListener('pageshow', recalc);
})();
