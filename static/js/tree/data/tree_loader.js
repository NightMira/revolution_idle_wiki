// static/js/tree/data/tree_loader.js

/**
 * Модуль загрузки и кэширования данных дерева.
 * Использует Layout для расчёта координат.
 */

import { api } from '../../core/api.js';
import { Layout } from '../layout.js';

let cachedTreeData = null;

/**
 * Загружает данные дерева с сервера и применяет Layout.
 * @param {boolean} [forceRefresh=false] - игнорировать кэш
 * @returns {Promise<{nodes: Array, links: Array, orbits: Array}>}
 */
export async function loadTree(forceRefresh = false) {
  if (!forceRefresh && cachedTreeData) {
    return cachedTreeData;
  }
  const rawNodes = await api.get('/wiki/tree/');
  const tree = Layout.calculate(rawNodes.nodes || rawNodes); // поддержка обоих форматов
  cachedTreeData = tree;
  return tree;
}

/**
 * Очищает закэшированное дерево (например, после редактирования ноды).
 */
export function clearCache() {
  cachedTreeData = null;
}