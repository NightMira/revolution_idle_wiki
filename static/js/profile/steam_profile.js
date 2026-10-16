import { steamApi } from '../core/steamApi.js';
import { showToast } from '../core/ui.js';

const PREVIEW_LIMIT = 6;

export class SteamProfile {
  constructor(root) {
    this.root = root;
    this.avatar = root.querySelector('#steam-avatar');
    this.name = root.querySelector('#steam-name');
    this.profileLink = root.querySelector('#steam-profile-link');
    this.list = root.querySelector('#steam-achievement-list');
    this.count = root.querySelector('#steam-achievement-count');
    this.refreshButton = root.querySelector('#steam-refresh');
    this.showAllButton = root.querySelector('#steam-show-all');

    this.achievements = [];
    this.modal = null;

    this.refreshButton?.addEventListener('click', () => this.refresh());
    this.showAllButton?.addEventListener('click', () => this.openModal());
  }

  async init() {
    try {
      const connection = await steamApi.getConnection();

      if (!connection.connected) {
        this.renderDisconnected();
        return;
      }

      this.renderProfile(connection);
      await this.loadAchievements();
    } catch (error) {
      console.error(error);
      this.renderError('Не удалось загрузить данные Steam.');
    }
  }

  renderDisconnected() {
    this.root.innerHTML = `
      <div class="steam-empty-state">
        <div class="steam-empty-icon">◉</div>
        <h3>Steam не подключён</h3>
        <p>Привяжите Steam в настройках, чтобы видеть достижения.</p>
      </div>
    `;
  }

  renderProfile(profile) {
    if (this.avatar) {
      this.avatar.src = profile.avatar || '';
      this.avatar.alt = profile.username || 'Steam';
    }
    if (this.name) {
      this.name.textContent = profile.username || 'Steam';
    }
    if (this.profileLink && profile.profile_url) {
      this.profileLink.href = profile.profile_url;
    }
  }

  async loadAchievements() {
    const data = await steamApi.getAchievements();
    this.achievements = this.sortAchievements(data.achievements || []);
    this.renderAchievementsPreview();
  }

  sortAchievements(list) {
    return [...list].sort((a, b) => {
      if (a.achieved !== b.achieved) return a.achieved ? -1 : 1;
      const ta = a.unlock_time ? new Date(a.unlock_time).getTime() : 0;
      const tb = b.unlock_time ? new Date(b.unlock_time).getTime() : 0;
      return tb - ta;
    });
  }

  renderAchievementsPreview() {
    const unlocked = this.achievements.filter((a) => a.achieved);
    const total = this.achievements.length;

    if (this.count) {
      this.count.textContent = `${unlocked.length} / ${total}`;
    }

    if (this.showAllButton) {
      this.showAllButton.hidden = total === 0;
      this.showAllButton.textContent = `Показать все (${total})`;
    }

    if (!this.list) return;

    if (!total) {
      this.list.innerHTML = `
        <div class="steam-empty-achievements">Достижения недоступны.</div>
      `;
      return;
    }

    const preview = this.achievements.slice(0, PREVIEW_LIMIT);
    this.list.innerHTML = preview.map((a) => this.renderAchievement(a)).join('');
  }

  renderAchievement(achievement) {
    const achieved = achievement.achieved;
    const icon = achieved ? achievement.icon : achievement.icon_gray;

    return `
      <article class="steam-achievement ${achieved ? 'is-achieved' : 'is-locked'}">
        <img
          class="steam-achievement-icon"
          src="${this.escapeAttr(icon || '')}"
          alt=""
          loading="lazy"
        >
        <div class="steam-achievement-content">
          <div class="steam-achievement-title">
            ${this.escapeHtml(achievement.name)}
          </div>
          <div class="steam-achievement-description">
            ${this.escapeHtml(achievement.description || '')}
          </div>
          ${
            achieved && achievement.unlock_time
              ? `<time class="steam-achievement-date">${this.formatDate(achievement.unlock_time)}</time>`
              : `<span class="steam-achievement-locked">Не получено</span>`
          }
        </div>
        <div class="steam-achievement-status">${achieved ? '✓' : '○'}</div>
      </article>
    `;
  }

