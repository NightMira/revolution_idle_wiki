// static/js/tree/entity_editor.js
import { api } from '../core/api.js';
import { showToast } from '../core/toast.js';
import { confirmAction } from '../core/confirm.js';

export class EntityEditor {
  constructor(onSaved) {
    this.onSaved = onSaved;
    this.overlay = null;
    this.currentEntity = null;
    this.currentId = null;
    this._createOverlay();
    this._bindPermissionActions();
  }

  _createOverlay() {
    this.overlay = document.createElement('div');
    this.overlay.className = 'entity-editor-overlay';
    this.overlay.innerHTML = `
      <div class="glass-panel entity-editor-window">
        <div class="glass-panel-header">
          <h2 id="entity-editor-title">Редактор</h2>
          <button class="close-btn">✕</button>
        </div>
        <div class="glass-panel-body" id="entity-editor-body"></div>
        <div class="glass-panel-footer">
          <button class="danger-btn" id="entity-delete" style="display:none">Удалить</button>
          <button class="primary-btn" id="entity-save">Сохранить</button>
        </div>
      </div>
    `;
    document.body.appendChild(this.overlay);
    this.overlay.querySelector('.close-btn').onclick = () => this.close();
    this.overlay.querySelector('#entity-save').onclick = () => this.save();
    this.overlay.querySelector('#entity-delete').onclick = () => this.delete();
    this.overlay.addEventListener('click', e => {
      if (e.target === this.overlay) this.close();
    });
  }

  async open(entityType, id = null) {
    this.currentEntity = entityType;
    this.currentId = id;
    document.getElementById('entity-editor-title').textContent = id ? 'Редактирование' : 'Создание';
    document.getElementById('entity-delete').style.display = id ? 'inline-block' : 'none';

    const body = document.getElementById('entity-editor-body');
    body.innerHTML = '<div class="loader"></div>';

    let data = {};
    if (id) {
      try {
        switch (entityType) {
          case 'orbit':
            data = await api.getOrbits();
            break;
          case 'category':
            data = await api.getCategories();
            break;
          case 'icon':
            data = await api.getIcons();
            break;
          case 'achievement':
            data = await api.getAchievements();
            break;
          case 'theme':
            data = await api.getThemes();
            break;
          case 'group':
            data = await api.getGroups();
            break;
        }
      } catch (err) {
        showToast('Не удалось загрузить данные', 'error');
        return;
      }
    }
    if(this.currentId) {
      const dataid = data.find(item => item.id == this.currentId);
      this._renderForm(entityType, dataid);
    }
    else this._renderForm(entityType, data);
    
    this.overlay.classList.add('open');
  }

