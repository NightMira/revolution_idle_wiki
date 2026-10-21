// js/tree/control_panel.js

import { api } from '../core/api.js';
import { showToast } from '../core/toast.js';
import { EntityEditor } from './entity_editor.js';
import { confirmAction } from '../core/confirm.js';

const asArray = value => Array.isArray(value) ? value : Array.isArray(value?.results) ? value.results : [];

export class ControlPanel {
  constructor({ nodeEditor }) {
    this.nodeEditor = nodeEditor;
    this.activeTab = 'dashboard';
    this.permissionData = { permissions: [], is_superuser: false, is_staffed: false };
    this.overlay = null;
    this.panel = null;
    this.content = null;
    this.bubble = null;
    this.tabs = [];
    this.nodes = [];

    this.entityEditor = new EntityEditor(() => this._renderTab(), { canManagePermissions: false });
  }

  render(nodes) {
    this.nodes = nodes;
  }

  async init() {
    try {
      this.permissionData = await api.getMyPermissions();
    } catch (err) {
      console.error('Ошибка загрузки прав:', err);
      return false;
    }

    const requiredPermissions = [
      'wiki.manage_nodes',
      'wiki.publish_nodes',
      'wiki.manage_achievements',
      'wiki.manage_themes',
      'wiki.manage_categories',
      'wiki.manage_orbits',
      'wiki.manage_icons',
      'core.manage_groups',
    ];

    const hasPermission =
      this.permissionData.is_superuser ||
      requiredPermissions.some(permission =>
        this._hasPermission(permission)
      );

    if (!hasPermission) {
      return false;
    }

    this._createBubble();
    this._createPanel();

    window._controlPanel = this;

    return true;
  }

  // --------------------------------------------------
  // Permissions
  // --------------------------------------------------

  _hasPermission(permission) {
    if (this.permissionData.is_superuser || this.permissionData.is_staffed) {
      return true;
    }

    return this.permissionData.permissions.includes(permission);
  }

  // --------------------------------------------------
  // Utility
  // --------------------------------------------------

