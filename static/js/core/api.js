// static/js/core/api.js

/**
 * Единый API-клиент для Revolution Idle.
 * Использует CSRF-токен из куки, автоматически обрабатывает ошибки.
 * В будущем легко заменить на axios при переходе на SPA.
 */

import { getCsrfToken } from './cookies.js';

class ApiClient {
  constructor(baseURL = '/api/v1') {
    this.baseURL = baseURL;
  }

  async request(endpoint, options = {}) {
    const csrfToken = getCsrfToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(csrfToken && { 'X-CSRFToken': csrfToken }),
      ...options.headers,
    };

    const url = `${this.baseURL}${endpoint}`;
    const response = await fetch(url, { ...options, headers });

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

  get(endpoint) { return this.request(endpoint, { method: 'GET' }); }
  post(endpoint, body = {}) { return this.request(endpoint, { method: 'POST', body: JSON.stringify(body) }); }
  put(endpoint, body = {}) { return this.request(endpoint, { method: 'PUT', body: JSON.stringify(body) }); }
  patch(endpoint, body = {}) { return this.request(endpoint, { method: 'PATCH', body: JSON.stringify(body) }); }
  delete(endpoint) { return this.request(endpoint, { method: 'DELETE' }); }

  async upload(endpoint, formData, method = 'POST') {
    const csrfToken = getCsrfToken();
    const headers = csrfToken ? { 'X-CSRFToken': csrfToken } : {};
    const url = `${this.baseURL}${endpoint}`;
    const response = await fetch(url, { method, headers, body: formData });
    const data = await response.json();
    if (!response.ok) throw new Error(data?.error || `Upload failed: ${response.status}`);
    return data;
  }

  // ---------- Wiki: дерево и ноды ----------
  getTree()       { return this.get('/wiki/tree/'); }
  getNode(slug)   { return this.get(`/wiki/nodes/${slug}/`); }
  getNodes()      { return this.get('/wiki/nodes/'); }
  createNode(data){ return this.post('/wiki/nodes/create/', data); }
  updateNode(id, data) { return this.patch(`/wiki/nodes/${id}/`, data); }
  deleteNode(id)  { return this.delete(`/wiki/nodes/${id}/`); }

  // ---------- Wiki: орбиты ----------
  getOrbits()     { return this.get('/wiki/orbits/'); }
  createOrbit(data){ return this.post('/wiki/orbits/', data); }
  updateOrbit(id, data) { return this.patch(`/wiki/orbits/${id}/`, data); }
  deleteOrbit(id) { return this.delete(`/wiki/orbits/${id}/`); }

  // ---------- Wiki: категории ----------
  getCategories() { return this.get('/wiki/categories/'); }
  createCategory(data) { return this.post('/wiki/categories/', data); }
  updateCategory(id, data) { return this.patch(`/wiki/categories/${id}/`, data); }
  deleteCategory(id) { return this.delete(`/wiki/categories/${id}/`); }

  // ---------- Wiki: прогресс ----------
  isCompleteNode(slug) { return this.get(`/wiki/progress/${slug}/complete/`).then(data => data.completed || false); }
  completeNode(slug)   { return this.post(`/wiki/progress/${slug}/complete/`); }
  undoCompleteNode(slug) { return this.delete(`/wiki/progress/${slug}/complete/`); }

  // ---------- Wiki: избранное ----------
  getFavorites() { return this.get('/wiki/favorites/'); }
  addFavorite(slug) { return this.post(`/wiki/favorites/${slug}/`); }
  removeFavorite(slug) { return this.delete(`/wiki/favorites/${slug}/`); }

  // ---------- Wiki: достижения ----------
  getAchievements()   { return this.get('/wiki/achievements/list/'); }
  createAchievement(data) { return this.post('/wiki/achievements/list/', data); }
  updateAchievement(id, data) { return this.patch(`/wiki/achievements/${id}/`, data); }
  deleteAchievement(id) { return this.delete(`/wiki/achievements/${id}/`); }

  // ---------- Wiki: темы ----------
  getThemes()     { return this.get('/wiki/themes/'); }
  createTheme(data) { return this.post('/wiki/themes/', data); }
  updateTheme(id, data) { return this.patch(`/wiki/themes/${id}/`, data); }
  deleteTheme(id) { return this.delete(`/wiki/themes/${id}/`); }

  // ---------- Wiki: статистика ----------
  getWikiStatistics() { return this.get('/wiki/statistics/'); }

  // ---------- Core: пользователи ----------
  getCurrentUser()      { return this.get('/core/auth/me/'); }
  updateProfile(data) { return this.patch('/core/me/', data); }
  uploadAvatar(formData) { return this.upload('/core/me/', formData, 'PATCH'); }
  getUser(username)     { return this.get(`/core/users/${username}/`); }
  getUsers(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.get(`/core/users/${query ? `?${query}` : ''}`);
  }
  getUserGroups()       { return this.get('/core/me/groups/'); } // доступные группы

