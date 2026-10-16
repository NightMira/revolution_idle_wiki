// static/js/profile/mini_tree.js

import { loadTree } from '../tree/data/tree_loader.js';
import { Renderer } from '../tree/renderer.js';

/**
 * Инициализирует мини-карту прогресса пользователя.
 * Полностью пассивна: только отрисовка, без взаимодействия.
 *
 * @param {string} containerId - id SVG-элемента (по умолчанию 'mini-tree-container')
 */
export async function initMiniTree(containerId = 'mini-tree-container') {
  const svg = document.getElementById(containerId);
  if (!svg) return;

  try {
    // Загружаем дерево (при необходимости кэшируется)
    const treeData = await loadTree();

    // Создаём рендерер в режиме mini
    const miniRenderer = new Renderer(svg, { mode: 'mini' });

    // Отрисовываем данные без обработчиков и анимаций
    miniRenderer.render(treeData);
  } catch (error) {
    console.error('Mini tree error:', error);
  }
}