  async _renderForm(entityType, data = {}) {
    const body = document.getElementById('entity-editor-body');
    let html = '';

    switch (entityType) {
      case 'orbit':
        html = `
          <label>Название <input id="name" type="text" value="${this._esc(data.name)}"></label>
          <label>Порядок <input id="order" type="number" value="${data.order || 0}"></label>
          <label>Описание <textarea id="description">${this._esc(data.description)}</textarea></label>
        `;
        break;
      case 'category':
        html = `
          <label>Название <input id="name" type="text" value="${this._esc(data.name)}"></label>
          <label>Описание <textarea id="description">${this._esc(data.description)}</textarea></label>
        `;
        break;
      case 'icon':
        html = `
          <label>Название <input id="name" type="text" value="${this._esc(data.name)}"></label>
          <label>SVG-файл <input id="svg_file" type="file" accept=".svg"></label>
          <label>Или полный SVG-код <textarea id="svg_code" rows="8">${this._esc(data.svg_code)}</textarea></label>
          <div class="icon-preview" id="icon-preview-box-icon"></div>
        `;
        setTimeout(() => {
          const codeInput = document.getElementById('svg_code');
          const fileInput = document.getElementById('svg_file');
          const preview = document.getElementById('icon-preview-box-icon');
          const paint = (raw) => {
            if (!preview) return;
            let c = (raw || '').trim();
            if (/^<svg\b/i.test(c)) {
              c = c.replace(/\s(width|height)="[^"]*"/gi, '')
                  .replace(/<svg\b/i, '<svg width="48" height="48"');
              preview.innerHTML = c;
            } else if (c) {
              preview.innerHTML = `<svg viewBox="0 0 124 124" width="48" height="48" fill="none">${c}</svg>`;
            } else {
              preview.innerHTML = '';
            }
          };
          paint(data.svg_code);
          codeInput?.addEventListener('input', () => paint(codeInput.value));
          fileInput?.addEventListener('change', () => {
            const file = fileInput.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (e) => {
              codeInput.value = e.target.result;
              paint(e.target.result);
            };
            reader.readAsText(file);
          });
        }, 0);
        break;
      case 'achievement':
        html = `
          <label>Название <input id="name" type="text" value="${this._esc(data.name)}"></label>
          <label>Описание <textarea id="description">${this._esc(data.description)}</textarea></label>
          <label>Тип
            <select id="type">
              <option value="game_normal" ${data.type === 'game_normal' ? 'selected' : ''}>Игровое обычное</option>
              <option value="game_secret" ${data.type === 'game_secret' ? 'selected' : ''}>Секретное</option>
              <option value="site" ${data.type === 'site' ? 'selected' : ''}>Сайтовое</option>
            </select>
          </label>
          <label>Очки <input id="points" type="number" value="${data.points || 0}"></label>
        `;
        break;
      case 'theme':
        html = `
          <label>Название <input id="name" type="text" value="${this._esc(data.name)}"></label>
          <label>Источник
            <select id="source">
              <option value="default" ${data.source === 'default' ? 'selected' : ''}>Стандартная</option>
              <option value="achievement" ${data.source === 'achievement' ? 'selected' : ''}>За достижение</option>
              <option value="shop" ${data.source === 'shop' ? 'selected' : ''}>Магазин</option>
              <option value="event" ${data.source === 'event' ? 'selected' : ''}>Ивент</option>
              <option value="unique" ${data.source === 'unique' ? 'selected' : ''}>Уникальная</option>
            </select>
          </label>
          <label>CSS-переменные (JSON) <textarea id="css_variables">${JSON.stringify(data.css_variables || {}, null, 2)}</textarea></label>
        `;
        break;
      
      case 'group': {
          const perms = data.permissions || [];
          let permOptions = '';

          // Проверяем, может ли пользователь редактировать права групп.
          let canManagePermissions = false;

          try {
              const myPermissions = await api.getMyPermissions();
              canManagePermissions = Boolean(
                  myPermissions.is_superuser || myPermissions.is_staffed
              );
          } catch (error) {
              console.error('Не удалось проверить права пользователя:', error);
          }

          // Загружаем список всех прав независимо от возможности редактирования.
          try {
              const allPerms = await api.getPermissions();

              permOptions = allPerms.map(p => `
                  <label class="permission-item">
                      <input
                          type="checkbox"
                          class="perm-checkbox"
                          value="${this._esc(p.key)}"
                          ${perms.includes(p.key) ? 'checked' : ''}
                          ${canManagePermissions ? '' : 'disabled'}
                      >
                      <span class="permission-info">
                          <span class="permission-name">${this._esc(p.name)}</span>
                          <span class="permission-description">
                              ${this._esc(p.description || '')}
                          </span>
                      </span>
                  </label>
              `).join('');

              if (!allPerms.length) {
                  permOptions = '<p class="permissions-empty">Список прав пуст</p>';
              }
          } catch (error) {
              console.error('Не удалось загрузить список прав:', error);
              permOptions = '<p class="permissions-empty">Не удалось загрузить права</p>';
          }

          html = `
              <label>
                  Название
                  <input id="name" type="text" value="${this._esc(data.name)}">
              </label>

              <label>
                  Основной цвет
                  <div class="color-input-group">
                      <input
                          type="text"
                          id="color"
                          value="${this._esc(data.color || '#ffffff')}"
                          maxlength="7"
                      >
                  </div>
              </label>

              <label>
                  Доп. цвета градиента (через запятую)
                  <input
                      id="gradient_colors"
                      type="text"
                      value="${this._esc(data.gradient_colors || '')}"
                  >
              </label>

              <label>
                  Длительность анимации (сек)
                  <input
                      id="animation_duration"
                      type="number"
                      step="0.1"
                      value="${data.animation_duration || 3}"
                  >
              </label>

              <label>
                  Иконка
                  <select id="icon">
                      <option value="">Без иконки</option>
                  </select>
              </label>

              <div class="icon-preview" id="icon-preview-box-group"></div>

              <div class="permissions-section">
                  <div class="permissions-header">
                      <h3 class="permissions-title">Права группы</h3>

                      ${
                          canManagePermissions
                              ? `
                                  <div class="permissions-actions">
                                      <button type="button" class="select-all-permissions">
                                          Выбрать всё
                                      </button>

                                      <button type="button" class="deselect-all-permissions">
                                          Снять всё
                                      </button>
                                  </div>
                              `
                              : ''
                      }
                  </div>

                  <div class="permissions-list">
                      ${permOptions}
                  </div>

                  ${
                      canManagePermissions
                          ? ''
                          : '<p class="permissions-readonly-note">У вас нет прав для изменения разрешений этой группы.</p>'
                  }
              </div>
          `;

          // Загружаем иконки после создания HTML.
          
            const icons = await api.getIcons();

            setTimeout(() => {
                const iconSelect = document.getElementById('icon');
                const preview = document.getElementById('icon-preview-box-group');

                if (!iconSelect || !preview) return;

                icons.forEach(icon => {
                    const option = document.createElement('option');
                    option.value = icon.id;
                    option.textContent = icon.name;

                    if (String(data.icon) === String(icon.id)) {
                        option.selected = true;
                    }

                    iconSelect.appendChild(option);
                });

                const updateIconPreview = () => {
                    const selectedId = iconSelect.value;
                    const selectedIcon = icons.find(
                        icon => String(icon.id) === String(selectedId)
                    );
                    

                    if (!selectedIcon) {
                        preview.innerHTML = '';
                        return;
                    }

                    let content = (selectedIcon.svg_code || '').trim();

                    if (/^<svg\b/i.test(content)) {
                        content = content
                            .replace(/\s(width|height)="[^"]*"/gi, '')
                            .replace(/<svg\b/i, '<svg width="48" height="48"');
                        preview.innerHTML = content;
                    } else if (content) {
                        preview.innerHTML = `
                            <svg viewBox="0 0 124 124"
                                width="48"
                                height="48"
                                fill="none">
                                ${content}
                            </svg>
                        `;
                        console.log("23");
                    } else {
                        preview.innerHTML = '';
                    }
                };

                updateIconPreview();
                iconSelect.addEventListener('change', updateIconPreview);
            }, 0);

          break;
        }

      default:
        html = '<p>Неизвестный тип сущности</p>';
    }

    body.innerHTML = html;
  }

