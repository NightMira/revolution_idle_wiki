// static/js/core/ui.js

/**
 * UI-хелперы для работы с загрузкой, ошибками и уведомлениями.
 * Не зависят от фреймворков, используют нативные DOM-методы.
 */

import { showToast } from './toast.js';

/**
 * Показать индикатор загрузки внутри контейнера.
 * @param {Element|string} container - DOM-элемент или CSS-селектор.
 */
export function showLoader(container) {
  const el = resolveElement(container);
  if (!el) return;
  el.classList.add('loading');
  // Вставляем спиннер, если ещё нет
  if (!el.querySelector('.loader-spinner')) {
    const spinner = document.createElement('div');
    spinner.className = 'loader-spinner';
    spinner.innerHTML = '<div class="spinner"></div>';
    el.prepend(spinner);
  }
}

/**
 * Скрыть индикатор загрузки.
 * @param {Element|string} container
 */
export function hideLoader(container) {
  const el = resolveElement(container);
  if (!el) return;
  el.classList.remove('loading');
  const spinner = el.querySelector('.loader-spinner');
  if (spinner) spinner.remove();
}

/**
 * Показать сообщение об ошибке внутри контейнера.
 * @param {Element|string} container
 * @param {string} message - текст ошибки.
 */
export function showError(container, message) {
  const el = resolveElement(container);
  if (!el) return;
  const errorEl = document.createElement('div');
  errorEl.className = 'error-message';
  errorEl.textContent = message;
  el.innerHTML = '';
  el.appendChild(errorEl);
}

/**
 * Обёртка для асинхронных операций: показывает лоадер, выполняет промис,
 * скрывает лоадер, при ошибке показывает сообщение.
 * @param {Element|string} container
 * @param {Promise} promise
 * @param {object} [options]
 * @param {string} [options.errorMessage] - кастомное сообщение об ошибке.
 * @returns {Promise<any>} результат промиса.
 */
export async function withLoading(container, promise, { errorMessage } = {}) {
  const el = resolveElement(container);
  if (!el) return promise;
  showLoader(el);
  try {
    const result = await promise;
    return result;
  } catch (error) {
    showError(el, errorMessage || error.message || 'Произошла ошибка');
    throw error;
  } finally {
    hideLoader(el);
  }
}

/**
 * Простое всплывающее уведомление (toast).
 * @param {string} message
 * @param {string} [type='info'] - 'info', 'success', 'error', 'warning'
 * @param {number} [duration=3000] - время показа в мс.
 */
// export function showToast(message, type = 'info', duration = 3000) {
//   const toast = document.createElement('div');
//   toast.className = `toast toast-${type}`;
//   toast.textContent = message;
//   document.body.appendChild(toast);

//   // Анимация появления
//   requestAnimationFrame(() => toast.classList.add('show'));

//   setTimeout(() => {
//     toast.classList.remove('show');
//     toast.addEventListener('transitionend', () => toast.remove());
//   }, duration);
// }

// Вспомогательная функция для приведения строки к элементу
function resolveElement(selector) {
  if (typeof selector === 'string') {
    return document.querySelector(selector);
  }
  return selector instanceof Element ? selector : null;
}

export { showToast };