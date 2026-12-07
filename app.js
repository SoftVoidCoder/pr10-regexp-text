const SAMPLE_TEXT = `<div>   Привет!   Срочная  РЕКЛАМА нового курса. </div>
Контакты менеджера: ivan.petrov@example.com, support@shop-test.ru (дубль: ivan.petrov@example.com).
Телефоны: +7 (999) 123-45-67, 8-800-555-35-35 и +7 905 111 22 33.
<p>Ссылки:</p> https://developer.mozilla.org/ru/docs/Web/JavaScript и http://example.org/promo?id=42
Цены: базовый тариф 1500 ₽, расширенный 4 990 руб., скидка 250$ только сегодня!
Это не спам, всё абсолютно Бесплатно!`;

// ---------- регулярные выражения ----------

const PATTERNS = {
  email: /[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-zA-Z]{2,}/g,
  // последний символ ссылки не может быть знаком препинания
  url: /https?:\/\/[^\s<>"]*[^\s<>".,!?;:)]/g,
  phone: /(?:\+7|8)[\s-]?\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}/g,
  price: /\b\d+(?: \d{3})*(?:[.,]\d+)?\s?(?:₽|руб\.?|\$)/g,
};

const CATEGORIES = [
  { key: 'email', title: 'Email' },
  { key: 'phone', title: 'Телефоны' },
  { key: 'url', title: 'Ссылки' },
  { key: 'price', title: 'Цены' },
];

const els = {
  source: document.getElementById('source'),
  btnSample: document.getElementById('btn-sample'),
  btnParse: document.getElementById('btn-parse'),
  btnClean: document.getElementById('btn-clean'),
  entities: document.getElementById('entities'),
  stats: document.getElementById('stats'),
  cleaned: document.getElementById('cleaned'),
  search: document.getElementById('search'),
  caseSensitive: document.getElementById('case'),
  counter: document.getElementById('counter'),
  preview: document.getElementById('preview'),
};

// ---------- парсинг ----------

function unique(list) {
  return [...new Set(list)];
}

function extractData(text) {
  const result = {};
  for (const { key } of CATEGORIES) {
    result[key] = unique(text.match(PATTERNS[key]) || []);
  }
  return result;
}

// ---------- очистка ----------

function cleanText(text) {
  return text
    .replace(/<[^>]+>/g, '')                    // HTML-теги
    .replace(/[ \t]+/g, ' ')                    // повторяющиеся пробелы и табы
    .replace(/^ +| +$/gm, '')                   // пробелы в начале и конце строк
    .replace(/\n{3,}/g, '\n\n')                 // не больше двух переносов подряд
    .replace(/реклама|спам|бесплатно/gi, '***'); // стоп-слова
}

// ---------- подсветка ----------

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildSearchRegex(query, caseSensitive) {
  const flags = caseSensitive ? 'g' : 'gi';
  return new RegExp(`(${escapeRegex(query)})`, flags);
}

// ---------- отрисовка ----------

function renderEntities(data) {
  els.entities.replaceChildren();
  for (const { key, title } of CATEGORIES) {
    const items = data[key];
    const box = document.createElement('div');

    const h = document.createElement('h3');
    h.textContent = `${title} (${items.length})`;
    box.append(h);

    if (items.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'empty';
      empty.textContent = 'Не найдено';
      box.append(empty);
    } else {
      const ul = document.createElement('ul');
      for (const item of items) {
        const li = document.createElement('li');
        li.textContent = item;
        ul.append(li);
      }
      box.append(ul);
    }
    els.entities.append(box);
  }
}

function renderCleaned(before, after) {
  els.cleaned.textContent = after;
  els.stats.textContent =
    `Было символов: ${before.length}. Осталось: ${after.length}. Удалено: ${before.length - after.length}.`;
}

function renderHighlight() {
  const text = els.source.value;
  const query = els.search.value;
  els.preview.replaceChildren();

  if (!query) {
    els.preview.textContent = text;
    els.counter.textContent = 'Найдено совпадений: 0';
    return;
  }

  const regex = buildSearchRegex(query, els.caseSensitive.checked);
  const count = (text.match(regex) || []).length;

  // при split со скобками захвата совпадения стоят на нечётных местах
  text.split(regex).forEach((part, i) => {
    if (i % 2 === 1) {
      const mark = document.createElement('mark');
      mark.textContent = part;
      els.preview.append(mark);
    } else if (part) {
      els.preview.append(document.createTextNode(part));
    }
  });

  els.counter.textContent = `Найдено совпадений: ${count}`;
}

// ---------- события ----------

function bindEvents() {
  els.btnSample.addEventListener('click', () => {
    els.source.value = SAMPLE_TEXT;
    renderHighlight();
  });

  els.btnParse.addEventListener('click', () => {
    renderEntities(extractData(els.source.value));
  });

  els.btnClean.addEventListener('click', () => {
    const before = els.source.value;
    renderCleaned(before, cleanText(before));
  });

  els.search.addEventListener('input', renderHighlight);
  els.caseSensitive.addEventListener('change', renderHighlight);
  els.source.addEventListener('input', renderHighlight);
}

bindEvents();
renderHighlight();
