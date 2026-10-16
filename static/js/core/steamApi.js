import { api } from './api.js';

const BASE = '/steam';

class SteamApiClient {
  login(next = '') {
    const url = new URL('/steam/login/', window.location.origin);
    if (next) url.searchParams.set('next', next);
    window.location.href = url.pathname + url.search;
  }

  link(next = window.location.pathname) {
    this.login(next);
  }

  unlink() {
    return api.delete(`${BASE}/unlink/`);
  }

  getConnection() {
    return api.get(`${BASE}/connection/`);
  }

  getProfile() {
    return api.get(`${BASE}/profile/`);
  }

  getAchievements(params = {}) {
    const q = new URLSearchParams(params).toString();
    return api.get(`${BASE}/achievements/${q ? `?${q}` : ''}`);
  }

  refreshAchievements() {
    return api.post(`${BASE}/refresh/`);
  }

  getOwnedGames(params = {}) {
    const q = new URLSearchParams(params).toString();
    return api.get(`${BASE}/games/${q ? `?${q}` : ''}`);
  }

  getRecentlyPlayedGames(params = {}) {
    const q = new URLSearchParams(params).toString();
    return api.get(`${BASE}/games/recent/${q ? `?${q}` : ''}`);
  }

  getSteamLevel() {
    return api.get(`${BASE}/level/`);
  }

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