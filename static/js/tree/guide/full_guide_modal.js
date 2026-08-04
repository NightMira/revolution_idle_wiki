// static/js/tree/guide/full_guide_modal.js
import { api } from '../../core/api.js';

export class FullGuideModal {
  constructor({ onEditGuide }) {
    this.modal = this._createModal();
    this.currentNode = null;
    this.onEditGuide = onEditGuide;
  }

  _createModal() {
    const modal = document.createElement('div');
    modal.id = 'full-guide-modal';
    modal.innerHTML = `
      <div class="full-guide-window">
        <div class="full-guide-header">
          <h2 id="fg-title"></h2>
          <button class="close-btn">✕</button>
        </div>
        <div class="full-guide-body" id="fg-body"></div>
        <div class="full-guide-footer">
          <button id="fg-complete" class="primary-btn">✅ Завершить</button>
          <button id="fg-edit" class="secondary-btn">✏️ Редактировать гайд</button>
          <button id="fg-favorite" class="secondary-btn">⭐ В избранное</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('.close-btn').onclick = () => this.close();
    modal.addEventListener('click', e => { if (e.target === modal) this.close(); });
    return modal;
  }

  async open(node) {
    this.currentNode = node;
    document.getElementById('fg-title').textContent = node.title;
    const body = document.getElementById('fg-body');
    body.innerHTML = '<div class="loader"></div>';

    try {
      const data = await api.get(`/wiki/nodes/${node.slug}/`);
      body.innerHTML = data.full_guide || '<p>Полный гайд отсутствует.</p>';
    } catch (err) {
      body.innerHTML = `<p class="error">Ошибка загрузки: ${err.message}</p>`;
    }

    // Проверить статус завершения и состояние избранного параллельно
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
      try {
        if (isFav) {
          await api.delete(`/wiki/favorites/${node.slug}/`);
          favBtn.textContent = '⭐ В избранное';
        } else {
          await api.post(`/wiki/favorites/${node.slug}/`);
          favBtn.textContent = '⭐ В избранном';
        }
        // Обновить локальное состояние
        isFav = !isFav;
      } catch (err) {
        alert(err.message);
      }
    };

    // Кнопка редактирования
    document.getElementById('fg-edit').onclick = () => {
      this.onEditGuide?.(node.slug);
      this.close();
    };

    this.modal.classList.add('open');
  }

  close() {
    this.modal.classList.remove('open');
    this.currentNode = null;
  }
}