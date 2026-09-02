import { api } from '../core/api.js';
import { steamApi } from '../core/steamApi.js';
import { showToast } from '../core/ui.js';

class SettingsPage {
  constructor() {
    this.root =
      document.querySelector(
        '[data-settings-page]'
      );

    if (!this.root) {
      return;
    }

    this.form =
      this.root.querySelector(
        '[data-settings-form]'
      );

    this.message =
      this.root.querySelector(
        '[data-settings-message]'
      );

    this.avatarInput =
      this.root.querySelector(
        '[data-avatar-input]'
      );

    this.avatarPreview =
      this.root.querySelector(
        '[data-avatar-preview]'
      );

    this.avatarPlaceholder =
      this.root.querySelector(
        '[data-avatar-placeholder]'
      );

    this.bindEvents();
  }

  bindEvents() {
    if (this.form) {
      this.form.addEventListener(
        'submit',
        event => this.submit(event)
      );
    }

    if (this.avatarInput) {
      this.avatarInput.addEventListener(
        'change',
        event =>
          this.previewAvatar(
            event.target.files[0]
          )
      );
    }
  }

  previewAvatar(file) {
    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      this.showMessage(
        'Выберите изображение.',
        'error'
      );

      return;
    }

    const url =
      URL.createObjectURL(file);

    if (this.avatarPreview) {
      this.avatarPreview.src = url;
      this.avatarPreview.style.display =
        'block';
    } else {
      const image =
        document.createElement('img');

      image.src = url;
      image.alt = '';

      image.dataset.avatarPreview = '';

      const wrapper =
        this.root.querySelector(
          '.settings-avatar__preview'
        );

      if (wrapper) {
        wrapper.innerHTML = '';
        wrapper.appendChild(image);
        this.avatarPreview = image;
      }
    }

    if (this.avatarPlaceholder) {
      this.avatarPlaceholder.style.display =
        'none';
    }
  }

  async submit(event) {
    event.preventDefault();

    if (!this.form) {
      return;
    }

    const button =
      this.form.querySelector(
        '.settings-save'
      );

    if (button) {
      button.disabled = true;
      button.textContent =
        'Сохранение...';
    }

    this.clearMessage();

    try {
      const formData =
        new FormData(this.form);

      await api.updateProfile(
        formData
      );

      this.showMessage(
        'Изменения сохранены.',
        'success'
      );

      setTimeout(() => {
        window.location.reload();
      }, 700);

    } catch (error) {
      console.error(
        'Ошибка сохранения настроек:',
        error
      );

      this.showMessage(
        error.message ||
        'Не удалось сохранить изменения.',
        'error'
      );

    } finally {
      if (button) {
        button.disabled = false;
        button.textContent =
          'Сохранить изменения';
      }
    }
  }

  showMessage(text, type) {
    if (!this.message) {
      return;
    }

    this.message.textContent = text;

    this.message.className =
      `settings-message settings-message--${type}`;
  }

  clearMessage() {
    if (!this.message) {
      return;
    }

    this.message.textContent = '';
    this.message.className =
      'settings-message';
  }
}

export class SteamSettings {
  constructor() {
    this.root =
      document.querySelector(
        '[data-settings-page]'
      );

    if (!this.root) {
      return;
    }

    this.dot =
      root.querySelector(
        '#steam-status-dot'
      );

    this.status =
      root.querySelector(
        '#steam-status-text'
      );

    this.description =
      root.querySelector(
        '#steam-status-description'
      );

    this.button =
      root.querySelector(
        '#steam-connect-button'
      );

    this.button?.addEventListener(
      'click',
      () => this.handleAction()
    );
  }

  async init() {
    try {
      const data =
        await steamApi.getConnection();

      this.render(data);

    } catch (error) {
      console.error(error);

      this.status.textContent =
        'Ошибка';

      this.description.textContent =
        'Не удалось проверить Steam.';
    }
  }

  render(data) {
    if (data.connected) {
      this.dot.classList.add(
        'is-connected'
      );

      this.status.textContent =
        `Подключён: ${
          data.username || 'Steam'
        }`;

      this.description.textContent =
        data.last_sync
          ? `Синхронизация: ${
              new Intl.DateTimeFormat(
                'ru-RU',
                {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                }
              ).format(
                new Date(data.last_sync)
              )
            }`
          : 'Данные ещё не синхронизировались.';

      this.button.textContent =
        'Отвязать Steam';

      this.button.classList.add(
        'is-danger'
      );

    } else {
      this.dot.classList.remove(
        'is-connected'
      );

      this.status.textContent =
        'Steam не подключён';

      this.description.textContent =
        'Аккаунт Steam не привязан.';

      this.button.textContent =
        'Привязать Steam';

      this.button.classList.remove(
        'is-danger'
      );
    }
  }

  async handleAction() {
    try {
      const data =
        await steamApi.getConnection();

      if (!data.connected) {
        steamApi.link();
        return;
      }

      const confirmed =
        window.confirm(
          'Отвязать Steam от аккаунта?'
        );

      if (!confirmed) {
        return;
      }

      await steamApi.unlink();

      showToast(
        'Steam отвязан.',
        'success'
      );

      await this.init();

    } catch (error) {
      console.error(error);

      showToast(
        error.message ||
          'Не удалось изменить привязку Steam.',
        'error'
      );
    }
  }
}

document.addEventListener(
  'DOMContentLoaded',
  () => {
    new SettingsPage();
    new SteamSettings()
  }
);