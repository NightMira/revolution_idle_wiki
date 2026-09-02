/**
 * Загрузка и кэширование дерева Wiki.
 */

import { api } from '../../core/api.js';
import { Layout } from '../layout.js';

let cachedTreeData = null;

export async function loadTree(forceRefresh = false) {
  if (!forceRefresh && cachedTreeData) {
    return cachedTreeData;
  }

  const rawNodes = await api.getTree();

  const nodes =
    Array.isArray(rawNodes)
      ? rawNodes
      : rawNodes?.nodes || [];

  const tree = Layout.calculate(nodes);

  cachedTreeData = tree;

  return tree;
}

export function clearCache() {
  cachedTreeData = null;
}