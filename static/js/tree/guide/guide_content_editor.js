// static/js/tree/guide/guide_content_editor.js
import { createEditor } from '../../core/editor.js';
import { guideEditorConfig } from '../../editors/guide.js';
import { api } from '../../core/api.js';
import { showToast } from '../../core/toast.js';

export class GuideContentEditor {
  constructor({ onSave } = {}) {
    this.overlay = null;
    this.editor = null;
    this.currentId = null;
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

  
  async open(id) {
    this.currentId = id;

    const saveButton = this.overlay.querySelector('#gce-save');
    if (saveButton) saveButton.disabled = true;

    this.overlay.classList.add('open');

    try {
      const node = await api.getNode(id);

      this.currentId = node.id ?? id;

      if (!this.editor) {
        this.editor = await createEditor(
          '#guide-content-textarea',
          guideEditorConfig
        );
      }

      this.editor.setContent(node.full_guide || '');
    } catch (err) {
      showToast(
        'Не удалось загрузить гайд: ' + err.message,
        'error'
      );
      this.close();
      return;
    } finally {
      if (saveButton) saveButton.disabled = false;
    }
  }

  async save() {
    if (!this.currentId || !this.editor) {
      showToast('Не удалось определить ноду для сохранения', 'error');
      return;
    }

    const saveButton = this.overlay.querySelector('#gce-save');
    if (saveButton) saveButton.disabled = true;

    try {
      const fullGuide = this.editor.getContent();

      await api.updateNode(this.currentId, {
        full_guide: fullGuide,
      });

      showToast('Гайд сохранён', 'success');
      this.callbacks.onSave?.();
      this.close();
    } catch (err) {
      showToast('Ошибка при сохранении: ' + err.message, 'error');
    } finally {
      if (saveButton) saveButton.disabled = false;
    }
  }

  close() {
    this.overlay?.classList.remove('open');

    if (this.editor) {
      this.editor.setContent('');
    }

    this.currentId = null;
  }
}