  // Сбор данных формы в обычный объект
  _collectData() {
    const data = {};
    const fields = document.querySelectorAll('#entity-editor-body input, #entity-editor-body textarea, #entity-editor-body select');
    fields.forEach(f => {
      if (f.type === 'file') return;
      if (f.type === 'color') {
        data[f.id] = f.value;
      } else if (f.type === 'number') {
        data[f.id] = f.value === '' ? null : Number(f.value);
      } else {
        data[f.id] = f.value;
      }
    });
    return data;
  }

  _bindPermissionActions() {
    if (!this.overlay || this.overlay.dataset.permissionActionsBound === 'true') {
        return;
    }

    this.overlay.dataset.permissionActionsBound = 'true';

    this.overlay.addEventListener('click', (event) => {
        const button = event.target.closest(
            '.select-all-permissions, .deselect-all-permissions'
        );

        if (!button || !this.overlay.contains(button)) {
            return;
        }

        const section = button.closest('.permissions-section');

        if (!section) {
            return;
        }

        const checkboxes = section.querySelectorAll('.perm-checkbox');

        const shouldSelect = button.classList.contains('select-all-permissions');

        checkboxes.forEach((checkbox) => {
            if (checkbox.checked !== shouldSelect) {
                checkbox.checked = shouldSelect;

                // Сообщаем остальному коду об изменении состояния.
                checkbox.dispatchEvent(
                    new Event('change', { bubbles: true })
                );
            }
        });
    });
  }

