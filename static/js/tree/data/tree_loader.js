// static/js/tree/data/tree_loader.js
import { api } from '../../core/api.js';
import { Layout } from '../layout.js';

let cachedTreeData = null;

export async function loadTree(forceRefresh = false) {
  if (!forceRefresh && cachedTreeData) {
    return cachedTreeData;
  }
  const raw = await api.getTree();
  const tree = Layout.calculate(raw.nodes);
  cachedTreeData = tree;
  return tree;
}

export function clearCache() {
  cachedTreeData = null;
}