// API Client for Revolution Idle Wiki

const API = {
    baseURL: '/api',

    async getTree() {
        const res = await fetch(`${this.baseURL}/tree/`);
        if (!res.ok) throw new Error('Failed to load tree');
        return res.json();
    },

    async getNode(slug) {
        const res = await fetch(`${this.baseURL}/node/${slug}/`);
        if (!res.ok) throw new Error('Node not found');
        return res.json();
    },

    async search(query) {
        const res = await fetch(`${this.baseURL}/search/?q=${encodeURIComponent(query)}`);
        return res.json();
    },

    async toggleFavorite(nodeId) {
        const res = await fetch(`${this.baseURL}/favorite/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ node_id: nodeId })
        });
        return res.json();
    }
};

// Глобальный доступ
window.API = API;

// Пример использования в tree.js
// API.getTree().then(data => Renderer.renderTree(data));