  async save() {
    if (this.currentEntity === 'icon') {
      return this._saveIcon();
    }
    // Остальные сущности – JSON
    const data = this._collectData();
    if (this.currentEntity === 'group') {
      const checkedPerms = [...document.querySelectorAll('.perm-checkbox:checked')].map(cb => cb.value);
      data.permissions = checkedPerms;
    }
    try {
      switch (this.currentEntity) {
        case 'orbit':
          if (this.currentId) {
            await api.updateOrbit(this.currentId, data);
          } else {
            await api.createOrbit(data);
          }
          break;
        case 'category':
          if (this.currentId) {
            await api.updateCategory(this.currentId, data);
          } else {
            await api.createCategory(data);
          }
          break;
        case 'achievement':
          if (this.currentId) {
            await api.updateAchievement(this.currentId, data);
          } else {
            await api.createAchievement(data);
          }
          break;
        case 'theme':
          if (this.currentId) {
            await api.updateTheme(this.currentId, data);
          } else {
            await api.createTheme(data);
          }
          break;
        case 'group':
          if (this.currentId) {
            await api.updateGroup(this.currentId, data);
          } else {
            await api.createGroup(data);
          }
          break;
      }
      showToast('Сохранено', 'success');
      this.close();
      this.onSaved?.();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async _saveIcon() {
    const name = document.getElementById('name').value;
    const svgCode = document.getElementById('svg_code').value;
    const fileInput = document.getElementById('svg_file');
    const formData = new FormData();
    let res;
    formData.append('name', name || `Icon-${crypto.randomUUID().slice(0,6)}`);
    if (fileInput.files.length > 0) {
      formData.append('svg_file', fileInput.files[0]);
    } else if (svgCode.trim()) {
      formData.append('svg_code', svgCode.trim());
    } else {
      showToast('Укажите файл или код', 'error');
      return;
    }

    try {
      if (this.currentId) {
        res = await api.updateIcon(this.currentId, formData);
      } else {
        res = await api.createIcon(formData);
      }
      showToast('Иконка сохранена', 'success');
      this.close();
      this.onSaved?.();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async delete() {
    const ok = await confirmAction('Удалить навсегда?');
    if (!ok) return;
    const urls = {
      orbit: `/wiki/orbits/${this.currentId}/`,
      category: `/wiki/categories/${this.currentId}/`,
      icon: `/common/icons/${this.currentId}/`,
      achievement: `/wiki/achievements/${this.currentId}/`,
      theme: `/wiki/themes/${this.currentId}/`,
      group: `/core/groups/${this.currentId}/`,
    };
    try {
      switch (this.currentEntity) {
        case 'orbit':
          await api.deleteOrbit(this.currentId);
          break;
        case 'category':
          await api.deleteCategory(this.currentId);
          break;
        case 'icon':
          await api.deleteIcon(this.currentId);
          break;
        case 'achievement':
          await api.deleteAchievement(this.currentId);
          break;
        case 'theme':
          await api.deleteTheme(this.currentId);
          break;
        case 'group':
          await api.deleteGroup(this.currentId);
          break;
      }
      showToast('Удалено', 'success');
      this.close();
      this.onSaved?.();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  close() {
    this.overlay.classList.remove('open');
  }

  _esc(str) {
    if (!str) return '';
    return str.replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}