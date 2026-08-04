// static/js/profile/stats.js

/**
 * Инициализирует прогресс‑бар на странице профиля.
 * Ищет элемент .progress-fill с data-progress и устанавливает ширину.
 */
export function initProgressBar() {
  document.querySelectorAll('.progress-fill').forEach(bar => {
    const value = bar.dataset.progress;
    if (value === undefined || value === '') return;
    bar.style.width = `${value}%`;
  });
}