import { api } from '../core/api.js';

export class AchievementsPage {
  constructor(root = document.querySelector('[data-achievements-page]')) {
    this.root = root;
    if (!this.root) return;

    this.achievements = [];
    this.filter = 'all';
    this.init();
  }

  async init() {
    this.bindFilters();
    await this.load();
  }

  bindFilters() {
    const filters = this.root.querySelectorAll('[data-filter]');
    filters.forEach((button) => {
      button.addEventListener('click', () => {
        this.filter = button.dataset.filter;
        filters.forEach((item) => {
          item.classList.toggle('achievement-filter--active', item === button);
        });
        this.render();
      });
    });
  }

  async load() {
    const container = this.root.querySelector('[data-achievements-list]');
    if (!container) return;

    try {
      const response = await api.getAchievements();
      this.achievements = Array.isArray(response)
        ? response
        : response?.results || [];
      this.render();
      this.updateCounters();
    } catch (error) {
      console.error(error);
      container.innerHTML = `
        <div class="achievements-empty">Не удалось загрузить достижения.</div>
      `;
    }
  }

  getFiltered() {
    if (this.filter === 'unlocked') {
      return this.achievements.filter((a) => this.isUnlocked(a));
    }
    if (this.filter === 'locked') {
      return this.achievements.filter((a) => !this.isUnlocked(a));
    }
    return this.achievements;
  }

  render() {
    const container = this.root.querySelector('[data-achievements-list]');
    if (!container) return;

    const list = this.getFiltered();
    if (!list.length) {
      container.innerHTML = `
        <div class="achievements-empty">Нет достижений для отображения.</div>
      `;
      return;
    }

    container.innerHTML = list.map((a) => this.renderAchievement(a)).join('');
  }

  renderAchievement(achievement) {
    const unlocked = this.isUnlocked(achievement);
    const title = this.escape(achievement.title || achievement.name || 'Достижение');
    const description = this.escape(achievement.description || '');
    const type = this.escape(achievement.type || '');
    const points = achievement.points ?? 0;
    const icon =
      achievement.icon?.svg_code ||
      achievement.icon_svg ||
      (typeof achievement.icon === 'string' ? achievement.icon : '') ||
      '🏆';

    return `
      <article class="achievement-card ${unlocked ? 'achievement-card--unlocked' : 'achievement-card--locked'}">
        <div class="achievement-card__icon">${icon}</div>
        <div class="achievement-card__content">
          <div class="achievement-card__top">
            <h2>${title}</h2>
            <span class="achievement-card__status">${unlocked ? 'Получено' : 'Не получено'}</span>
          </div>
          ${description ? `<p>${description}</p>` : ''}
          <div class="achievement-card__bottom">
            <span>${type}</span>
            <strong>+${points}</strong>
          </div>
        </div>
      </article>
    `;
  }

  updateCounters() {
    const unlocked = this.achievements.filter((a) => this.isUnlocked(a)).length;
    const el = this.root.querySelector('[data-achievements-unlocked]');
    if (el) el.textContent = String(unlocked);
  }

  isUnlocked(achievement) {
    return Boolean(
      achievement.unlocked === true ||
      achievement.is_unlocked === true ||
      achievement.unlocked_at
    );
  }

  escape(value) {
    return String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.querySelector('[data-achievements-page]')) {
    new AchievementsPage();
  }
});