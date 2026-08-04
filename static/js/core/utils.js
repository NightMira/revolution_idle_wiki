// static/js/core/utils.js

/**
 * Общие утилиты, не привязанные к конкретному домену.
 * Используются во всех модулях приложения.
 */

//------------------------------------------
// Debounce
//------------------------------------------

/**
 * Возвращает debounced-версию переданной функции.
 * @param {Function} callback
 * @param {number} [delay=250] - задержка в мс.
 * @returns {Function}
 */
export function debounce(callback, delay = 250) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => callback(...args), delay);
  };
}

//------------------------------------------
// Throttle
//------------------------------------------

/**
 * Возвращает throttled-версию переданной функции.
 * @param {Function} callback
 * @param {number} [limit=100] - минимальный интервал в мс.
 * @returns {Function}
 */
export function throttle(callback, limit = 100) {
  let waiting = false;
  return (...args) => {
    if (waiting) return;
    callback(...args);
    waiting = true;
    setTimeout(() => { waiting = false; }, limit);
  };
}

//------------------------------------------
// UUID
//------------------------------------------

/**
 * Генерирует случайный UUID v4.
 * @returns {string}
 */
export function uuid() {
  return crypto.randomUUID();
}

//------------------------------------------
// Clamp
//------------------------------------------

/**
 * Ограничивает значение заданным диапазоном.
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

//------------------------------------------
// Distance
//------------------------------------------

/**
 * Вычисляет расстояние между двумя точками.
 * @param {number} x1
 * @param {number} y1
 * @param {number} x2
 * @param {number} y2
 * @returns {number}
 */
export function distance(x1, y1, x2, y2) {
  return Math.hypot(x2 - x1, y2 - y1);
}

//------------------------------------------
// Angle
//------------------------------------------

/**
 * Возвращает угол (в радианах) от точки (x1,y1) до точки (x2,y2).
 */
export function angle(x1, y1, x2, y2) {
  return Math.atan2(y2 - y1, x2 - x1);
}

//------------------------------------------
// Degrees / Radians
//------------------------------------------

export function degrees(rad) {
  return (rad * 180) / Math.PI;
}

export function radians(deg) {
  return (deg * Math.PI) / 180;
}

//------------------------------------------
// Lerp
//------------------------------------------

/**
 * Линейная интерполяция.
 */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

//------------------------------------------
// Normalize
//------------------------------------------

/**
 * Нормализует значение в диапазоне [0, 1].
 */
export function normalize(value, min, max) {
  return (value - min) / (max - min);
}

//------------------------------------------
// Random
//------------------------------------------

/**
 * Случайное число в диапазоне [min, max).
 */
export function random(min, max) {
  return Math.random() * (max - min) + min;
}

//------------------------------------------
// Deep Clone
//------------------------------------------

/**
 * Глубокое клонирование объекта (использует structuredClone).
 */
export function clone(obj) {
  return structuredClone(obj);
}

//------------------------------------------
// HTML Escape
//------------------------------------------

/**
 * Экранирует HTML-сущности в строке.
 */
export function escapeHTML(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

const LOCALE_STRINGS = {
  ru: {
    justNow: 'только что',
    minAgo: (n) => `${n} мин. назад`,
    hourAgo: (n) => `${n} ч. назад`,
    dayAgo: (n) => `${n} дн. назад`,
  },
  en: {
    justNow: 'just now',
    minAgo: (n) => `${n} min ago`,
    hourAgo: (n) => `${n} hr ago`,
    dayAgo: (n) => `${n} days ago`,
  },
};

/**
 * Возвращает относительное время с учётом локали.
 * @param {string|Date} date
 * @param {string} [locale] - 'ru' или 'en', по умолчанию язык документа.
 * @returns {string}
 */
export function timeAgo(date, locale) {
  const loc = locale || document.documentElement.lang || 'en';
  const strings = LOCALE_STRINGS[loc] || LOCALE_STRINGS.en;
  const now = new Date();
  const then = new Date(date);
  const seconds = Math.floor((now - then) / 1000);

  if (seconds < 0) return strings.justNow;
  if (seconds < 60) return strings.justNow;

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return strings.minAgo(minutes);

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return strings.hourAgo(hours);

  const days = Math.floor(hours / 24);
  if (days < 7) return strings.dayAgo(days);

  // Более 7 дней — возвращаем абсолютную дату
  return formatDate(date, loc);
}

/**
 * Форматирует дату (без времени) в локальном формате.
 */
export function formatDate(date, locale) {
  return new Intl.DateTimeFormat(locale || document.documentElement.lang || 'en', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date));
}

/**
 * Форматирует дату и время в локальном формате.
 */
export function formatDateTime(date, locale) {
  return new Intl.DateTimeFormat(locale || document.documentElement.lang || 'en', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

/**
 * Универсальная функция для отображения даты поста:
 * - до суток: относительное время
 * - более суток: абсолютная дата
 * @param {string|Date} date
 * @param {string} [locale]
 * @returns {string}
 */
export function formatPostDate(date, locale) {
  const now = new Date();
  const then = new Date(date);
  const diffMs = now - then;
  const diffHours = diffMs / (1000 * 60 * 60);

  if (diffHours < 24) {
    return timeAgo(date, locale);
  }
  return formatDate(date, locale);
}

//------------------------------------------
// Mobile detection
//------------------------------------------

/**
 * Проверяет, является ли устройство мобильным (грубая эвристика).
 */
export function isMobile() {
  return window.matchMedia('(pointer: coarse)').matches;
}

//------------------------------------------
// Sleep
//------------------------------------------

/**
 * Асинхронная задержка.
 * @param {number} ms
 */
export function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

//------------------------------------------
// DOM helpers
//------------------------------------------

/**
 * Удобный селектор одного элемента.
 * @param {string} selector
 * @returns {Element|null}
 */
export function $(selector) {
  return document.querySelector(selector);
}

/**
 * Удобный селектор всех элементов.
 * @param {string} selector
 * @returns {NodeList}
 */
export function $$(selector) {
  return document.querySelectorAll(selector);
}