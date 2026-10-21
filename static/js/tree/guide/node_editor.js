// static/js/tree/guide/node_editor.js
import { api } from '../../core/api.js';
import { showToast, showLoadingToast } from '../../core/toast.js';
import { confirmAction } from '../../core/confirm.js';

export class NodeEditor {
  constructor({ onSave } = {}) {
    this.onSave = onSave;
    this.currentNode = null;
    this.overlay = null;
    this._createOverlay();
    this._fetchSelectData();
  }

  _createOverlay() {
    this.overlay = document.createElement('div');
    this.overlay.className = 'node-editor-overlay';
    this.overlay.innerHTML = `
      <div class="glass-panel">
        <div class="glass-panel-header">
          <h2 id="node-editor-title">Создание ноды</h2>
          <button id="close-node-editor">✕</button>
        </div>
        <div class="glass-panel-body">
          <label>Название <input id="node-title" type="text" required></label>
          <label>Категория
            <select id="node-category">
              <option value="">--</option>
            </select>
          </label>
          <label>Орбита
            <select id="node-orbit">
              <option value="">--</option>
            </select>
          </label>
          <label>Родительская нода
            <select id="node-parent">
              <option value="">Корневая</option>
            </select>
          </label>
          <label>Порядковый номер <input id="node-order" type="number" value="0"></label>
          <label>Иконка
            <select id="node-icon">
              <option value="">Без иконки</option>
            </select>
          </label>
          <div class="icon-preview" id="icon-preview-box-node"></div>
          <label>Краткое описание <textarea id="node-short_description" rows="3"></textarea></label>
          <label class="checkbox-label">
            <input type="checkbox" id="node-is_published" checked> Опубликовано
          </label>
          <label class="checkbox-label">
            <input type="checkbox" id="node-is_main"> Главная линия
          </label>
        </div>
        <div class="glass-panel-footer">
          <button id="node-delete" class="danger-btn" style="display:none">Удалить</button>
          <button id="node-save" class="primary-btn">Сохранить</button>
        </div>
      </div>
    `;
    document.body.appendChild(this.overlay);

    this.overlay.querySelector('#close-node-editor').onclick = () => this.close();
    this.overlay.querySelector('#node-save').onclick = () => this.save();
    this.overlay.querySelector('#node-delete').onclick = () => this.delete();
    this.overlay.addEventListener('click', e => {
      if (e.target === this.overlay) this.close();
    });
  }

  async _fetchSelectData() {
    try {
      const [orbits, categories, icons, nodes] = await Promise.all([
        api.getOrbits(),
        api.getCategories(),
        api.getIcons(),
        api.getNodes()
      ]);
      this._fillSelect('node-orbit', orbits);
      this._fillSelect('node-category', categories);
      this._fillSelect('node-icon', icons, 'svg_code');
      this._fillParentSelect(nodes);
    } catch (e) {
      console.warn('Не удалось загрузить данные для селектов', e);
    }
  }

  _fillSelect(elementId, items, valueField = 'id') {
    const select = document.getElementById(elementId);
    if (!select || !items) return;
    items.forEach(item => {
      const option = document.createElement('option');
      option.value = item.id;
      option.textContent = item.name || item.label || item.title || item.svg_code;
      select.appendChild(option);
    });
  }

  _fillParentSelect(nodes) {
    const select = document.getElementById('node-parent');
    if (!select || !nodes) return;
    nodes.forEach(node => {
      const option = document.createElement('option');
      option.value = node.id;
      option.textContent = node.title;
      select.appendChild(option);
    });
  }

/**
 * Открыть редактор ноды.
 * @param {object|null} node - существующая нода для редактирования.
 * @param {number|null} parentId - ID родителя (если создаём дочернюю).
 */
  async open(node = null, presets = null) {
    this.currentNode = node;
    const title = document.getElementById('node-editor-title');
    const deleteBtn = document.getElementById('node-delete');

    if (node) {
      title.textContent = 'Редактирование ноды';
      deleteBtn.style.display = 'inline-block';
      this._populateFields(node);
    } else {
      title.textContent = 'Создание ноды';
      deleteBtn.style.display = 'none';
      this._clearFields();

      if (presets) {
        if (presets.parent)   document.getElementById('node-parent').value = presets.parent;
        if (presets.category) document.getElementById('node-category').value = presets.category;
        if (presets.orbit)    document.getElementById('node-orbit').value = presets.orbit;
        if (presets.order)    document.getElementById('node-order').value = presets.order;
      }
    }
    this.overlay.classList.add('open');
  }

  _populateFields(node) {
    document.getElementById('node-title').value = node.title || '';
    // document.getElementById('node-slug').value = node.slug || '';
    document.getElementById('node-category').value = node.category?.id || '';
    document.getElementById('node-orbit').value = node.orbit?.id || '';
    document.getElementById('node-parent').value = node.parent || '';
    document.getElementById('node-order').value = node.order || 0;
    document.getElementById('node-icon').value = node.icon?.id || '';
    document.getElementById('node-short_description').value = node.short_description || '';
    document.getElementById('node-is_published').checked = node.is_published;
    document.getElementById('node-is_main').checked = node?.is_main || false;
    }

  _clearFields() {
    document.getElementById('node-title').value = '';
    // document.getElementById('node-slug').value = null;
    document.getElementById('node-category').selectedIndex = 0;
    document.getElementById('node-orbit').selectedIndex = 0;
    document.getElementById('node-parent').selectedIndex = 0;
    document.getElementById('node-order').value = 0;
    document.getElementById('node-icon').selectedIndex = 0;
    document.getElementById('node-short_description').value = '';
    document.getElementById('node-is_published').checked = false;
    document.getElementById('node-is_main').checked = false;
  }

  _collectData() {
    // const slug = document.getElementById('node-slug').value.trim();
    const data = {
      title: document.getElementById('node-title').value,
      category: document.getElementById('node-category').value || null,
      orbit: document.getElementById('node-orbit').value,
      parent: document.getElementById('node-parent').value || null,
      order: document.getElementById('node-order').value,
      icon: document.getElementById('node-icon').value || null,
      short_description: document.getElementById('node-short_description').value,
      is_published: document.getElementById('node-is_published').checked,
      is_main: document.getElementById('node-is_main').checked,
    };
    // if (slug) data.slug = slug;
    return data;
  }

  async save() {
    const data = this._collectData();
    const loadingToast = showLoadingToast(this.currentNode ? 'Сохранение...' : 'Создание...');
    try {
      let response;
      if (this.currentNode) {
        response = await api.updateNode(this.currentNode.id, data);
      } else {
        response = await api.createNode(data);
      }
      loadingToast.update({ type: 'success', message: 'Нода сохранена' });
      this.onSave?.(response);
      this.close();
    } catch (err) {
      loadingToast.update({ type: 'error', message: err.message || 'Ошибка сохранения' });
    }
  }

  async delete() {
    if (!this.currentNode) return;
    const ok = await confirmAction('Удалить ноду навсегда?')
    if (!ok) return;
    const loadingToast = showLoadingToast('Удаление...');
    try {
      await api.deleteNode(this.currentNode.id);
      loadingToast.update({ type: 'success', message: 'Нода удалена' });
      this.onSave?.();
      this.close();
    } catch (err) {
      loadingToast.update({ type: 'error', message: err.message || 'Ошибка удаления' });
    }
  }

  close() {
    this.overlay.classList.remove('open');
  }
}