  _escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    })[char]);
  }

  _renderError(container, error) {
    container.innerHTML = `
      <div class="control-error">
        <strong>Не удалось загрузить раздел</strong>
        <p>${this._escapeHtml(error?.message || 'Неизвестная ошибка')}</p>
        <button class="glass-button control-retry-btn">
          Повторить
        </button>
      </div>
    `;

    container.querySelector('.control-retry-btn')
      ?.addEventListener('click', () => this._renderTab());
  }

  // --------------------------------------------------
  // Bubble
  // --------------------------------------------------

  _createBubble() {
    const container = document.getElementById('control-bubble-container');

    if (!container) {
      console.warn('Не найден #control-bubble-container');
      return;
    }

    container.innerHTML = `
      <button
        type="button"
        class="guide-bubble control-bubble"
        aria-label="Открыть панель управления"
        aria-expanded="false"
        aria-controls="control-panel"
      >
        <span class="bubble-icon" aria-hidden="true">⚙</span>
        <span class="bubble-title">Управление</span>
      </button>
    `;

    this.bubble = container.querySelector('.control-bubble');

    this.bubble.addEventListener('click', () => {
      this.overlay?.classList.contains('open')
        ? this.close()
        : this.open();
    });
  }

  // --------------------------------------------------
  // Compact floating panel
  // --------------------------------------------------

  _createPanel() {
    this.tabs = [
      {
        id: 'dashboard',
        label: 'Статистика',
        icon: '📊',
        show: true,
      },
      {
        id: 'orbits',
        label: 'Орбиты',
        icon: '🪐',
        show: this._hasPermission('wiki.manage_orbits'),
      },
      {
        id: 'nodes',
        label: 'Ноды',
        icon: '🌳',
        show: this._hasPermission('wiki.manage_nodes'),
      },
      {
        id: 'categories',
        label: 'Категории',
        icon: '🗂',
        show: this._hasPermission('wiki.manage_categories'),
      },
      {
        id: 'icons',
        label: 'Иконки',
        icon: '🎨',
        show: this._hasPermission('wiki.manage_icons'),
      },
      {
        id: 'achievements',
        label: 'Достижения',
        icon: '🏆',
        show: this._hasPermission('wiki.manage_achievements'),
      },
      {
        id: 'themes',
        label: 'Темы',
        icon: '🎭',
        show: this._hasPermission('wiki.manage_themes'),
      },
      {
        id: 'groups',
        label: 'Группы',
        icon: '👥',
        show: this._hasPermission('core.manage_groups'),
      },
      {
        id: 'api',
        label: 'API',
        icon: '🔌',
        show: this.permissionData.is_superuser,
      },
    ];

    const navHtml = this.tabs
      .filter(tab => tab.show)
      .map(tab => `
        <button
          type="button"
          class="control-tab ${tab.id === this.activeTab ? 'active' : ''}"
          data-tab="${tab.id}"
          aria-selected="${tab.id === this.activeTab}"
          role="tab"
        >
          <span class="control-tab-icon" aria-hidden="true">${tab.icon}</span>
          <span>${tab.label}</span>
        </button>
      `)
      .join('');

    this.overlay = document.createElement('div');
    this.overlay.className = 'control-overlay';
    this.overlay.id = 'control-overlay';

    this.overlay.innerHTML = `
      <section
        class="glass-panel control-panel-window"
        id="control-panel"
        role="dialog"
        aria-label="Панель управления Wiki"
        aria-modal="false"
      >
        <header class="control-panel-header">
          <div class="control-panel-heading">
            <span class="control-panel-heading-icon" aria-hidden="true">⚙</span>
            <div>
              <h2>Управление Wiki</h2>
              <p class="control-panel-subtitle">Центр управления проектом</p>
            </div>
          </div>

          <button
            type="button"
            class="close-btn"
            aria-label="Закрыть панель"
            title="Закрыть"
          >✕</button>
        </header>

        <nav
          class="control-nav"
          role="tablist"
          aria-label="Разделы управления"
        >
          ${navHtml}
        </nav>

        <div
          class="control-content"
          id="control-content"
          role="tabpanel"
          tabindex="0"
        >
          <div class="loader" aria-label="Загрузка"></div>
        </div>

        <footer class="control-panel-footer">
          <span class="control-panel-status">
            <span class="control-status-dot"></span>
            Панель управления
          </span>
          <span class="control-panel-hint">Esc — закрыть</span>
        </footer>
      </section>
    `;

    document.body.appendChild(this.overlay);

    this.panel = this.overlay.querySelector('.control-panel-window');
    this.content = this.overlay.querySelector('#control-content');

    this.overlay.querySelector('.close-btn')
      .addEventListener('click', () => this.close());

    // Закрытие при нажатии вне панели.
    this.overlay.addEventListener('click', event => {
      if (event.target === this.overlay) {
        this.close();
      }
    });

    this.overlay.querySelectorAll('.control-tab').forEach(button => {
      button.addEventListener('click', () => {
        this._setActiveTab(button.dataset.tab);
      });
    });

    // Не закрываем панель при нажатии внутри неё.
    this.panel.addEventListener('click', event => {
      event.stopPropagation();
    });

    this._handleEscape = event => {
      if (
        event.key === 'Escape' &&
        this.overlay?.classList.contains('open')
      ) {
        this.close();
      }
    };

    document.addEventListener('keydown', this._handleEscape);

    this._renderTab();
  }

  _setActiveTab(tabId) {
    const tab = this.tabs.find(item => item.id === tabId && item.show);

    if (!tab) {
      return;
    }

    this.activeTab = tabId;

    this.overlay.querySelectorAll('.control-tab').forEach(button => {
      const active = button.dataset.tab === tabId;

      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', String(active));
    });

    this._renderTab();
  }

  open() {
    if (!this.overlay) {
      return;
    }

    this.overlay.classList.add('open');
    this.bubble?.classList.add('active');
    this.bubble?.setAttribute('aria-expanded', 'true');

    this._renderTab();
  }

  close() {
    if (!this.overlay) {
      return;
    }

    this.overlay.classList.remove('open');
    this.bubble?.classList.remove('active');
    this.bubble?.setAttribute('aria-expanded', 'false');

    this.bubble?.focus({ preventScroll: true });
  }

  // --------------------------------------------------
  // Tab rendering
  // --------------------------------------------------

  async _renderTab() {
    const container = this.content;

    if (!container) {
      return;
    }

    container.innerHTML = '<div class="loader" aria-label="Загрузка"></div>';

    try {
      switch (this.activeTab) {
        case 'dashboard':
          await this._renderDashboard(container);
          break;

        case 'orbits':
          await this._renderOrbits(container);
          break;

        case 'nodes':
          await this._renderNodes(container);
          break;

        case 'categories':
          await this._renderCategories(container);
          break;

        case 'icons':
          await this._renderIcons(container);
          break;

        case 'achievements':
          await this._renderAchievements(container);
          break;

        case 'themes':
          await this._renderThemes(container);
          break;

        case 'groups':
          await this._renderGroups(container);
          break;

        case 'api':
          await this._renderApi(container);
          break;

        default:
          container.innerHTML = '<p>Раздел не найден.</p>';
      }
    } catch (error) {
      console.error(`Ошибка раздела "${this.activeTab}":`, error);
      this._renderError(container, error);
    }
  }

  // --------------------------------------------------
  // Dashboard
  // --------------------------------------------------

  async _renderDashboard(container) {
    const stats = await api.getWikiStatistics();

    const statCards = [
      ['nodes', 'Ноды', `(${stats.published_nodes} опубл.)`],
      ['orbits', 'Орбиты', ''],
      ['categories', 'Категории', ''],
      ['icons', 'Иконки', ''],
      ['achievements', 'Достижения', ''],
      ['themes', 'Темы', ''],
      ['users', 'Пользователи', ''],
      ['completed_all_users', 'Прошли всё дерево', ''],
      ['new_users_week', 'Новых за неделю', ''],
      ['active_users_week', 'Активных за неделю', ''],
      ['total_favorites', 'Избранного', ''],
    ];

    const cardsHtml = statCards.map(([key, label, suffix]) => `
      <div class="glass-card stat-card">
        <span class="stat-value">${this._escapeHtml(stats[key] ?? 0)}</span>
        <span class="stat-label">
          ${label} ${suffix}
        </span>
      </div>
    `).join('');

    const progress = Number(stats.avg_progress_percent) || 0;
    const safeProgress = Math.max(0, Math.min(100, progress));

    container.innerHTML = `
      <section class="control-section">
        <div class="control-section-heading">
          <div>
            <h3>Обзор проекта</h3>
            <p>Основные показатели Wiki</p>
          </div>
        </div>

        <div class="stats-grid">
          ${cardsHtml}

          <div class="glass-card stat-card">
            <span class="stat-value">${this._escapeHtml(stats.total_posts ?? 0)}</span>
            <span class="stat-label">
              Постов (${this._escapeHtml(stats.posts_week ?? 0)} за неделю)
            </span>
          </div>

          <div class="glass-card stat-card">
            <span class="stat-value">${safeProgress.toFixed(1)}%</span>
            <span class="stat-label">Средний прогресс</span>
            <div class="mini-progress">
              <div
                class="mini-progress-fill"
                style="width:${safeProgress}%"
              ></div>
            </div>
          </div>
        </div>
      </section>

      <section class="control-section stats-section">
        <h3>Распределение прогресса</h3>
        <div class="progress-bars">
          ${Object.entries(stats.progress_distribution || {}).map(([range, count]) => {
            const percent = stats.users
              ? Math.max(0, Math.min(100, count / stats.users * 100))
              : 0;

            return `
              <div class="progress-row">
                <span>${this._escapeHtml(range)}</span>
                <div class="progress-bar">
                  <div class="progress-fill" style="width:${percent}%"></div>
                </div>
                <span>${this._escapeHtml(count)}</span>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <section class="control-section stats-section">
        <h3>Самые популярные ноды</h3>
        <div class="top-list">
          ${(stats.most_favorited || []).map(node => `
            <div class="top-item">
              <span>${this._escapeHtml(node.title)}</span>
              <span class="badge">${this._escapeHtml(node.fav_count)} ⭐</span>
            </div>
          `).join('') || '<p class="empty-state">Пока нет данных.</p>'}
        </div>
      </section>

      ${stats.last_updated_node ? `
        <div class="stats-footer">
          Последнее изменение:
          <strong>${this._escapeHtml(stats.last_updated_node)}</strong>
          ${stats.last_updated_at
            ? `(${this._escapeHtml(new Date(stats.last_updated_at).toLocaleString())})`
            : ''}
        </div>
      ` : ''}
    `;
  }

  // --------------------------------------------------
  // Orbits
  // --------------------------------------------------

  async _renderOrbits(container) {
    const orbits = await api.getOrbits();

    container.innerHTML = `
      <div class="section-header">
        <h3>Орбиты</h3>
        <button
          type="button"
          class="glass-button primary create-btn"
          data-entity="orbit"
        >+ Создать</button>
      </div>

      <div class="entity-list">
        ${orbits.map(orbit => `
          <div class="glass-card entity-card">
            <div class="entity-info">
              <span class="entity-title">
                ◎ ${this._escapeHtml(orbit.name)}
              </span>
              <span class="entity-meta">
                Порядок: ${this._escapeHtml(orbit.order)}
              </span>
            </div>

            <div class="card-actions">
              <button
                type="button"
                class="edit-btn"
                data-entity="orbit"
                data-id="${this._escapeHtml(orbit.id)}"
                aria-label="Редактировать орбиту"
              >✏️</button>
              <button
                type="button"
                class="delete-btn"
                data-entity="orbit"
                data-id="${this._escapeHtml(orbit.id)}"
                aria-label="Удалить орбиту"
              >🗑️</button>
            </div>
          </div>
        `).join('') || '<p class="empty-state">Орбит пока нет.</p>'}
      </div>
    `;

    this._bindCrudButtons(container, 'orbit');
  }

  // --------------------------------------------------
  // Nodes
  // --------------------------------------------------

  async _renderNodes(container) {
    const nodes = await api.getNodes();

    container.innerHTML = `
      <div class="section-header">
        <h3>Ноды</h3>
        <button
          type="button"
          class="glass-button primary create-btn"
          data-entity="node"
        >+ Создать</button>
      </div>

      <input
        type="search"
        class="glass-input node-search"
        placeholder="Поиск по названию или slug..."
        aria-label="Поиск нод"
      >

      <div class="entity-list">
        ${nodes.map(node => `
          <div class="glass-card entity-card">
            <div class="entity-info">
              <span class="entity-title">
                ${this._escapeHtml(node.title)}
              </span>
              <span class="entity-meta">
                ${this._escapeHtml(node.slug || 'Без slug')}
              </span>
            </div>

            <div class="card-actions">
              <button
                type="button"
                class="select-node-btn"
                data-id="${this._escapeHtml(node.id)}"
                aria-label="Открыть ноду в дереве"
                title="Показать в дереве"
              >🔍</button>
              <button
                type="button"
                class="edit-btn"
                data-entity="node"
                data-id="${this._escapeHtml(node.id)}"
                aria-label="Редактировать ноду"
              >✏️</button>
              <button
                type="button"
                class="delete-btn"
                data-entity="node"
                data-id="${this._escapeHtml(node.id)}"
                aria-label="Удалить ноду"
              >🗑️</button>
            </div>
          </div>
        `).join('') || '<p class="empty-state">Нод пока нет.</p>'}
      </div>
    `;

    const searchInput = container.querySelector('.node-search');

    searchInput?.addEventListener('input', () => {
      const query = searchInput.value.trim().toLowerCase();

      container.querySelectorAll('.entity-card').forEach(card => {
        card.style.display = card.textContent.toLowerCase().includes(query)
          ? ''
          : 'none';
      });
    });

    container.querySelectorAll('.select-node-btn').forEach(button => {
      button.addEventListener('click', () => {
        const node = nodes.find(item => String(item.id) === button.dataset.id);

        if (node?.slug) {
          window.location.href = `/?node=${encodeURIComponent(node.slug)}`;
        } else {
          showToast('У этой ноды нет slug', 'error');
        }
      });
    });

    this._bindCrudButtons(container, 'node');
  }

  // --------------------------------------------------
  // Categories
  // --------------------------------------------------

  async _renderCategories(container) {
    const categories = await api.getCategories();

    container.innerHTML = `
      <div class="section-header">
        <h3>Категории</h3>
        <button
          type="button"
          class="glass-button primary create-btn"
          data-entity="category"
        >+ Создать</button>
      </div>

      <div class="entity-list">
        ${categories.map(category => `
          <div class="glass-card entity-card">
            <div class="entity-info">
              <span class="entity-title">
                ${this._escapeHtml(category.name)}
              </span>
              <span class="entity-meta">
                ${this._escapeHtml(category.slug)}
              </span>
            </div>

            <div class="card-actions">
              <button
                type="button"
                class="edit-btn"
                data-entity="category"
                data-id="${this._escapeHtml(category.id)}"
                aria-label="Редактировать категорию"
              >✏️</button>
              <button
                type="button"
                class="delete-btn"
                data-entity="category"
                data-id="${this._escapeHtml(category.id)}"
                aria-label="Удалить категорию"
              >🗑️</button>
            </div>
          </div>
        `).join('') || '<p class="empty-state">Категорий пока нет.</p>'}
      </div>
    `;

    this._bindCrudButtons(container, 'category');
  }

  // --------------------------------------------------
  // Icons
  // --------------------------------------------------

  async _renderIcons(container) {
    const icons = await api.getIcons();

    container.innerHTML = `
      <div class="section-header">
        <h3>Иконки</h3>
        <button
          type="button"
          class="glass-button primary create-btn"
          data-entity="icon"
        >+ Загрузить</button>
      </div>

      <div class="icon-gallery">
        ${icons.map(icon => `
          <div class="glass-card icon-card">
            <div class="icon-preview">
              ${this._renderIconSvg(icon.svg_code, icon.id, 48)}
            </div>

            <span class="icon-name">
              ${this._escapeHtml(icon.name)}
            </span>

            <div class="card-actions">
              <button
                type="button"
                class="edit-btn"
                data-entity="icon"
                data-id="${this._escapeHtml(icon.id)}"
                aria-label="Редактировать иконку"
              >✏️</button>
              <button
                type="button"
                class="delete-btn"
                data-entity="icon"
                data-id="${this._escapeHtml(icon.id)}"
                aria-label="Удалить иконку"
              >🗑️</button>
            </div>
          </div>
        `).join('') || '<p class="empty-state">Иконок пока нет.</p>'}
      </div>
    `;

    this._bindCrudButtons(container, 'icon');
  }

  _renderIconSvg(svgCode, iconId = '', size = 48) {
    if (!svgCode) {
      return '';
    }

    const prefix = `cp${iconId || Math.random().toString(36).slice(2, 9)}_`;

    let code = svgCode.trim()
      .replace(/\bid="([^"]+)"/g, (_, id) => `id="${prefix}${id}"`)
      .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${prefix}${id})`)
      .replace(/(href|xlink:href)="#([^"]+)"/g, (_, attr, id) =>
        `${attr}="#${prefix}${id}"`
      );

    if (/^<svg\b/i.test(code)) {
      return code
        .replace(/\s(width|height)="[^"]*"/gi, '')
        .replace(/<svg\b/i, `<svg width="${size}" height="${size}"`);
    }

    return `
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 124 124"
        width="${size}"
        height="${size}"
        fill="none"
      >${code}</svg>
    `;
  }

  // --------------------------------------------------
  // Achievements
  // --------------------------------------------------

  async _renderAchievements(container) {
    const achievements = await api.getAchievements();

    container.innerHTML = `
      <div class="section-header">
        <h3>Достижения</h3>
        <button
          type="button"
          class="glass-button primary create-btn"
          data-entity="achievement"
        >+ Создать</button>
      </div>

      <div class="entity-list">
        ${achievements.map(achievement => `
          <div class="glass-card entity-card">
            <div class="entity-info">
              <span class="entity-title">
                ${this._escapeHtml(achievement.name)}
              </span>
              <span class="entity-meta">
                Тип: ${this._escapeHtml(achievement.type)}
              </span>
            </div>

            <div class="card-actions">
              <button
                type="button"
                class="edit-btn"
                data-entity="achievement"
                data-id="${this._escapeHtml(achievement.id)}"
                aria-label="Редактировать достижение"
              >✏️</button>
              <button
                type="button"
                class="delete-btn"
                data-entity="achievement"
                data-id="${this._escapeHtml(achievement.id)}"
                aria-label="Удалить достижение"
              >🗑️</button>
            </div>
          </div>
        `).join('') || '<p class="empty-state">Достижений пока нет.</p>'}
      </div>
    `;

    this._bindCrudButtons(container, 'achievement');
  }

  // --------------------------------------------------
  // Themes
  // --------------------------------------------------

  async _renderThemes(container) {
    const themes = await api.getThemes();

    container.innerHTML = `
      <div class="section-header">
        <h3>Темы</h3>
        <button
          type="button"
          class="glass-button primary create-btn"
          data-entity="theme"
        >+ Создать</button>
      </div>

      <div class="entity-list">
        ${themes.map(theme => `
          <div class="glass-card entity-card">
            <div class="entity-info">
              <span class="entity-title">
                ${this._escapeHtml(theme.name)}
              </span>
              <span class="entity-meta">
                Источник: ${this._escapeHtml(theme.source)}
              </span>
            </div>

            <div class="card-actions">
              <button
                type="button"
                class="edit-btn"
                data-entity="theme"
                data-id="${this._escapeHtml(theme.id)}"
                aria-label="Редактировать тему"
              >✏️</button>
              <button
                type="button"
                class="delete-btn"
                data-entity="theme"
                data-id="${this._escapeHtml(theme.id)}"
                aria-label="Удалить тему"
              >🗑️</button>
            </div>
          </div>
        `).join('') || '<p class="empty-state">Тем пока нет.</p>'}
      </div>
    `;

    this._bindCrudButtons(container, 'theme');
  }

  // --------------------------------------------------
  // Groups
  // --------------------------------------------------

  async _renderGroups(container) {
    const groups = await api.getGroups();

    container.innerHTML = `
      <div class="section-header">
        <h3>Группы</h3>
        <button
          type="button"
          class="glass-button primary create-btn"
          data-entity="group"
        >+ Создать</button>
      </div>

      <div class="entity-list">
        ${groups.map(group => `
          <div class="glass-card entity-card">
            <div class="entity-info">
              <span class="entity-title">
                ${this._escapeHtml(group.name)}
              </span>
              <span class="entity-meta">
                Цвет: ${this._escapeHtml(group.color)}
              </span>
            </div>

            <div class="card-actions">
              <button
                type="button"
                class="edit-btn"
                data-entity="group"
                data-id="${this._escapeHtml(group.id)}"
                aria-label="Редактировать группу"
              >✏️</button>
              <button
                type="button"
                class="delete-btn"
                data-entity="group"
                data-id="${this._escapeHtml(group.id)}"
                aria-label="Удалить группу"
              >🗑️</button>
            </div>
          </div>
        `).join('') || '<p class="empty-state">Групп пока нет.</p>'}
      </div>
    `;

    this._bindCrudButtons(container, 'group');
  }

  // --------------------------------------------------
  // API debugger
  // --------------------------------------------------

  async _renderApi(container) {
    const routes = await api.getApiRoutes();
    const apiRoutes = routes.filter(route => route.path.includes('api/'));

    container.innerHTML = `
      <section class="control-section api-section">
        <div class="section-header">
          <div>
            <h3>API Endpoints</h3>
            <p>Проверка доступных API-маршрутов</p>
          </div>
        </div>

        <div class="api-list">
          ${apiRoutes.map((route, index) => `
            <div class="glass-card api-route">
              <div class="api-route-header">
                <span class="api-method">
                  ${this._escapeHtml((route.methods || []).join(' / '))}
                </span>

                <span class="api-path">
                  ${this._escapeHtml(route.path)}
                </span>

                <button
                  type="button"
                  class="glass-button api-test-btn"
                  data-idx="${index}"
                >Тест</button>
              </div>

              <div class="api-params hidden" data-params="${index}">
                <label for="api-body-${index}">Тело запроса (JSON)</label>

                <textarea
                  class="glass-input api-body"
                  id="api-body-${index}"
                  rows="4"
                  placeholder='{"key":"value"}'
                ></textarea>

                <button
                  type="button"
                  class="glass-button primary api-send"
                  data-idx="${index}"
                >Отправить запрос</button>

                <div class="api-result" data-result="${index}"></div>
              </div>
            </div>
          `).join('') || '<p class="empty-state">API-маршруты не найдены.</p>'}
        </div>
      </section>
    `;

    container.querySelectorAll('.api-test-btn').forEach(button => {
      button.addEventListener('click', () => {
        const params = container.querySelector(
          `[data-params="${button.dataset.idx}"]`
        );

        params?.classList.toggle('hidden');
      });
    });

    container.querySelectorAll('.api-send').forEach(button => {
      button.addEventListener('click', async () => {
        const index = Number(button.dataset.idx);
        const route = apiRoutes[index];

        if (!route) {
          showToast('Маршрут не найден', 'error');
          return;
        }

        const bodyInput = container.querySelector(`#api-body-${index}`);
        const resultContainer = container.querySelector(
          `[data-result="${index}"]`
        );

        const method = (route.methods?.[0] || 'GET').toLowerCase();
        let body;

        try {
          body = bodyInput.value.trim()
            ? JSON.parse(bodyInput.value)
            : undefined;
        } catch {
          showToast('Тело запроса должно быть корректным JSON', 'error');
          return;
        }

        let endpoint = route.path.replace(/^\/+/, '');
        endpoint = endpoint.replace(/^api\/v1\/?/, '');
        endpoint = `/${endpoint}`;

        button.disabled = true;
        button.textContent = 'Отправка…';

        try {
          const result = await api.request(endpoint, { method, body });

          resultContainer.replaceChildren();

          const pre = document.createElement('pre');
          pre.className = 'success';
          pre.textContent = JSON.stringify(result, null, 2);
          resultContainer.appendChild(pre);

          showToast('Запрос выполнен', 'success');
        } catch (error) {
          resultContainer.replaceChildren();

          const pre = document.createElement('pre');
          pre.className = 'error';
          pre.textContent = error.message || 'Ошибка запроса';
          resultContainer.appendChild(pre);

          showToast(error.message || 'Ошибка запроса', 'error');
        } finally {
          button.disabled = false;
          button.textContent = 'Отправить запрос';
        }
      });
    });
  }

  // --------------------------------------------------
  // CRUD actions
  // --------------------------------------------------

  _bindCrudButtons(container, entityType) {
    container.querySelectorAll('.create-btn').forEach(button => {
      button.addEventListener('click', () => {
        if (entityType === 'node') {
          this.nodeEditor.open();
        } else {
          this.entityEditor.open(entityType);
        }
      });
    });

    container.querySelectorAll('.edit-btn').forEach(button => {
      button.addEventListener('click', async () => {
        const id = button.dataset.id;

        if (entityType === 'node') {
          try {
            // const nodes = await api.getNodes();
            const node = this.nodes.find(item => String(item.id) === id);

            if (node) {
              this.nodeEditor.open(node);
            } else {
              showToast('Нода не найдена', 'error');
            }
          } catch (error) {
            showToast(error.message, 'error');
          }

          return;
        }

        this.entityEditor.open(entityType, id);
      });
    });

    container.querySelectorAll('.delete-btn').forEach(button => {
      button.addEventListener('click', async () => {
        const confirmed = await confirmAction(
          entityType === 'node'
            ? 'Удалить ноду?'
            : 'Удалить этот объект?'
        );

        if (!confirmed) {
          return;
        }

        const id = button.dataset.id;

        try {
          switch (entityType) {
            case 'orbit':
              await api.deleteOrbit(id);
              break;

            case 'node':
              await api.deleteNode(id);
              break;

            case 'category':
              await api.deleteCategory(id);
              break;

            case 'icon':
              await api.deleteIcon(id);
              break;

            case 'achievement':
              await api.deleteAchievement(id);
              break;

            case 'theme':
              await api.deleteTheme(id);
              break;

            case 'group':
              await api.deleteGroup(id);
              break;

            default:
              throw new Error('Неизвестный тип объекта');
          }

          showToast('Удалено', 'success');
          await this._renderTab();
        } catch (error) {
          showToast(error.message || 'Не удалось удалить объект', 'error');
        }
      });
    });
  }
}