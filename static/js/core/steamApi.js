// static/js/core/steamApi.js

import { api } from './api.js';

class SteamApiClient {
  /**
   * Начать авторизацию через Steam.
   *
   * Для login:
   *   /core/steam/login/
   *
   * Для привязки:
   *   /core/steam/link/
   */
  login() {
    window.location.href = '/steam/login/';
  }

  link() {
    window.location.href = '/steam/link/';
  }

  /**
   * Отвязать Steam от текущего пользователя.
   */
  unlink() {
    return api.delete('/core/steam/link/');
  }

  /**
   * Получить состояние Steam-привязки текущего пользователя.
   */
  getConnection() {
    return api.get('/core/steam/');
  }

  /**
   * Получить Steam-профиль текущего пользователя.
   */
  getProfile() {
    return api.get('/core/steam/profile/');
  }

  /**
   * Получить список достижений текущего пользователя.
   *
   * В ответе:
   * {
   *   game: {...},
   *   achievements: [...]
   * }
   */
  getAchievements(params = {}) {
    const query = new URLSearchParams(params).toString();

    return api.get(
      `/core/steam/achievements/${query ? `?${query}` : ''}`
    );
  }

  /**
   * Принудительно синхронизировать Steam-профиль
   * и достижения.
   */
  refreshAchievements() {
    return api.post('/core/steam/refresh/');
  }

  /**
   * Получить список игр пользователя.
   */
  getOwnedGames(params = {}) {
    const query = new URLSearchParams(params).toString();

    return api.get(
      `/core/steam/games/${query ? `?${query}` : ''}`
    );
  }

  /**
   * Недавно запущенные игры.
   */
  getRecentlyPlayedGames(params = {}) {
    const query = new URLSearchParams(params).toString();

    return api.get(
      `/core/steam/games/recent/${query ? `?${query}` : ''}`
    );
  }

  /**
   * Steam Level.
   */
  getSteamLevel() {
    return api.get('/core/steam/level/');
  }

  /**
   * Проверка подключения Steam.
   */
  async isConnected() {
    try {
      const data = await this.getConnection();
      return Boolean(data?.connected);
    } catch {
      return false;
    }
  }
}

export const steamApi = new SteamApiClient();