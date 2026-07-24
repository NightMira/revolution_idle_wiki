// API Client for Revolution Idle Wiki

const API = {
    baseURL: '/api',

    // Общие настройки
    async request(url, options = {}) {
        const token = localStorage.getItem('token'); // если будет JWT
        const headers = {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` }),
            ...options.headers
        };

        try {
            const res = await fetch(`${this.baseURL}${url}`, {
                ...options,
                headers
            });

            if (!res.ok) {
                const error = await res.json().catch(() => ({}));
                throw new Error(error.detail || `HTTP ${res.status}`);
            }

            return await res.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    // GET
    async get(url) {
        return this.request(url, { method: 'GET' });
    },

    // POST
    async post(url, data = {}) {
        return this.request(url, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    // DELETE
    async delete(url) {
        return this.request(url, { method: 'DELETE' });
    },

    // Методы
    getTree() {
        return this.get('/tree/');
    },

    getNode(slug) {
        return this.get(`/node/${slug}/`);
    },

    search(query) {
        return this.get(`/search/?q=${encodeURIComponent(query)}`);
    },

    toggleFavorite(nodeId) {
        return this.post('/favorite/', { node_id: nodeId });
    },

    // Ачивки
    getAchievements() {
        return this.get('/achievements/');
    },

    unlockAchievement(slug) {
        return this.post('/achievements/unlock/', { slug });
    },

    removeAchievement(slug) {
        return this.delete(`/achievements/${slug}/`);
    }
};

window.API = API;