// static/js/tree/guide/guide_content_editor.js
import { createEditor } from '../../core/editor.js';
import { guideEditorConfig } from '../../editors/guide.js';
import { api } from '../../core/api.js';

export class GuideContentEditor {
  constructor({ onSave } = {}) {
    this.callbacks = { onSave };
    this.editor = null;
    this.currentSlug = null;
    this.modal = this._createModal();
  }

  _createModal() {
    const modal = document.createElement('div');
    modal.id = 'guide-content-editor-modal';
    modal.innerHTML = `
      <div class="guide-content-editor-window">
        <div class="guide-content-editor-header">
          <h2>Редактирование гайда</h2>
          <button id="close-guide-editor">✕</button>
        </div>
        <div class="guide-content-editor-body">
          <textarea id="guide-content-textarea"></textarea>
        </div>
        <div class="guide-content-editor-footer">
          <button class="primary-btn" id="save-guide-content">Сохранить</button>
          <button class="secondary-btn" id="cancel-guide-content">Отмена</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('#close-guide-editor').onclick = () => this.close();
    modal.querySelector('#cancel-guide-content').onclick = () => this.close();
    modal.querySelector('#save-guide-content').onclick = () => this.save();
    modal.addEventListener('click', e => { if (e.target === modal) this.close(); });
    return modal;
  }

  async open(slug) {
    this.currentSlug = slug;
    // Загружаем текущий full_guide
    let content = '';
    try {
      const node = await api.get(`/wiki/nodes/${slug}/`);
      content = node.full_guide || '';
    } catch (e) {
      // игнорируем
    }
    if (!this.editor) {
      this.editor = await createEditor('#guide-content-textarea', guideEditorConfig);
    }
    this.editor.setContent(content);
    this.modal.classList.add('open');
  }

  async save() {
    if (!this.currentSlug) return;
    const fullGuide = this.editor.getContent();
    try {
      await api.patch(`/wiki/nodes/${this.currentSlug}/`, { full_guide: fullGuide });
      this.callbacks.onSave?.();
      this.close();
    } catch (err) {
      alert('Ошибка при сохранении: ' + err.message);
    }
  }

  close() {
    this.modal.classList.remove('open');
    if (this.editor) this.editor.setContent('');
  }
}