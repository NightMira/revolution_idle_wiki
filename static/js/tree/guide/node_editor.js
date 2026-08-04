// static/js/tree/guide/node_editor.js
import { api } from '../../core/api.js';

export class NodeEditor {
  constructor({ onSave } = {}) {
    this.callbacks = { onSave };
    this.currentNode = null;
    this.modal = this._createModal();
  }

  _createModal() {
    const modal = document.createElement('div');
    modal.id = 'node-editor-modal';
    modal.innerHTML = `
      <div class="node-editor-window">
        <div class="node-editor-header">
          <h2 id="node-editor-title">Создание ноды</h2>
          <button id="close-node-editor">✕</button>
        </div>
        <div class="node-editor-body">
          <label>Название <input id="node-title-input" type="text"></label>
          <label>Slug <input id="node-slug-input" type="text"></label>
          <label>Орбита <select id="node-orbit"></select></label>
          <label>Родитель <select id="node-parent"></select></label>
          <label>Категория <select id="node-category"></select></label>
          <label>Иконка <select id="node-icon"></select></label>
          <label>Краткое описание <textarea id="node-short-description"></textarea></label>
        </div>
        <div class="node-editor-footer">
          <button class="primary-btn" id="save-node">Сохранить</button>
          <button class="secondary-btn" id="cancel-node">Отмена</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('#close-node-editor').onclick = () => this.close();
    modal.querySelector('#cancel-node').onclick = () => this.close();
    modal.querySelector('#save-node').onclick = () => this.save();
    modal.addEventListener('click', e => { if (e.target === modal) this.close(); });
    return modal;
  }

  async open(node = null) {
    this.currentNode = node;
    document.getElementById('node-editor-title').textContent =
      node ? 'Редактирование ноды' : 'Создание ноды';
    document.getElementById('node-title-input').value = node?.title || '';
    document.getElementById('node-slug-input').value = node?.slug || '';
    document.getElementById('node-short-description').value = node?.short_description || '';
    // TODO: заполнить селекты орбит, категорий, иконок
    this.modal.classList.add('open');
  }

  async save() {
    const data = {
      title: document.getElementById('node-title-input').value,
      slug: document.getElementById('node-slug-input').value,
      short_description: document.getElementById('node-short-description').value,
    };

    try {
      if (this.currentNode) {
        await api.patch(`/wiki/nodes/${this.currentNode.slug}/`, data);
      } else {
        await api.post('/wiki/nodes/', data);
      }
      this.callbacks.onSave?.();
      this.close();
    } catch (err) {
      alert('Ошибка при сохранении: ' + err.message);
    }
  }

  close() {
    this.modal.classList.remove('open');
  }
}