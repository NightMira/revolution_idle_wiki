// static/js/tree/guide/guide_panel.js
import { api } from '../../core/api.js';
import { showToast } from '../../core/toast.js';
import { confirmAction } from '../../core/confirm.js';
import { userPermissions } from '../../core/user_permissions.js';

export class GuidePanel {
  constructor(containerEl, { onOpenFullGuide, onEdit, onCreate, onDelete, onTogglePublish, onProgressChanged } = {}) {
    this.container = containerEl;
    this.currentNode = null;
    this.isFavorite = false;
    this.isCollapsed = true;
    this.canEditNode = userPermissions.canEditNode();
    this.canPublishNode = userPermissions.canPublishNode();
    this.callbacks = { onOpenFullGuide, onEdit, onCreate, onDelete, onTogglePublish, onProgressChanged };

    this._renderBase();
    this._setCollapsed(true);
  }

  _renderBase() {
    const container = document.getElementById('guide-bubble-container');
    if (!container) return;
    container.innerHTML = `
      <div class="guide-panel collapsed" id="guide-panel">
        <button class="guide-bubble">
          <span class="bubble-icon">◉</span>
          <span class="bubble-title">Карта развития</span>
        </button>
        <div class="guide-content">
          <div class="guide-panel-header">
            <h2 id="gp-title">Выберите ноду</h2>
            <span id="gp-status"></span>
          </div>
          <p id="gp-desc">Нажмите на ноду на карте, чтобы увидеть её описание.</p>
          <div class="guide-panel-actions" id="guide-actions"></div>
        </div>
      </div>
    `;
    this.panel = container.querySelector('#guide-panel');
    this.bubble = container.querySelector('.guide-bubble');
    this.bubbleIcon = container.querySelector('.bubble-icon');
    this.bubbleTitle = container.querySelector('.bubble-title');
    this.content = container.querySelector('.guide-content');

    this.bubble.addEventListener('click', () => this.toggle());
    this._renderDefaultButtons();
  }

  _setCollapsed(collapsed) {
    this.isCollapsed = collapsed;
    if (collapsed) {
      this.panel?.classList.remove('expanded');
      this.panel?.classList.add('collapsed');
      if (this.content) this.content.style.display = 'none';
    } else {
      this.panel?.classList.add('expanded');
      this.panel?.classList.remove('collapsed');
      if (this.content) this.content.style.display = '';
    }
  }

  toggle() {
    this.isCollapsed = !this.isCollapsed;
    this._setCollapsed(this.isCollapsed);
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
    const statusText = {
      'completed': '✓ Завершено',
      'current': '⚡ Текущая',
      'available': '🔓 Доступно',
      'locked': '🔒 Заблокировано',
    }[node.status] || '';

    statusEl.textContent = statusText;
    statusEl.className = `status-badge status-${node.status}`;

    try {
      const favs = await api.getFavorites();
      this.isFavorite = favs.some(f => f.id === node.id);
    } catch { this.isFavorite = false; }

    this._renderNodeButtons(node);

    if (this.isCollapsed) this.toggle();
  }

  _renderNodeButtons(node) {
    const canComplete = node.status === 'available' || node.status === 'current';
    const isLocked = node.status === 'locked';
    const actionsEl = document.getElementById('guide-actions');
    actionsEl.innerHTML = `
      <button id="gp-favorite" class="secondary-btn" ${isLocked ? 'disabled' : ''}>
        ${this.isFavorite ? '⭐ В избранном' : '⭐ В избранное'}
      </button>
      <button id="gp-complete" class="primary-btn" ${canComplete ? '' : 'disabled'}>
        ${node.status === 'completed' ? '✓ Завершено' : '✅ Завершить'}
      </button>
      <button id="gp-full-guide" class="secondary-btn" ${isLocked ? 'disabled' : ''}>📖 Полный гайд</button>
      ${this.canEditNode || this.canPublishNode ? '<hr class="action-divider">' : ''}
      ${this.canEditNode ? '<button id="gp-edit" class="secondary-btn">✏️ Редактировать</button>' : ''}
      ${this.canEditNode ? '<button id="gp-delete" class="secondary-btn danger">🗑️ Удалить</button>' : ''}
      ${this.canEditNode ? '<button id="gp-create-child" class="secondary-btn">➕ Дочерняя</button>' : ''}
      ${this.canPublishNode ? `<button id="gp-toggle-publish" class="secondary-btn">${node.is_published ? '👁️ Скрыть' : '👁️ Опубликовать'}</button>` : ''}
    `;

    document.getElementById('gp-favorite')?.addEventListener('click', () => this._toggleFavorite());
    document.getElementById('gp-complete')?.addEventListener('click', () => this._completeNode(node));
    document.getElementById('gp-full-guide')?.addEventListener('click', () => {
      this.callbacks.onOpenFullGuide?.(node);
    });
    document.getElementById('gp-edit')?.addEventListener('click', () => this.callbacks.onEdit?.(node));
    document.getElementById('gp-delete')?.addEventListener('click', async () => {
      const ok = await confirmAction('Удалить?');
      if (ok) {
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
        await api.removeFavorite(this.currentNode,slug);
        this.isFavorite = false;
      } else {
        await api.addFavorite(this.currentNode.slug);
        this.isFavorite = true;
      }
      this._renderNodeButtons(this.currentNode);
      showToast(this.isFavorite ? 'Добавлено в избранное' : 'Удалено из избранного', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async _completeNode(node) {
    try {
        await api.completeNode(node.slug);
        node.status = 'completed';
        this._renderNodeButtons(node);
        showToast('Прогресс сохранён', 'success');
        this.callbacks.onProgressChanged?.();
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
    actionsEl.innerHTML = this.canEditNode
      ? '<button id="gp-create" class="primary-btn">➕ Добавить ноду</button>'
      : '';
    document.getElementById('gp-create')?.addEventListener('click', () => this.callbacks.onCreate?.());
  }

  hide() {
    if (!this.isCollapsed) this.toggle();
  }
}