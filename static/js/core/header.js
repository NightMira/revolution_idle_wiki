// static/js/core/header.js
import { favoritesModal } from '../social/favorites.js';

document.addEventListener('DOMContentLoaded', () => {
  // Кнопка избранного
  const favBtn = document.getElementById('favorites-btn');
  if (favBtn) {
    favBtn.addEventListener('click', (e) => {
      e.preventDefault();
      favoritesModal.open();
    });
  }

  // Здесь можно добавить другие обработчики для шапки:
  // переключение языка, мобильное меню и т.д.
});