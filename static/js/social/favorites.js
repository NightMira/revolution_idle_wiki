// static/js/social/favorites.js
import { api } from '../core/api.js';
import { escapeHTML } from '../core/utils.js';

class FavoritesModal {
  constructor() {
    this.modal = null;
    this.favorites = [];
  }

  async open() {
    if (!this.modal) this._createModal();
    this.modal.classList.add('show');
    try {
      this.favorites = await api.get('/wiki/favorites/');
      this._renderList();
    } catch (e) {
      this._showError(e.message);
    }
  }

  close() { this.modal?.classList.remove('show'); }

  _createModal() {
    this.modal = document.createElement('div');
    this.modal.id = 'favorites-modal';
    this.modal.innerHTML = `
      <div class="favorites-window">
        <div class="favorites-header">
          <h2>Избранное</h2>
          <button class="close-btn">✕</button>
        </div>
        <input id="favorites-search" class="favorites-search" placeholder="Поиск...">
        <div id="favorites-list"></div>
      </div>
    `;
    document.body.appendChild(this.modal);
    this.modal.querySelector('.close-btn').onclick = () => this.close();
    this.modal.addEventListener('click', e => { if (e.target === this.modal) this.close(); });
    this.modal.querySelector('#favorites-search').oninput = (e) => this._renderList(e.target.value);
  }

  _renderList(filter = '') {
    const list = this.modal.querySelector('#favorites-list');
    const query = filter.toLowerCase();
    const filtered = this.favorites.filter(f => f.title?.toLowerCase().includes(query));
    list.innerHTML = filtered.map(f => `
      <div class="favorite-card" data-slug="${f.slug}">
        <div class="favorite-icon">⭐</div>
        <div class="favorite-info">
          <div class="favorite-title">${escapeHTML(f.title)}</div>
          <div class="favorite-category">${escapeHTML(f.orbit?.name || '')} · ${escapeHTML(f.category?.name || '')}</div>
        </div>
        <button class="remove-fav" data-slug="${f.slug}">×</button>
      </div>
    `).join('');

    // Клик по карточке → перейти на страницу дерева с параметром ?node=slug
    list.querySelectorAll('.favorite-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.remove-fav')) return; // не срабатывать на кнопке удаления
        const slug = card.dataset.slug;
        window.location.href = `/?node=${slug}`;
      });
    });

    // Удаление из избранного
    list.querySelectorAll('.remove-fav').forEach(btn => {
      btn.onclick = async (e) => {
        e.stopPropagation();
        const slug = btn.dataset.slug;
        await api.delete(`/wiki/favorites/${slug}/`);
        this.favorites = this.favorites.filter(f => f.slug !== slug);
        this._renderList(filter);
      };
    });
  }

  _showError(msg) {
    this.modal.querySelector('#favorites-list').innerHTML = `<p class="error">${escapeHTML(msg)}</p>`;
  }
}

export const favoritesModal = new FavoritesModal();