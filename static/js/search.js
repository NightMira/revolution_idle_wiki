// Advanced Search for Revolution Idle Wiki

const Search = {
    init() {
        const input = document.getElementById('global-search');
        if (!input) return;

        input.addEventListener('input', this.debounce(this.performSearch.bind(this), 250));
    },

    debounce(fn, delay) {
        let timer;
        return (...args) => {
            clearTimeout(timer);
            timer = setTimeout(() => fn(...args), delay);
        };
    },

    async performSearch(e) {
        const query = e.target.value.trim();
        if (query.length < 2) {
            this.clearHighlights();
            return;
        }

        try {
            const results = await API.search(query);
            this.handleResults(results, query);
        } catch (error) {
            console.error('Search failed:', error);
        }
    },

    handleResults(results, query) {
        this.clearHighlights();

        results.forEach(result => {
            const nodeEl = document.querySelector(`.node[data-id="${result.id}"]`);
            if (nodeEl) {
                nodeEl.classList.add('search-highlight');
                // Центрируем карту на первой найденной ноде
                if (results.indexOf(result) === 0) {
                    this.centerOnNode(nodeEl);
                }
            }
        });
    },

    clearHighlights() {
        document.querySelectorAll('.search-highlight').forEach(el => {
            el.classList.remove('search-highlight');
        });
    },

    centerOnNode(nodeElement) {
        // Простая центровка (можно улучшить)
        nodeElement.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });
    }
};

// Автозапуск
document.addEventListener('DOMContentLoaded', () => Search.init());

window.Search = Search;