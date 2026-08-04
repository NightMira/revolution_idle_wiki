// static/js/profile/achievements.js

/**
 * Инициализирует аккордеон категорий достижений.
 * Ожидает разметку с классами .achievement-category и .achievement-category-header.
 */
export function initAchievements() {
  document.querySelectorAll('.achievement-category').forEach(category => {
    const header = category.querySelector('.achievement-category-header');
    if (!header) return;
    // По умолчанию категория открыта
    category.classList.add('open');
    header.addEventListener('click', () => {
      category.classList.toggle('open');
    });
  });
}