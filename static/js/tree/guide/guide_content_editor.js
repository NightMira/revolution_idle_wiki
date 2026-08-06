// static/js/tree/guide/guide_content_editor.js
import { createEditor } from '../../core/editor.js';
import { guideEditorConfig } from '../../editors/guide.js';
import { api } from '../../core/api.js';

export class GuideContentEditor {
  constructor({ onSave } = {}) {
    this.overlay = null;
    this.editor = null;
    this.currentSlug = null;
    this.callbacks = { onSave };
    this._createOverlay();
  }

  _createOverlay() {
    this.overlay = document.createElement('div');
    this.overlay.className = 'guide-content-editor-overlay';
    this.overlay.innerHTML = `
      <div class="glass-panel" style="width: 820px;">
        <div class="glass-panel-header">
          <h2>Редактирование гайда</h2>
          <button id="gce-close">✕</button>
        </div>
        <div class="glass-panel-body">
          <textarea id="guide-content-textarea"></textarea>
        </div>
        <div class="glass-panel-footer">
          <button id="gce-save" class="primary-btn">Сохранить</button>
          <button id="gce-cancel" class="secondary-btn">Отмена</button>
        </div>
      </div>
    `;
    document.body.appendChild(this.overlay);

    this.overlay.querySelector('#gce-close').onclick = () => this.close();
    this.overlay.querySelector('#gce-cancel').onclick = () => this.close();
    this.overlay.querySelector('#gce-save').onclick = () => this.save();
    this.overlay.addEventListener('click', e => {
      if (e.target === this.overlay) this.close();
    });
  }

  async open(slug) {
    console.log('guide_content_editor open start', slug);
    this.currentSlug = slug;

    // Загружаем текущее содержимое
    let content = '';
    try {
      const node = await api.get(`/wiki/nodes/${slug}/`);
      console.log('guide_content_editor open node', node);
      content = node.full_guide || '';
    } catch (e) { /* игнорируем */ }

    if (!this.editor) {
      this.editor = await createEditor('#guide-content-textarea', guideEditorConfig);
    }
    this.editor.setContent(content);
    this.overlay.classList.add('open');
  }

  async save() {
    if (!this.currentSlug) return;
    const fullGuide = this.editor.getContent();
    try {
      await api.patch(`/wiki/nodes/${this.currentSlug}/update/`, { full_guide: fullGuide });
      this.callbacks.onSave?.();
      this.close();
    } catch (err) {
      alert('Ошибка при сохранении: ' + err.message);
    }
  }

  close() {
    this.overlay.classList.remove('open');
    if (this.editor) this.editor.setContent('');
  }
}