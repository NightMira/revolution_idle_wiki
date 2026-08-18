// static/js/core/confirm.js

class ConfirmModal {
  constructor() {
    this.overlay = null;
    this.resolve = null;
    this._createOverlay();
  }

  _createOverlay() {
    this.overlay = document.createElement('div');
    this.overlay.className = 'confirm-overlay';
    this.overlay.innerHTML = `
      <div class="glass-panel confirm-dialog">
        <div class="confirm-icon">⚠️</div>
        <h3 class="confirm-title">Подтверждение</h3>
        <p class="confirm-message" id="confirm-message"></p>
        <div class="confirm-actions">
          <button class="confirm-cancel secondary-btn">Отмена</button>
          <button class="confirm-ok danger-btn">Подтвердить</button>
        </div>
      </div>
    `;
    document.body.appendChild(this.overlay);

    this.overlay.querySelector('.confirm-cancel').onclick = () => this._handle(false);
    this.overlay.querySelector('.confirm-ok').onclick = () => this._handle(true);
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this._handle(false);
    });
  }

  show(message) {
    this.overlay.querySelector('#confirm-message').textContent = message;
    this.overlay.classList.add('open');
    return new Promise((resolve) => {
      this.resolve = resolve;
    });
  }

  _handle(result) {
    this.overlay.classList.remove('open');
    if (this.resolve) {
      this.resolve(result);
      this.resolve = null;
    }
  }
}

const confirmModal = new ConfirmModal();

/**
 * Асинхронная замена window.confirm.
 * @param {string} message - текст вопроса
 * @returns {Promise<boolean>} true если подтверждено
 */
export function confirmAction(message) {
  return confirmModal.show(message);
}