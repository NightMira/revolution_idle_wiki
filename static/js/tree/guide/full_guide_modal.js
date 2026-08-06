// static/js/tree/guide/full_guide_modal.js
import { api } from '../../core/api.js';

export class FullGuideModal {
  constructor({ onEditGuide }) {
    this.overlay = null;
    this.currentNode = null;
    this.onEditGuide = onEditGuide;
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
          <div>
            <button id="fg-complete" class="primary-btn">✅ Завершить</button>
            <button id="fg-favorite" class="secondary-btn">⭐ В избранное</button>
          </div>
          <button id="fg-edit" class="secondary-btn">✏️ Редактировать гайд</button>
        </div>
      </div>
    `;
    document.body.appendChild(this.overlay);

    this.overlay.querySelector('#fg-close').onclick = () => this.close();
    this.overlay.addEventListener('click', e => {
      if (e.target === this.overlay) this.close();
    });
    this.overlay.querySelector('#fg-edit').onclick = () => {
      this.onEditGuide?.(this.currentNode?.slug);
      this.close();
    };
  }

  async open(node) {
    console.log('full_guide_modal open start', node);
     if (!node || !node.slug) {
        console.warn('FullGuideModal.open: node or slug is missing', node);
        return;
    }
    this.currentNode = node;

    document.getElementById('fg-title').textContent = node.title;
    const body = document.getElementById('fg-body');
    body.innerHTML = '<div class="loader"></div>';

    // Загружаем полный гайд
    try {
      const data = await api.get(`/wiki/nodes/${node.slug}/`);
    console.log('full_guide_modal open data', data);
      body.innerHTML = data.full_guide || '<p style="color: #888;">Полный гайд отсутствует.</p>';
    } catch (err) {
      body.innerHTML = `<p class="error">Ошибка загрузки: ${err.message}</p>`;
    }

    // Проверяем статус завершения и избранного
    const [progressRes, favsRes] = await Promise.allSettled([
      api.get(`/wiki/progress/${node.slug}/complete/`),
      api.get('/wiki/favorites/')
    ]);

    const isCompleted = progressRes.status === 'fulfilled';
    const isFav = favsRes.status === 'fulfilled'
      ? favsRes.value.some(f => f.id === node.id)
      : false;

    // Кнопка завершения
    const completeBtn = document.getElementById('fg-complete');
    completeBtn.textContent = isCompleted ? '✓ Завершено' : '✅ Завершить';
    completeBtn.disabled = isCompleted;
    completeBtn.onclick = async () => {
      try {
        await api.post(`/wiki/progress/${node.slug}/complete/`);
        completeBtn.textContent = '✓ Завершено';
        completeBtn.disabled = true;
      } catch (err) {
        alert(err.message);
      }
    };

    // Кнопка избранного
    const favBtn = document.getElementById('fg-favorite');
    favBtn.textContent = isFav ? '⭐ В избранном' : '⭐ В избранное';
    favBtn.onclick = async () => {
      const newIsFav = favBtn.textContent.includes('В избранном');
      try {
        if (newIsFav) {
          await api.delete(`/wiki/favorites/${node.slug}/`);
          favBtn.textContent = '⭐ В избранное';
        } else {
          await api.post(`/wiki/favorites/${node.slug}/`);
          favBtn.textContent = '⭐ В избранном';
        }
      } catch (err) {
        alert(err.message);
      }
    };

    this.overlay.classList.add('open');
  }

  close() {
    this.overlay.classList.remove('open');
    this.currentNode = null;
  }
}