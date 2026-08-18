import { api } from './api.js';

class MiniProfile {
  constructor() {
    this.popup = null;
    this._createPopup();
    this._bindEvents();
  }

  _createPopup() {
    this.popup = document.createElement('div');
    this.popup.className = 'mini-profile-popup';
    document.body.appendChild(this.popup);
  }

  _bindEvents() {
    document.addEventListener('mouseover', (e) => {
      const target = e.target.closest('[data-user-mention]');
      if (!target) return;
      const username = target.dataset.userMention;
      if (!username) return;
      this.show(username, target);
    });

    document.addEventListener('mouseout', (e) => {
      const target = e.target.closest('[data-user-mention]');
      if (!target) return;
      this.hide();
    });
  }

  async show(username, target) {
    try {
      const user = await api.get(`/core/users/${username}/`);
      const rect = target.getBoundingClientRect();
      this.popup.innerHTML = `
        <div class="mini-profile-card">
          <div class="mini-profile-avatar">
            <img src="${user.avatar || `https://ui-avatars.com/api/?name=${username}&background=8a2be2&color=fff`}" alt="${username}">
          </div>
          <div class="mini-profile-info">
            <div class="mini-profile-username" style="color: ${user.group?.color || '#fff'}">
              ${user.username}
            </div>
            <div class="mini-profile-group">
              ${user.group?.name || 'Пользователь'}
            </div>
            <div class="mini-profile-stats">
              <span>${user.progress || 0} нод</span>
            </div>
          </div>
        </div>
      `;
      this.popup.style.display = 'block';
      const popupWidth = 240;
      const popupHeight = 120;
      const x = rect.left + rect.width / 2 - popupWidth / 2;
      const y = rect.top - popupHeight - 10;
      this.popup.style.left = Math.max(10, x) + 'px';
      this.popup.style.top = Math.max(10, y) + 'px';
    } catch (err) {
      console.warn('MiniProfile error:', err);
    }
  }

  hide() {
    if (this.popup) this.popup.style.display = 'none';
  }
}

const miniProfile = new MiniProfile();
export { miniProfile };