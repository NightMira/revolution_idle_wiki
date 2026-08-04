// static/js/tree/guide/guide_panel.js
import { api } from '../../core/api.js';
import { showToast } from '../../core/ui.js';

export class GuidePanel {
  constructor(containerEl, { isAdmin, onOpenFullGuide, onEdit, onCreate, onDelete, onTogglePublish } = {}) {
    this.container = containerEl;
    this.currentNode = null;
    this.isFavorite = false;
    this.isCollapsed = true;
    this.isAdmin = isAdmin;
    this.callbacks = { onOpenFullGuide, onEdit, onCreate, onDelete, onTogglePublish };
    this.manageMenu = null; // DOM-элемент выпадающего меню
    this._renderBase();
    this._setCollapsed(true);
  }

  _renderBase() {
    this.container.innerHTML = `
      <div class="guide-panel-content">
        <div class="guide-panel-handle" id="gp-handle">
          <button class="toggle-btn" id="gp-toggle">▲</button>
        </div>
        <div class="guide-panel-body">
          <div class="guide-panel-header">
            <h2 id="gp-title">Выберите ноду</h2>
            <span id="gp-status"></span>
          </div>
          <p id="gp-desc"></p>
          <div class="guide-panel-actions">
            <button id="gp-full-guide" class="primary-btn">📖 Полный гайд</button>
            <button id="gp-favorite" class="secondary-btn">⭐ В избранное</button>
            ${this.isAdmin ? '<button id="gp-manage" class="secondary-btn">⚙️ Управление</button>' : ''}
          </div>
        </div>
      </div>
    `;
    this.container.classList.add('guide-panel-bottom');

    // Сворачивание/разворачивание
    this.container.querySelector('#gp-toggle').onclick = () => {
      this.isCollapsed = !this.isCollapsed;
      this._setCollapsed(this.isCollapsed);
    };

    // Кнопки действий
    this.container.querySelector('#gp-full-guide').onclick = () => {
      if (this.currentNode) this.callbacks.onOpenFullGuide?.(this.currentNode);
    };
    this.container.querySelector('#gp-favorite').onclick = () => this._toggleFavorite();

    // Кнопка "Управление" (только для админа)
    const manageBtn = this.container.querySelector('#gp-manage');
    if (manageBtn) {
      manageBtn.onclick = (e) => {
        e.stopPropagation();
        this._toggleManageMenu();
      };
    }
  }

  _setCollapsed(collapsed) {
    this.isCollapsed = collapsed;
    const body = this.container.querySelector('.guide-panel-body');
    const toggleBtn = document.getElementById('gp-toggle');
    if (collapsed) {
      this.container.classList.remove('expanded');
      body.style.display = 'none';
      toggleBtn.textContent = '▲';
    } else {
      this.container.classList.add('expanded');
      body.style.display = '';
      toggleBtn.textContent = '▼';
    }
    // Закрываем меню управления при сворачивании
    if (collapsed) this._hideManageMenu();
  }

  // ---------- Меню управления ----------
  _createManageMenu() {
    if (this.manageMenu) return;
    const menu = document.createElement('div');
    menu.className = 'manage-menu';
    menu.innerHTML = `
      <button data-action="create">➕ Создать ноду</button>
      <button data-action="edit">✏️ Редактировать ноду</button>
      <button data-action="delete">🗑️ Удалить ноду</button>
      <button data-action="toggle-publish">👁️ Опубликовать / Скрыть</button>
    `;
    document.body.appendChild(menu);

    menu.querySelector('[data-action="create"]').onclick = () => {
      this.callbacks.onCreate?.();
      this._hideManageMenu();
    };
    menu.querySelector('[data-action="edit"]').onclick = () => {
      if (this.currentNode) this.callbacks.onEdit?.(this.currentNode);
      this._hideManageMenu();
    };
    menu.querySelector('[data-action="delete"]').onclick = () => {
      if (this.currentNode) this.callbacks.onDelete?.(this.currentNode.slug);
      this._hideManageMenu();
    };
    menu.querySelector('[data-action="toggle-publish"]').onclick = () => {
      if (this.currentNode) this.callbacks.onTogglePublish?.(this.currentNode.slug, !this.currentNode.is_published);
      this._hideManageMenu();
    };

    this.manageMenu = menu;
  }

  _toggleManageMenu() {
    this._createManageMenu();
    if (!this.manageMenu) return;
    const btn = document.getElementById('gp-manage');
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    // Позиционируем меню над кнопкой
    this.manageMenu.style.left = rect.left + 'px';
    this.manageMenu.style.bottom = (window.innerHeight - rect.top + 8) + 'px'; // 8px отступ
    this.manageMenu.classList.toggle('visible');
  }

  _hideManageMenu() {
    this.manageMenu?.classList.remove('visible');
  }

  // ---------- Остальные методы ----------
  async show(node) {
    this.currentNode = node;
    document.getElementById('gp-title').textContent = node.title || 'Без названия';
    document.getElementById('gp-desc').textContent = node.short_description || '';
    const statusEl = document.getElementById('gp-status');
    statusEl.textContent = node.status === 'completed' ? '✓ Завершено' : '⚡ Доступно';
    statusEl.className = `status-badge ${node.status}`;

    if (this.isCollapsed) this._setCollapsed(false);

    try {
      const favs = await api.get('/wiki/favorites/');
      this.isFavorite = favs.some(f => f.id === node.id);
    } catch { this.isFavorite = false; }
    this._updateFavoriteButton();
    this.container.classList.add('visible');
  }

  _updateFavoriteButton() {
    const btn = document.getElementById('gp-favorite');
    if (!btn) return;
    btn.textContent = this.isFavorite ? '⭐ В избранном' : '⭐ В избранное';
    btn.classList.toggle('active', this.isFavorite);
  }

  async _toggleFavorite() {
    if (!this.currentNode) return;
    try {
      if (this.isFavorite) {
        await api.delete(`/wiki/favorites/${this.currentNode.slug}/`);
        this.isFavorite = false;
      } else {
        await api.post(`/wiki/favorites/${this.currentNode.slug}/`);
        this.isFavorite = true;
      }
      this._updateFavoriteButton();
      showToast(this.isFavorite ? 'Добавлено в избранное' : 'Удалено из избранного', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  reset() {
    this.currentNode = null;
    this.isFavorite = false;
    document.getElementById('gp-title').textContent = 'Выберите ноду';
    document.getElementById('gp-desc').textContent = '';
    document.getElementById('gp-status').textContent = '';
    this._updateFavoriteButton();
    this.container.classList.remove('visible');
    if (!this.isCollapsed) this._setCollapsed(true);
    this._hideManageMenu();
  }

  hide() {
    this.container.classList.remove('visible');
    this._hideManageMenu();
  }
}