import { ProfilePosts } from './posts.js';
import { initProgressBar, initProgressRings } from './stats.js';
import { initMiniTree } from './mini_tree.js';
import { SteamProfile } from './steam_profile.js';

function initAnimations() {
  const cards = document.querySelectorAll('.profile-card, .achievement-card');
  if (!('IntersectionObserver' in window)) {
    cards.forEach((card) => card.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.08 }
  );

  cards.forEach((card) => observer.observe(card));
}

document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('profile-root');
  if (!root) return;

  const username = root.dataset.username;
  const currentUser = root.dataset.currentUser || '';
  const isOwner = root.dataset.isOwner === 'true';

  initProgressBar();
  initProgressRings();
  initAnimations();
  if (document.getElementById('mini-tree-container')) {
    initMiniTree();
  }

  const steamRoot = document.querySelector('#steam-profile');
  if (steamRoot) {
    new SteamProfile(steamRoot).init();
  }

  const wall = document.getElementById('profile-wall');
  if (wall) {
    new ProfilePosts(wall, { username, currentUser, isOwner }).init();
  }
});