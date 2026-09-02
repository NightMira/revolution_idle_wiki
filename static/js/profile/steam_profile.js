import { steamApi } from '../core/steamApi.js';
import { showToast } from '../core/ui.js';

export class SteamProfile {
  constructor(root) {
    this.root = root;

    this.avatar = root.querySelector('#steam-avatar');
    this.name = root.querySelector('#steam-name');
    this.profileLink = root.querySelector('#steam-profile-link');

    this.list = root.querySelector(
      '#steam-achievement-list'
    );

    this.count = root.querySelector(
      '#steam-achievement-count'
    );

    this.refreshButton = root.querySelector(
      '#steam-refresh'
    );

    this.refreshButton?.addEventListener(
      'click',
      () => this.refresh()
    );
  }

  async init() {
    try {
      const connection =
        await steamApi.getConnection();

      if (!connection.connected) {
        this.renderDisconnected();
        return;
      }

      this.renderProfile(connection);

      await this.loadAchievements();

    } catch (error) {
      console.error(
        'Steam profile error:',
        error
      );

      this.renderError(
        'Не удалось загрузить данные Steam.'
      );
    }
  }

  renderDisconnected() {
    this.root.innerHTML = `
      <div class="steam-empty-state">
        <div class="steam-empty-icon">◉</div>

        <h3>Steam не подключён</h3>

        <p>
          Подключите Steam в настройках профиля,
          чтобы отображать достижения.
        </p>
      </div>
    `;
  }

  renderProfile(profile) {
    this.avatar.src =
      profile.avatar || '';

    this.avatar.alt =
      profile.username || 'Steam';

    this.name.textContent =
      profile.username || 'Steam';

    if (profile.profile_url) {
      this.profileLink.href =
        profile.profile_url;
    }
  }

  async loadAchievements() {
    const data =
      await steamApi.getAchievements();

    this.renderAchievements(
      data.achievements || []
    );
  }

  renderAchievements(achievements) {
    const completed =
      achievements.filter(
        achievement => achievement.achieved
      ).length;

    this.count.textContent =
      `${completed} / ${achievements.length}`;

    if (!achievements.length) {
      this.list.innerHTML = `
        <div class="steam-empty-achievements">
          Достижения недоступны.
        </div>
      `;
      return;
    }

    this.list.innerHTML =
      achievements
        .map(
          achievement =>
            this.renderAchievement(
              achievement
            )
        )
        .join('');
  }

  renderAchievement(achievement) {
    const achieved =
      achievement.achieved;

    const icon =
      achieved
        ? achievement.icon
        : achievement.icon_gray;

    return `
      <article
        class="
          steam-achievement
          ${achieved ? 'is-achieved' : 'is-locked'}
        "
      >

        <img
          class="steam-achievement-icon"
          src="${this.escapeAttribute(icon)}"
          alt=""
          loading="lazy"
        >

        <div class="steam-achievement-content">

          <div class="steam-achievement-title">
            ${this.escapeHtml(
              achievement.name
            )}
          </div>

          <div class="steam-achievement-description">
            ${this.escapeHtml(
              achievement.description || ''
            )}
          </div>

          ${
            achieved &&
            achievement.unlock_time
              ? `
                <time class="steam-achievement-date">
                  ${this.formatDate(
                    achievement.unlock_time
                  )}
                </time>
              `
              : `
                <span class="steam-achievement-locked">
                  Не получено
                </span>
              `
          }

        </div>

        <div class="steam-achievement-status">
          ${achieved ? '✓' : '○'}
        </div>

      </article>
    `;
  }

  async refresh() {
    if (!this.refreshButton) {
      return;
    }

    const original =
      this.refreshButton.innerHTML;

    this.refreshButton.disabled = true;
    this.refreshButton.innerHTML =
      '↻ Обновление...';

    try {
      const data =
        await steamApi.refreshAchievements();

      this.renderProfile({
        avatar: data.profile?.avatarfull,
        username: data.profile?.personaname,
        profile_url: data.profile?.profileurl,
      });

      this.renderAchievements(
        data.achievements || []
      );

      showToast(
        'Steam достижения обновлены.',
        'success'
      );

    } catch (error) {
      console.error(error);

      showToast(
        error.message ||
          'Не удалось обновить Steam.',
        'error'
      );

    } finally {
      this.refreshButton.disabled = false;
      this.refreshButton.innerHTML =
        original;
    }
  }

  renderError(message) {
    this.list.innerHTML = `
      <div class="steam-error">
        ${this.escapeHtml(message)}
      </div>
    `;
  }

  formatDate(value) {
    return new Intl.DateTimeFormat(
      'ru-RU',
      {
        dateStyle: 'medium',
        timeStyle: 'short',
      }
    ).format(new Date(value));
  }

  escapeHtml(value) {
    const div =
      document.createElement('div');

    div.textContent =
      String(value ?? '');

    return div.innerHTML;
  }

  escapeAttribute(value) {
    return this.escapeHtml(value);
  }
}