  ensureModal() {
    if (this.modal) return this.modal;

    this.modal = document.createElement('div');
    this.modal.id = 'steam-achievements-modal';
    this.modal.className = 'steam-modal hidden';
    this.modal.innerHTML = `
      <div class="steam-modal__backdrop" data-close></div>
      <div class="steam-modal__dialog" role="dialog" aria-modal="true">
        <header class="steam-modal__header">
          <div>
            <h2>Steam достижения</h2>
            <p class="steam-modal__subtitle" data-modal-count></p>
          </div>
          <button type="button" class="steam-modal__close" data-close aria-label="Закрыть">✕</button>
        </header>

        <div class="steam-modal__filters">
          <button type="button" class="steam-filter is-active" data-filter="all">Все</button>
          <button type="button" class="steam-filter" data-filter="unlocked">Полученные</button>
          <button type="button" class="steam-filter" data-filter="locked">Не полученные</button>
        </div>

        <div class="steam-modal__body" data-modal-list></div>
      </div>
    `;

    document.body.appendChild(this.modal);

    this.modal.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) this.closeModal();

      const filterBtn = e.target.closest('[data-filter]');
      if (filterBtn) {
        this.modal.querySelectorAll('[data-filter]').forEach((btn) => {
          btn.classList.toggle('is-active', btn === filterBtn);
        });
        this.renderModalList(filterBtn.dataset.filter);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !this.modal.classList.contains('hidden')) {
        this.closeModal();
      }
    });

    return this.modal;
  }

  openModal() {
    const modal = this.ensureModal();
    const unlocked = this.achievements.filter((a) => a.achieved).length;

    modal.querySelector('[data-modal-count]').textContent =
      `${unlocked} / ${this.achievements.length} получено`;

    modal.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.filter === 'all');
    });

    this.renderModalList('all');
    modal.classList.remove('hidden');
    document.body.classList.add('steam-modal-open');
  }

  closeModal() {
    this.modal?.classList.add('hidden');
    document.body.classList.remove('steam-modal-open');
  }

  renderModalList(filter = 'all') {
    const list = this.modal.querySelector('[data-modal-list]');
    if (!list) return;

    let items = this.achievements;
    if (filter === 'unlocked') items = items.filter((a) => a.achieved);
    if (filter === 'locked') items = items.filter((a) => !a.achieved);

    if (!items.length) {
      list.innerHTML = `<div class="steam-empty-achievements">Нет достижений.</div>`;
      return;
    }

    list.innerHTML = items.map((a) => this.renderAchievement(a)).join('');
  }

  async refresh() {
    if (!this.refreshButton) return;

    const original = this.refreshButton.innerHTML;
    this.refreshButton.disabled = true;
    this.refreshButton.innerHTML = '↻ Обновление...';

    try {
      const data = await steamApi.refreshAchievements();
      this.renderProfile({
        avatar: data.profile?.avatar,
        username: data.profile?.username,
        profile_url: data.profile?.profile_url,
      });
      this.achievements = this.sortAchievements(data.achievements || []);
      this.renderAchievementsPreview();
      showToast('Steam достижения обновлены.', 'success');
    } catch (error) {
      showToast(error.message || 'Не удалось обновить Steam.', 'error');
    } finally {
      this.refreshButton.disabled = false;
      this.refreshButton.innerHTML = original;
    }
  }

  renderError(message) {
    if (this.list) {
      this.list.innerHTML = `<div class="steam-error">${this.escapeHtml(message)}</div>`;
    }
  }

  formatDate(value) {
    return new Intl.DateTimeFormat('ru-RU', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value));
  }

  escapeHtml(value) {
    const div = document.createElement('div');
    div.textContent = String(value ?? '');
    return div.innerHTML;
  }

  escapeAttr(value) {
    return this.escapeHtml(value).replaceAll('"', '&quot;');
  }
}