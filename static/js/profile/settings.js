import { api } from '../core/api.js';
import { steamApi } from '../core/steamApi.js';
import { showToast } from '../core/ui.js';

class SettingsPage {
  constructor() {
    this.root = document.querySelector('[data-settings-page]');
    if (!this.root) return;

    this.form = this.root.querySelector('[data-settings-form]');
    this.message = this.root.querySelector('[data-settings-message]');
    this.avatarInput = this.root.querySelector('[data-avatar-input]');
    this.avatarPreview = this.root.querySelector('[data-avatar-preview]');
    this.avatarPlaceholder = this.root.querySelector('[data-avatar-placeholder]');

    this.bindEvents();
  }

  bindEvents() {
    this.form?.addEventListener('submit', (e) => this.submit(e));
    this.avatarInput?.addEventListener('change', (e) => {
      this.previewAvatar(e.target.files?.[0]);
    });
  }

  previewAvatar(file) {
    if (!file || !file.type.startsWith('image/')) {
      this.showMessage('Выберите изображение.', 'error');
      return;
    }

    const url = URL.createObjectURL(file);

    if (this.avatarPreview) {
      this.avatarPreview.src = url;
      this.avatarPreview.style.display = 'block';
    } else {
      const wrapper = this.root.querySelector('.settings-avatar__preview');
      if (!wrapper) return;
      const image = document.createElement('img');
      image.src = url;
      image.alt = '';
      image.dataset.avatarPreview = '';
      wrapper.innerHTML = '';
      wrapper.appendChild(image);
      this.avatarPreview = image;
    }

    if (this.avatarPlaceholder) {
      this.avatarPlaceholder.style.display = 'none';
    }
  }

  async submit(event) {
    event.preventDefault();
    if (!this.form) return;

    const button = this.form.querySelector('.settings-save');
    if (button) {
      button.disabled = true;
      button.textContent = 'Сохранение...';
    }
    this.clearMessage();

    try {
      await api.updateProfile(new FormData(this.form));
      this.showMessage('Изменения сохранены.', 'success');
      setTimeout(() => window.location.reload(), 700);
    } catch (error) {
      this.showMessage(error.message || 'Не удалось сохранить изменения.', 'error');
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = 'Сохранить изменения';
      }
    }
  }

  showMessage(text, type) {
    if (!this.message) return;
    this.message.textContent = text;
    this.message.className = `settings-message settings-message--${type}`;
  }

  clearMessage() {
    if (!this.message) return;
    this.message.textContent = '';
    this.message.className = 'settings-message';
  }
}

class SteamSettings {
  constructor() {
    this.root = document.querySelector('[data-settings-page]');
    if (!this.root) return;

    this.dot = this.root.querySelector('#steam-status-dot');
    this.status = this.root.querySelector('#steam-status-text');
    this.description = this.root.querySelector('#steam-status-description');
    this.button = this.root.querySelector('#steam-connect-button');

    this.button?.addEventListener('click', () => this.handleAction());
  }

  async init() {
    if (!this.root || !this.status) return;

    const renderLoading = () => {
      this.status.textContent = 'Проверка...';
      if (this.description) {
        this.description.textContent = 'Запрос состояния Steam.';
      }
    };

    const poll = async () => {
      try {
        const data = await steamApi.getConnection();
        this.render(data);
      } catch (error) {
        console.error(error);
        this.status.textContent = 'Ошибка';
        if (this.description) {
          this.description.textContent = 'Не удалось проверить Steam.';
        }
      }
    };

    renderLoading();
    await poll();

    // повтор при возврате на вкладку + периодический опрос
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') poll();
    });

    // каждые 60с, пока страница открыта
    this._timer = window.setInterval(poll, 60_000);
  }

  render(data) {
    if (!this.status || !this.button) return;

    if (data.connected) {
      this.dot?.classList.add('is-connected');
      this.status.textContent = `Подключён: ${data.username || 'Steam'}`;
      this.description.textContent = data.last_sync
        ? `Синхронизация: ${new Intl.DateTimeFormat('ru-RU', {
            dateStyle: 'medium',
            timeStyle: 'short',
          }).format(new Date(data.last_sync))}`
        : 'Данные ещё не синхронизировались.';
      this.button.textContent = 'Отвязать Steam';
      this.button.classList.add('is-danger');
    } else {
      this.dot?.classList.remove('is-connected');
      this.status.textContent = 'Steam не подключён';
      this.description.textContent = 'Аккаунт Steam не привязан.';
      this.button.textContent = 'Привязать Steam';
      this.button.classList.remove('is-danger');
    }
  }

  async handleAction() {
    try {
      const data = await steamApi.getConnection();
      if (!data.connected) {
        steamApi.link();
        return;
      }
      if (!window.confirm('Отвязать Steam от аккаунта?')) return;
      await steamApi.unlink();
      showToast('Steam отвязан.', 'success');
      await this.init();
    } catch (error) {
      showToast(error.message || 'Не удалось изменить привязку Steam.', 'error');
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (!document.querySelector('[data-settings-page]')) return;
  new SettingsPage();
  new SteamSettings().init();
});