// static/js/tree/guide/guide_panel.js
import { api } from '../../core/api.js';
import { showToast } from '../../core/toast.js';

export class GuidePanel {
  constructor(containerEl, { isAdmin, onOpenFullGuide, onEdit, onCreate, onDelete, onTogglePublish } = {}) {
    this.container = containerEl;
    this.currentNode = null;
    this.isFavorite = false;
    this.isCollapsed = true;
    this.isAdmin = isAdmin;
    this.callbacks = { onOpenFullGuide, onEdit, onCreate, onDelete, onTogglePublish };

    this.bubble = this.container.querySelector('.guide-bubble');
    this.bubbleIcon = this.container.querySelector('.bubble-icon');
    this.bubbleTitle = this.container.querySelector('.bubble-title');
    this.content = this.container.querySelector('.guide-content');

    this.bubble.addEventListener('click', () => this.toggle());
    console.log('GuideP_anel constructor', this.container, this.bubble, this.bubbleIcon, this.bubbleTitle, this.content);
  }

  toggle() {
    this.isCollapsed = !this.isCollapsed;
    if (this.isCollapsed) {
      this.container.classList.remove('expanded');
      this.container.classList.add('collapsed');
    } else {
      this.container.classList.add('expanded');
      this.container.classList.remove('collapsed');
    }
  }

  async show(node) {
    this.currentNode = node;

    // Обновляем баббл
    this.bubbleTitle.textContent = node.title || 'Без названия';
    if (node.icon && node.icon.svg_code) {
      this.bubbleIcon.innerHTML = node.icon.svg_code;
    } else {
      this.bubbleIcon.innerHTML = '<span>◉</span>';
    }

    // Заполняем контент
    document.getElementById('gp-title').textContent = node.title || 'Без названия';
    document.getElementById('gp-desc').textContent = node.short_description || '';
    const statusEl = document.getElementById('gp-status');
    statusEl.textContent = node.status === 'completed' ? '✓ Завершено' : '⚡ Доступно';
    statusEl.className = `status-badge ${node.status}`;

    try {
      const favs = await api.get('/wiki/favorites/');
      this.isFavorite = favs.some(f => f.id === node.id);
    } catch { this.isFavorite = false; }

    this._renderNodeButtons(node);

    if (this.isCollapsed) this.toggle();
  }

  _renderNodeButtons(node) {
    const actionsEl = document.getElementById('guide-actions');
    actionsEl.innerHTML = `
      <button id="gp-favorite" class="secondary-btn">${this.isFavorite ? '⭐ В избранном' : '⭐ В избранное'}</button>
      <button id="gp-complete" class="primary-btn">${node.status === 'completed' ? '✓ Завершено' : '✅ Завершить'}</button>
      <button id="gp-full-guide" class="secondary-btn">📖 Полный гайд</button>
      ${this.isAdmin ? '<hr class="action-divider">' : ''}
      ${this.isAdmin ? '<button id="gp-edit" class="secondary-btn">✏️ Редактировать</button>' : ''}
      ${this.isAdmin ? '<button id="gp-delete" class="secondary-btn danger">🗑️ Удалить</button>' : ''}
      ${this.isAdmin ? '<button id="gp-create-child" class="secondary-btn">➕ Дочерняя</button>' : ''}
      ${this.isAdmin ? `<button id="gp-toggle-publish" class="secondary-btn">${node.is_published ? '👁️ Скрыть' : '👁️ Опубликовать'}</button>` : ''}
    `;

    document.getElementById('gp-favorite')?.addEventListener('click', () => this._toggleFavorite());
    document.getElementById('gp-complete')?.addEventListener('click', () => this._completeNode(node));
    document.getElementById('gp-full-guide')?.addEventListener('click', () => {
      console.log('Opening full guide for node:', node);
      this.callbacks.onOpenFullGuide?.(node);
    });
    document.getElementById('gp-edit')?.addEventListener('click', () => this.callbacks.onEdit?.(node));
    document.getElementById('gp-delete')?.addEventListener('click', () => {
      if (confirm('Удалить ноду?')) {
        this.callbacks.onDelete?.(this.currentNode.id);
      }
    });
    document.getElementById('gp-create-child')?.addEventListener('click', () => {
      console.log('Creating child node for:', this.currentNode);
      this.callbacks.onCreate?.({
        parent: this.currentNode.id,
        category: this.currentNode.category?.id,
        orbit: this.currentNode.orbit?.id,
        order: (this.currentNode.order || 0) + 1,
      });
    });
    document.getElementById('gp-toggle-publish')?.addEventListener('click', () => {
      this.callbacks.onTogglePublish?.(this.currentNode.id, !this.currentNode.is_published);
    });
  }

  updatePublishButton(isPublished) {
    const btn = document.getElementById('gp-toggle-publish');
    if (btn) {
        btn.textContent = isPublished ? '👁️ Скрыть' : '👁️ Опубликовать';
        if (this.currentNode) this.currentNode.is_published = isPublished;
    }
  }

  async _toggleFavorite() {
    if (!this.currentNode || !this.currentNode.slug) return;
    try {
      if (this.isFavorite) {
        await api.delete(`/wiki/favorites/${this.currentNode.slug}/`);
        this.isFavorite = false;
      } else {
        await api.post(`/wiki/favorites/${this.currentNode.slug}/`);
        this.isFavorite = true;
      }
      this._renderNodeButtons(this.currentNode);
      showToast(this.isFavorite ? 'Добавлено в избранное' : 'Удалено из избранного', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async _completeNode(node) {
    if (!node || !node.slug) return;
    try {
      await api.post(`/wiki/progress/${node.slug}/complete/`);
      node.status = 'completed';
      this._renderNodeButtons(node);
      showToast('Прогресс сохранён', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  reset() {
    this.currentNode = null;
    this.isFavorite = false;
    this.bubbleTitle.textContent = 'Карта развития';
    this.bubbleIcon.innerHTML = '<span>◉</span>';
    document.getElementById('gp-title').textContent = 'Выберите ноду';
    document.getElementById('gp-desc').textContent = 'Нажмите на ноду на карте, чтобы увидеть её описание.';
    document.getElementById('gp-status').textContent = '';
    document.getElementById('gp-status').className = 'status-badge';
    this._renderDefaultButtons();
    if (!this.isCollapsed) this.toggle();
  }

  _renderDefaultButtons() {
    const actionsEl = document.getElementById('guide-actions');
    actionsEl.innerHTML = this.isAdmin
      ? '<button id="gp-create" class="primary-btn">➕ Добавить ноду</button>'
      : '';
    document.getElementById('gp-create')?.addEventListener('click', () => this.callbacks.onCreate?.());
  }

  hide() {
    if (!this.isCollapsed) this.toggle();
  }
}