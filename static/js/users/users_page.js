import { api } from '../core/api.js';
import { escapeHTML, formatDateTime } from '../core/utils.js';
import { showToast } from '../core/toast.js';

let allUsers = [];
let allGroups = [];

document.addEventListener('DOMContentLoaded', async () => {
  const listEl = document.getElementById('users-list');
  const searchInput = document.getElementById('user-search');
  const groupFilter = document.getElementById('user-group-filter');

  try {
    // Загружаем группы и пользователей параллельно
    const [groups, users] = await Promise.all([
      api.getGroups(),
      api.getUsers()
    ]);
    allGroups = groups;
    allUsers = users;

    // Заполняем фильтр групп
    groups.forEach(g => {
      const option = document.createElement('option');
      option.value = g.id;
      option.textContent = g.name;
      groupFilter.appendChild(option);
    });

    renderUsers(users);
  } catch (err) {
    listEl.innerHTML = `<p class="error">Ошибка загрузки: ${err.message}</p>`;
    showToast(err.message, 'error');
  }

  // Обработчики поиска и фильтрации
  searchInput.addEventListener('input', () => filterUsers());
  groupFilter.addEventListener('change', () => filterUsers());

  function filterUsers() {
    const query = searchInput.value.trim().toLowerCase();
    const groupId = groupFilter.value;

    const filtered = allUsers.filter(u => {
      const matchesName = u.username.toLowerCase().includes(query);
      const matchesGroup = !groupId || (u.group?.id == groupId);
      return matchesName && matchesGroup;
    });

    renderUsers(filtered);
  }

  function getStatusBadge(status) {
    switch (status) {
      case 'online': return '<span class="online-badge online">● В сети</span>';
      case 'recent': return '<span class="online-badge recent">● Недавно</span>';
      default: return '<span class="online-badge offline">○ Не в сети</span>';
    }
  }

  function renderUsers(users) {
    if (users.length === 0) {
      listEl.innerHTML = '<p class="no-users">Пользователи не найдены</p>';
      return;
    }

    const html = users.map(user => {
      const avatarUrl = user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.username)}&background=8a2be2&color=fff`;
      const groupName = user.group?.name || 'Пользователь';
      const groupColor = user.group?.color || '#808080';
      const groupGradient = user.group?.gradient || null;
      const groupIconSvg = user.group?.icon_svg || '';
      const level = user.level || 1;
      const progress = user.progress || { percent: 0, completed: 0, total: 0 };
      const lastSeen = user.last_seen ? formatDateTime(user.last_seen) : '—';

      const mentionStyle = groupGradient
        ? `background-image: ${groupGradient}; animation: ${user.group.animation || 'gradient-shift 3s ease infinite'}; background-size: 200% 200%;`
        : `color: ${groupColor};`;

      return `
        <a href="/@${escapeHTML(user.username)}" class="user-row" data-user-mention="${escapeHTML(user.username)}">
          <div class="user-cell user-avatar-cell">
            <img src="${avatarUrl}" alt="${escapeHTML(user.username)}" class="user-avatar">
          </div>
          <div class="user-cell user-main">
            <div class="user-nick" style="${mentionStyle}">
              @${escapeHTML(user.username)}
              ${groupIconSvg ? `<span class="user-group-icon">${groupIconSvg}</span>` : ''}
            </div>
            <div class="user-level">Уровень: ${level}</div>
          </div>
          <div class="user-cell user-progress">
            <div class="progress-bar-container">
              <div class="progress-bar-fill" style="width: ${progress.percent}%"></div>
            </div>
            <span class="progress-text">${progress.completed}/${progress.total} (${progress.percent}%)</span>
          </div>
          <div class="user-status">${getStatusBadge(user.online_status)}</div>
        </a>
      `;
    }).join('');

    listEl.innerHTML = html;
  }
});