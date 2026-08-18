import { api } from '../core/api.js';
import { showToast } from '../core/toast.js';
import { EntityEditor } from './entity_editor.js';
import { confirmAction } from '../core/confirm.js';
import { userPermissions } from '../core/user_permissions.js';

export class ControlPanel {
  constructor({ nodeEditor }) {
    this.nodeEditor = nodeEditor;
    this.activeTab = 'dashboard';
    this.permissionData = { permissions: [], is_superuser: false };
    this.overlay = null;
    this.bubble = null; 
    this.entityEditor = new EntityEditor(() => this._renderTab());
  }

  async init() {
    try {
      this.permissionData = await api.getMyPermissions();
    } catch (err) {
      console.error('Ошибка загрузки прав', err);
      return false;
    }
    const requiredPerms = [
      'wiki.manage_nodes',
      'wiki.publish_nodes',
      'wiki.manage_achievements',
      'wiki.manage_themes',
      'wiki.manage_categories',
      'wiki.manage_orbits',
      'core.manage_groups'
    ];

    const hasAnyPermission = this.permissionData.is_superuser ||
      requiredPerms.some(p => this.permissionData.permissions.includes(p));

    if (!hasAnyPermission) {
      return false;
    }

    this._createBubble();
    this._createOverlay();
    return true;
  }

   _hasPermission(perm) {
    if (this.permissionData.is_superuser) return true;
    return this.permissionData.permissions.includes(perm);
  }
  
  _createBubble() {
    const container = document.getElementById('control-bubble-container');
    if (!container) return;
    container.innerHTML = `
      <button class="guide-bubble control-bubble">
        <span class="bubble-icon">⚙</span>
        <span class="bubble-title">Управление</span>
      </button>
    `;
    this.bubble = container.querySelector('.control-bubble');
    this.bubble.onclick = () => this.open();
  }