  getOnlineUsers() { return this.get('/core/online/users/'); }
  getOnlineCount() { return this.get('/core/online/count/'); }

  // ---------- Core: группы ----------
  getGroups()     { return this.get('/core/groups/'); }
  createGroup(data) { return this.post('/core/groups/', data); }
  updateGroup(id, data) { return this.patch(`/core/groups/${id}/`, data); }
  deleteGroup(id) { return this.delete(`/core/groups/${id}/`); }

  // ---------- Core: инвентарь ----------
  getMyInventory() { return this.get('/core/me/inventory/'); }
  addMyInventoryItem(itemType, itemId) { return this.post('/core/me/inventory/', { item_type: itemType, item_id: itemId }); }
  removeMyInventoryItem(itemType, itemId) { return this.delete(`/core/me/inventory/${itemType}/${itemId}/`); }

  // Админские методы для управления инвентарём пользователей
  getUserInventory(username) { return this.get(`/core/users/${username}/inventory/`); }
  addUserInventoryItem(username, itemType, itemId) { return this.post(`/core/users/${username}/inventory/`, { item_type: itemType, item_id: itemId }); }
  removeUserInventoryItem(username, itemType, itemId) { return this.delete(`/core/users/${username}/inventory/${itemType}/${itemId}/`); }

  // ---------- Core: права ----------
  getPermissions()       { return this.get('/core/permissions/'); }         // для админов
  getMyPermissions()     { return this.get('/core/me/permissions/'); }      // для текущего пользователя
  checkPermissions(perms) { return this.post('/core/me/check-permissions/', { permissions: perms }); }

  // ---------- Common: иконки и изображения ----------
  getIcons()      { return this.get('/common/icons/'); }
  createIcon(formData) { return this.upload('/common/icons/', formData); }
  updateIcon(id, formData) { return this.upload(`/common/icons/${id}/`, formData, 'PATCH'); }
  deleteIcon(id)  { return this.delete(`/common/icons/${id}/`); }

  createImage(formData) { return this.upload('/common/image/', formData); }

  // ---------- Social: посты ----------
  getProfilePosts(username) { return this.get(`/social/profile/${username}/posts/`); }
  getPost(id) { return this.get(`/social/profile/posts/${id}/`); }
  createPost(data) { return this.post('/social/profile/posts/', data); }
  updatePost(id, data) { return this.put(`/social/profile/posts/${id}/`, data); }
  deletePost(id) { return this.delete(`/social/profile/posts/${id}/`); }

  // ---------- Shop: товары ----------
  getProducts(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.get(`/shop/products/${query ? `?${query}` : ''}`);
  }
  createProduct(data) { return this.post('/shop/products/', data); }
  updateProduct(id, data) { return this.patch(`/shop/products/${id}/`, data); }
  deleteProduct(id) { return this.delete(`/shop/products/${id}/`); }

  // ---------- Shop: категории ----------
  getShopCategories() { return this.get('/shop/categories/'); }
  createShopCategory(data) { return this.post('/shop/categories/', data); }
  updateShopCategory(id, data) { return this.patch(`/shop/categories/${id}/`, data); }
  deleteShopCategory(id) { return this.delete(`/shop/categories/${id}/`); }

  // ---------- Shop: покупки ----------
  purchaseProduct(productId) { return this.post(`/shop/purchase/${productId}/`); }
  getPurchases() { return this.get('/shop/purchases/'); }
  getPurchase(id) { return this.get(`/shop/purchases/${id}/`); }
  refundPurchase(id) { return this.post(`/shop/purchases/${id}/refund/`); }

  // ---------- News ----------
  getNewsCategories() { return this.get('/news/categories/'); }
  createNewsCategory(data) { return this.post('/news/categories/', data); }
  updateNewsCategory(id, data) { return this.patch(`/news/categories/${id}/`, data); }
  deleteNewsCategory(id) { return this.delete(`/news/categories/${id}/`); }

  getNewsPosts(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.get(`/news/posts/${query ? `?${query}` : ''}`);
  }
  createNewsPost(data) { return this.post('/news/posts/', data); }
  updateNewsPost(id, data) { return this.patch(`/news/posts/${id}/`, data); }
  deleteNewsPost(id) { return this.delete(`/news/posts/${id}/`); }
  getNewsPost(id) { return this.get(`/news/posts/${id}/`); }

  // ---------- Debug: маршруты API ----------
  getApiRoutes() { return this.get('/debug/routes/'); }
}

export const api = new ApiClient('/api/v1');