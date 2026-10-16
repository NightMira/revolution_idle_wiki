// static/js/tree/guide/full_guide_modal.js
import { api } from '../../core/api.js';
import { userPermissions } from '../../core/user_permissions.js';
import { showToast } from '../../core/toast.js';

export class FullGuideModal {
  constructor({ onEditGuide, onProgressChanged  }) {
    this.overlay = null;
    this.currentNode = null;
    this.canEditGuide = userPermissions.canEditNode();
    this.onEditGuide = onEditGuide;
    this.onProgressChanged = onProgressChanged
    this._createOverlay();
  }

  _createOverlay() {
    this.overlay = document.createElement('div');
    this.overlay.className = 'full-guide-overlay';
    this.overlay.innerHTML = `
      <div class="glass-panel">
        <div class="glass-panel-header">
          <h2 id="fg-title"></h2>
          <button id="fg-close">✕</button>
        </div>
        <div class="glass-panel-body" id="fg-body"></div>
        <div class="glass-panel-footer">
          <button id="fg-complete" class="primary-btn">✅ Завершить</button>
          <button id="fg-favorite" class="secondary-btn">⭐ В избранное</button>
          ${this.canEditGuide ? `<button id="fg-edit" class="secondary-btn">✏️ Редактировать гайд</button>` : ''}
        </div>
      </div>
    `;
    document.body.appendChild(this.overlay);

    this.overlay.querySelector('#fg-close').onclick = () => this.close();
    this.overlay.addEventListener('click', e => {
      if (e.target === this.overlay) this.close();
    });
    this._get('#fg-edit')?.addEventListener('click', () => {
      if (!this.currentNode?.id) return;

      this.onEditGuide?.(this.currentNode.id);
      this.close();
    });
  }

  _get(selector) {
    return this.overlay?.querySelector(selector) ?? null;
  }

  async open(node) {
    console.log('full_guide_modal open start', node);
     if (!node || !node.slug) {
        console.warn('FullGuideModal.open: node or slug is missing', node);
        return;
    }
    this.currentNode = node;

    this._get('#fg-title').textContent = node.title || 'Без названия';
    const body = this._get('#fg-body');
    body.innerHTML = '<div class="loader"></div>';

    // Загружаем полный гайд
    try {
      const data = await api.getNode(node.id);
      body.innerHTML = data.full_guide || '<p style="color: #888;">Полный гайд отсутствует.</p>';
    } catch (err) {
      body.innerHTML = `<p class="error">Ошибка загрузки: ${err.message}</p>`;
    }

    // Проверяем статус завершения и избранного
    const [progressRes, favsRes] = await Promise.allSettled([
      api.isCompleteNode(node.id),
      api.getFavorites()
    ]);

    const isCompleted = progressRes.status === 'fulfilled' ? progressRes.value : false;
    const isFav = favsRes.status === 'fulfilled'
      ? favsRes.value.some(f => f.id === node.id)
      : false;

    // Кнопка завершения
    const completeBtn = this._get('#fg-complete')
    completeBtn.textContent = isCompleted ? '✓ Завершено' : '✅ Завершить';
    completeBtn.disabled = isCompleted;
    completeBtn.onclick = async () => {
      try {
        await api.completeNode(node.id);
        completeBtn.textContent = '✓ Завершено';
        completeBtn.disabled = true;
        showToast('Нода завершена', 'success');
        this.onProgressChanged?.();
      } catch (err) {
        showToast(err.message, 'error');
      }
    };

    // Кнопка избранного
    const favBtn = this._get('#fg-favorite')
    favBtn.textContent = isFav ? '⭐ В избранном' : '⭐ В избранное';
    favBtn.onclick = async () => {
      const newIsFav = favBtn.textContent.includes('В избранном');
      try {
        if (newIsFav) {
          await api.deleteFavorite(node.id);
          favBtn.textContent = '⭐ В избранное';
        } else {
          await api.addFavorite(node.id);
          favBtn.textContent = '⭐ В избранном';
        }
      } catch (err) {
        showToast(err.message, 'error');
      }
    };

    this.overlay.classList.add('open');
  }

  close() {
    this.overlay.classList.remove('open');
    this.currentNode = null;
  }
}