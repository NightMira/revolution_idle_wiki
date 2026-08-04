// static/js/core/api.js

/**
 * Единый API-клиент для Revolution Idle.
 * Использует CSRF-токен из куки, автоматически обрабатывает ошибки.
 * В будущем легко заменить на axios при переходе на SPA.
 */

/**
 * Получить CSRF-токен из куки.
 * @returns {string|null}
 */
function getCsrfToken() {
  if (!document.cookie) return null;
  const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]*)/);
  return match ? match[1] : null;
}

class ApiClient {
  constructor(baseURL = '/api/v1') {
    this.baseURL = baseURL;
  }

  /**
   * Выполнить HTTP-запрос.
   * @param {string} endpoint - путь относительно baseURL (например, '/wiki/tree/')
   * @param {object} options - параметры fetch (method, body, headers...)
   * @returns {Promise<any>} распарсенный JSON
   */
  async request(endpoint, options = {}) {
    const csrfToken = getCsrfToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(csrfToken && { 'X-CSRFToken': csrfToken }),
      ...options.headers,
    };

    const url = `${this.baseURL}${endpoint}`;
    const response = await fetch(url, { ...options, headers });

    // 204 No Content — тело отсутствует, возвращаем null
    if (response.status === 204) {
      return null;
    }

    const data = await response.json();

    if (!response.ok) {
      const detail = data?.detail || data?.error || `HTTP ${response.status}`;
      const error = new Error(detail);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  }

  /**
   * GET-запрос.
   * @param {string} endpoint
   * @returns {Promise<any>}
   */
  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }

  /**
   * POST-запрос.
   * @param {string} endpoint
   * @param {object} [body={}]
   * @returns {Promise<any>}
   */
  post(endpoint, body = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  /**
   * PUT-запрос (обычно для полного обновления).
   * @param {string} endpoint
   * @param {object} [body={}]
   * @returns {Promise<any>}
   */
  put(endpoint, body = {}) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  /**
   * PATCH-запрос (частичное обновление).
   * @param {string} endpoint
   * @param {object} [body={}]
   * @returns {Promise<any>}
   */
  patch(endpoint, body = {}) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  }

  /**
   * DELETE-запрос.
   * @param {string} endpoint
   * @returns {Promise<null>}
   */
  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }

  /**
   * Загрузка файла (изображения) с FormData.
   * @param {string} endpoint
   * @param {FormData} formData
   * @returns {Promise<any>} ответ с location загруженного файла
   */
  async upload(endpoint, formData) {
    const csrfToken = getCsrfToken();
    const headers = {};
    if (csrfToken) headers['X-CSRFToken'] = csrfToken;

    const url = `${this.baseURL}${endpoint}`;
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.error || `Upload failed: ${response.status}`);
    }

    return data;
  }
}

// Экспортируем готовый экземпляр для использования во всех модулях
export const api = new ApiClient('/api/v1');