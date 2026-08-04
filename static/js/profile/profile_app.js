// static/js/profile/profile_app.js
import { ProfilePosts } from './posts.js';
import { initAchievements } from './achievements.js';
import { initProgressBar } from './stats.js';

document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('profile-root');
  if (!root) return;

  const username = root.dataset.username;
  const currentUser = root.dataset.currentUser || '';
  const isOwner = root.dataset.isOwner === 'true';
  const isModerator = root.dataset.isModerator === 'true';

  // Прогресс-бар (если есть)
  initProgressBar();

  // Ачивки (если на странице есть категории)
  if (document.querySelector('.achievement-category')) {
    initAchievements();
  }

  // Стена (если есть контейнер)
  const wallContainer = document.getElementById('profile-wall');
  if (wallContainer) {
    const posts = new ProfilePosts(wallContainer, username, isOwner);
    // Прокидываем дополнительные данные
    posts.currentUser = currentUser;
    posts.isModerator = isModerator;
    posts.init();
  }
});