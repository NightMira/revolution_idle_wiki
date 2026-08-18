// static/js/core/cookies.js

/**
 * Получить значение куки по имени.
 * @param {string} name - имя куки.
 * @returns {string|null} значение или null.
 */
export function getCookie(name) {
  if (!document.cookie) return null;
  const cookies = document.cookie.split(';');
  for (let cookie of cookies) {
    cookie = cookie.trim();
    if (cookie.startsWith(name + '=')) {
      return decodeURIComponent(cookie.substring(name.length + 1));
    }
  }
  return null;
}

/**
 * Получить CSRF-токен из куки.
 * @returns {string|null}
 */
export function getCsrfToken(name = 'csrftoken') {
  return getCookie(name);
}