  _createOverlay() {
    this.overlay = document.createElement('div');
    this.overlay.className = 'control-overlay';

    const tabs = [
      { id: 'dashboard', label: '📊 Статистика', show: true },
      { id: 'orbits', label: '🪐 Орбиты', show: this._hasPermission('wiki.manage_orbits') },
      { id: 'nodes', label: '🌳 Ноды', show: this._hasPermission('wiki.manage_nodes') },
      { id: 'categories', label: '🗂 Категории', show: this._hasPermission('wiki.manage_categories') },
      { id: 'icons', label: '🎨 Иконки', show: this._hasPermission('wiki.manage_icons') },
      { id: 'achievements', label: '🏆 Достижения', show: this._hasPermission('wiki.manage_achievements') },
      { id: 'themes', label: '🎭 Темы', show: this._hasPermission('wiki.manage_themes') },
      { id: 'groups', label: '👥 Группы', show: this._hasPermission('core.manage_groups') },
      { id: 'api', label: '🔌 API', show: this.permissionData.is_superuser },
    ];

   const navHtml = tabs
      .filter(tab => tab.show)
      .map(tab => `<button data-tab="${tab.id}" ${tab.id === 'dashboard' ? 'class="active"' : ''}>${tab.label}</button>`)
      .join('');

    this.overlay.innerHTML = `
      <div class="glass-panel control-panel-window">
        <div class="glass-panel-header">
          <h2>Wiki Control Center</h2>
          <button class="close-btn">✕</button>
        </div>
        <div class="control-panel-body">
          <nav class="control-nav">
            ${navHtml}
          </nav>
          <div class="control-content" id="control-content"></div>
        </div>
      </div>
    `;
    document.body.appendChild(this.overlay);

    this.overlay.querySelector('.close-btn').onclick = () => this.close();
    this.overlay.addEventListener('click', e => {
      if (e.target === this.overlay) this.close();
    });

    this.overlay.querySelectorAll('.control-nav button').forEach(btn => {
      btn.addEventListener('click', () => {
        this.overlay.querySelectorAll('.control-nav button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.activeTab = btn.dataset.tab;
        this._renderTab();
      });
    });

    // глобальная ссылка, чтобы EntityEditor мог обновить список
    window._controlPanel = this;
    this._renderTab();
  }

  open() { this.overlay?.classList.add('open'); }
  close() { this.overlay?.classList.remove('open'); }

  async _renderTab() {
    const container = document.getElementById('control-content');
    if (!container) return;
    container.innerHTML = '<div class="loader"></div>';

    try {
      switch (this.activeTab) {
        case 'dashboard': await this._renderDashboard(container); break;
        case 'orbits': await this._renderOrbits(container); break;
        case 'nodes': await this._renderNodes(container); break;
        case 'categories': await this._renderCategories(container); break;
        case 'icons': await this._renderIcons(container); break;
        case 'achievements': await this._renderAchievements(container); break;
        case 'themes': await this._renderThemes(container); break;
        case 'groups': await this._renderGroups(container); break;
        case 'api': await this._renderApi(container); break;
      }
    } catch (err) {
      container.innerHTML = `<p class="error">Ошибка: ${err.message}</p>`;
    }
  }

  async _renderDashboard(container) {
    const stats = await api.getWikiStatistics();
    container.innerHTML = `
      <div class="stats-grid">
        <div class="stat-card">
          <span class="stat-value">${stats.nodes}</span>
          <span class="stat-label">Нод (${stats.published_nodes} опубл.)</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">${stats.orbits}</span>
          <span class="stat-label">Орбит</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">${stats.categories}</span>
          <span class="stat-label">Категорий</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">${stats.icons}</span>
          <span class="stat-label">Иконок</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">${stats.achievements}</span>
          <span class="stat-label">Достижений</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">${stats.themes}</span>
          <span class="stat-label">Тем</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">${stats.users}</span>
          <span class="stat-label">Пользователей</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">${stats.avg_progress_percent}%</span>
          <span class="stat-label">Средний прогресс</span>
          <div class="mini-progress">
            <div class="mini-progress-fill" style="width:${stats.avg_progress_percent}%"></div>
          </div>
        </div>
        <div class="stat-card">
          <span class="stat-value">${stats.completed_all_users}</span>
          <span class="stat-label">Прошли всё дерево</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">${stats.new_users_week}</span>
          <span class="stat-label">Новых за неделю</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">${stats.active_users_week}</span>
          <span class="stat-label">Активных за неделю</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">${stats.total_posts}</span>
          <span class="stat-label">Постов (${stats.posts_week} за нед.)</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">${stats.total_favorites}</span>
          <span class="stat-label">Избранного</span>
        </div>
      </div>
      
      <div class="stats-section">
        <h3>Прогресс пользователей</h3>
        <div class="progress-bars">
          ${Object.entries(stats.progress_distribution).map(([range, count]) => `
            <div class="progress-row">
              <span>${range}</span>
              <div class="progress-bar">
                <div class="progress-fill" style="width:${stats.users ? (count/stats.users*100) : 0}%"></div>
              </div>
              <span>${count}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="stats-section">
        <h3>Топ избранных нод</h3>
        <div class="top-list">
          ${stats.most_favorited.map(n => `
            <div class="top-item">
              <span>${n.title}</span>
              <span class="badge">${n.fav_count} ⭐</span>
            </div>
          `).join('')}
        </div>
      </div>

      ${stats.last_updated_node ? `
        <div class="stats-footer">
          Последнее изменение: <strong>${stats.last_updated_node}</strong> 
          (${new Date(stats.last_updated_at).toLocaleString()})
        </div>
      ` : ''}
    `;
  }

  async _renderOrbits(container) {
    const orbits = await api.getOrbits();
    container.innerHTML = `
      <div class="section-header">
        <button class="glass-button primary create-btn" data-entity="orbit">+ Создать орбиту</button>
      </div>
      <div class="entity-list">
        ${orbits.map(o => `
          <div class="glass-card entity-card">
            <span>◎ ${o.name} (порядок: ${o.order})</span>
            <div class="card-actions">
              <button class="edit-btn" data-entity="orbit" data-id="${o.id}">✏️</button>
              <button class="delete-btn" data-entity="orbit" data-id="${o.id}">🗑️</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    this._bindCrudButtons(container, 'orbit');
  }

  async _renderNodes(container) {
    const nodes = await api.getNodes();
    container.innerHTML = `
      <div class="section-header">
        <input type="text" id="node-search" class="glass-input" placeholder="Поиск нод...">
      </div>
      <div class="entity-list">
        ${nodes.map(n => `
          <div class="glass-card entity-card">
            <span>${n.title} (${n.slug || 'без слага'})</span>
            <div class="card-actions">
              <button class="select-node-btn" data-id="${n.id}">🔍</button>
              <button class="edit-btn" data-entity="node" data-id="${n.id}">✏️</button>
              <button class="delete-btn" data-entity="node" data-id="${n.id}">🗑️</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    // Поиск
    document.getElementById('node-search')?.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase();
      container.querySelectorAll('.entity-card').forEach(card => {
        const title = card.querySelector('span').textContent.toLowerCase();
        card.style.display = title.includes(query) ? '' : 'none';
      });
    });
    // Кнопка "выбрать на карте"
    container.querySelectorAll('.select-node-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const nodeId = parseInt(btn.dataset.id);
        const node = nodes.find(n => n.id === nodeId);
        if (node && node.slug) {
          window.location.href = `/?node=${node.slug}`;
        } else {
          showToast('Не удалось найти slug ноды', 'error');
        }
      });
    });
    this._bindCrudButtons(container, 'node');
  }

  async _renderCategories(container) {
    const categories = await api.getCategories();
    container.innerHTML = `
      <div class="section-header">
        <button class="glass-button primary create-btn" data-entity="category">+ Создать категорию</button>
      </div>
      <div class="entity-list">
        ${categories.map(c => `
          <div class="glass-card entity-card">
            <span>${c.name} (${c.slug})</span>
            <div class="card-actions">
              <button class="edit-btn" data-entity="category" data-id="${c.id}">✏️</button>
              <button class="delete-btn" data-entity="category" data-id="${c.id}">🗑️</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    this._bindCrudButtons(container, 'category');
  }

  async _renderIcons(container) {
    const icons = await api.getIcons();
    container.innerHTML = `
      <div class="section-header">
        <button class="glass-button primary create-btn" data-entity="icon">+ Загрузить иконку</button>
      </div>
      <div class="icon-gallery">
        ${icons.map(icon => `
          <div class="glass-card icon-card">
            <div class="icon-preview">${this._renderIconSvg(icon.svg_code, icon.id, 48)}</div>
            <span class="icon-name">${icon.name}</span>
            <div class="card-actions">
              <button class="edit-btn" data-entity="icon" data-id="${icon.id}">✏️</button>
              <button class="delete-btn" data-entity="icon" data-id="${icon.id}">🗑️</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    this._bindCrudButtons(container, 'icon');
  }

  _renderIconSvg(svgCode, iconId = '', size = 48) {
    if (!svgCode) return '';
    const prefix = `cp${iconId || Math.random().toString(36).slice(2, 9)}_`;
    let code = svgCode.trim()
      .replace(/\bid="([^"]+)"/g, (_, id) => `id="${prefix}${id}"`)
      .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${prefix}${id})`)
      .replace(/(href|xlink:href)="#([^"]+)"/g, (_, attr, id) => `${attr}="#${prefix}${id}"`);

    if (/^<svg\b/i.test(code)) {
      return code
        .replace(/\s(width|height)="[^"]*"/gi, '')
        .replace(/<svg\b/i, `<svg width="${size}" height="${size}"`);
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 124 124" width="${size}" height="${size}" fill="none">${code}</svg>`;
  }

  async _renderAchievements(container) {
    const achievements = await api.getAchievements();
    container.innerHTML = `
      <div class="section-header">
        <button class="glass-button primary create-btn" data-entity="achievement">+ Создать достижение</button>
      </div>
      <div class="entity-list">
        ${achievements.map(a => `
          <div class="glass-card entity-card">
            <span>${a.name} [${a.type}]</span>
            <div class="card-actions">
              <button class="edit-btn" data-entity="achievement" data-id="${a.id}">✏️</button>
              <button class="delete-btn" data-entity="achievement" data-id="${a.id}">🗑️</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    this._bindCrudButtons(container, 'achievement');
  }

  async _renderThemes(container) {
    const themes = await api.getThemes();
    container.innerHTML = `
      <div class="section-header">
        <button class="glass-button primary create-btn" data-entity="theme">+ Создать тему</button>
      </div>
      <div class="entity-list">
        ${themes.map(t => `
          <div class="glass-card entity-card">
            <span>${t.name} (${t.source})</span>
            <div class="card-actions">
              <button class="edit-btn" data-entity="theme" data-id="${t.id}">✏️</button>
              <button class="delete-btn" data-entity="theme" data-id="${t.id}">🗑️</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    this._bindCrudButtons(container, 'theme');
  }

  async _renderApi(container) {
    const routes = await api.getDebugRoutes();
    // Фильтруем, показываем только наши API
    const apiRoutes = routes.filter(r => r.path.includes('api/'));
    container.innerHTML = `
      <div class="api-section">
        <h3>API Endpoints</h3>
        <div class="api-list">
          ${apiRoutes.map((route, idx) => `
            <div class="api-route">
              <div class="api-route-header">
                <span class="api-method ${route.methods[0]?.toLowerCase()}">${route.methods.join(' / ')}</span>
                <span class="api-path">${route.path}</span>
                <button class="api-test-btn" data-idx="${idx}">Тест</button>
              </div>
              <div class="api-params hidden" id="api-params-${idx}">
                <label>Тело запроса (JSON)</label>
                <textarea class="api-body" id="api-body-${idx}" rows="4"></textarea>
                <button class="api-send" data-idx="${idx}">Отправить</button>
                <div class="api-result" id="api-result-${idx}"></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    // Обработчики
    container.querySelectorAll('.api-test-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = btn.dataset.idx;
        const paramsDiv = document.getElementById(`api-params-${idx}`);
        paramsDiv.classList.toggle('hidden');
      });
    });

    container.querySelectorAll('.api-send').forEach(btn => {
      btn.addEventListener('click', async () => {
        const idx = btn.dataset.idx;
        const route = apiRoutes[idx];
        const method = route.methods[0]?.toLowerCase() || 'get';
        const bodyInput = document.getElementById(`api-body-${idx}`);
        let body = null;
        try {
          body = bodyInput.value ? JSON.parse(bodyInput.value) : undefined;
        } catch { body = bodyInput.value; }

        // Правильно выделяем эндпоинт: удаляем ведущий /api/v1/ из route.path
        console.log('route:', route);
        let endpoint = route.path;
        const prefix = 'api/v1/';
        console.log('endpoint before:', endpoint);
        if (endpoint.startsWith(prefix)) {
          endpoint = '/' + endpoint.slice(prefix.length);  // '/common/icons/...'
        }
        // Гарантируем, что endpoint начинается с '/'
        if (!endpoint.startsWith('/')) {
          endpoint = '/' + endpoint;
        }
        console.log('endpoint after:', endpoint);

        try {
          const result = await api.request(endpoint, { method, body });
          document.getElementById(`api-result-${idx}`).innerHTML = 
            `<pre class="success">${JSON.stringify(result, null, 2)}</pre>`;
          showToast('Запрос выполнен', 'success');
        } catch (err) {
          document.getElementById(`api-result-${idx}`).innerHTML = 
            `<pre class="error">${err.message}</pre>`;
          showToast(err.message, 'error');
        }
      });
    });
  }

  async _renderGroups(container) {
    const groups = await api.getGroups();
    container.innerHTML = `
      <div class="section-header">
        <button class="glass-button primary create-btn" data-entity="group">+ Создать группу</button>
      </div>
      <div class="entity-list">
        ${groups.map(g => `
          <div class="glass-card entity-card">
            <span>${g.name} (${g.color})</span>
            <div class="card-actions">
              <button class="edit-btn" data-entity="group" data-id="${g.id}">✏️</button>
              <button class="delete-btn" data-entity="group" data-id="${g.id}">🗑️</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    this._bindCrudButtons(container, 'group');
  }

  _bindCrudButtons(container, entityType) {
    if (entityType === 'node') {
      // create
      container.querySelectorAll('.create-btn').forEach(btn => {
        btn.addEventListener('click', () => this.nodeEditor.open());
      });
      // edit
      container.querySelectorAll('.edit-btn').forEach(async (btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.dataset.id;
          const nodes = await api.getNodes();
          const node = nodes.find(n => n.id == id);
          if (node) {
            this.nodeEditor.open(node);
          } else {
            showToast('Нода не найдена', 'error');
          }
        });
      });
      // delete
      container.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const ok = await confirmAction('Удалить ноду?');
          if (!ok) return;
          const id = btn.dataset.id;
          await api.deleteNode(id);
          showToast('Удалено', 'success');
          this._renderTab();
        });
      });
      return;
    }
    container.querySelectorAll('.create-btn').forEach(btn => {
      btn.addEventListener('click', () => this.entityEditor.open(entityType));
    });
    container.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        this.entityEditor.open(entityType, id);
      });
    });
    container.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
          const ok = await confirmAction('Удалить?');
          if (!ok) return;
        const id = btn.dataset.id;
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
          }
          showToast('Удалено', 'success');
          this._renderTab(); // обновить список
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }
}