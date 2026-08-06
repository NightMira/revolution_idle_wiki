// static/js/tree/tree_app.js
import { loadTree, clearCache } from './data/tree_loader.js';
import { Renderer } from './renderer.js';
import { Controls } from './controls.js';
import { Selection } from './selection.js';
import { Animations } from './animations.js';
import { GuidePanel } from './guide/guide_panel.js';
import { FullGuideModal } from './guide/full_guide_modal.js';
import { NodeEditor } from './guide/node_editor.js';
import { GuideContentEditor } from './guide/guide_content_editor.js';
import { ContextMenu } from './context_menu.js';
import { api } from '../core/api.js';
import { withLoading, showToast } from '../core/ui.js';
import { debounce } from '../core/utils.js';

let treeData = null;
let renderer, controls, selection, guidePanel, fullGuideModal, nodeEditor, guideContentEditor;
let contextMenu;

async function init() {
  const svgEl = document.getElementById('tree-svg');
  if (!svgEl) return;

  const configEl = document.getElementById('tree-config');
  const isAdmin = configEl?.dataset?.isAdmin === 'true';

  renderer = new Renderer(svgEl);
  controls = new Controls(svgEl, renderer.viewport);
  contextMenu = new ContextMenu();

  // Инициализация редакторов
  guideContentEditor = new GuideContentEditor({
    onSave: async () => { clearCache(); await initTree(); }
  });

  fullGuideModal = new FullGuideModal({
    onEditGuide: (slug) => guideContentEditor.open(slug)
  });

  guidePanel = new GuidePanel(document.getElementById('guide-panel'), {
    isAdmin,
    onOpenFullGuide: (node) => fullGuideModal.open(node),
    onEdit: (node) => nodeEditor.open(node),
    onCreate: (presets) => nodeEditor.open(null, presets),
    onDelete: async (nodeId) => {
      if (confirm('Удалить ноду?')) {
        await api.delete(`/wiki/nodes/${nodeId}/delete/`);
        clearCache();
        await initTree();
        guidePanel.reset();
      }
    },
    onTogglePublish: async (nodeId, newState) => {
      try {
        await api.patch(`/wiki/nodes/${nodeId}/update/`, { is_published: newState });
        const updatedNode = treeData.nodes.find(n => n.id === nodeId);
        if (updatedNode) {
            updatedNode.is_published = newState;
            selection.updateNodes(treeData.nodes);
            renderer.drawNodes(treeData.nodes);
            guidePanel.updatePublishButton(newState);
        }
        showToast(newState ? 'Нода опубликована' : 'Нода скрыта', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    },
  });

  nodeEditor = new NodeEditor({
    onSave: async (savedNode) => {
        clearCache();
        await initTree();
        if (savedNode && selection) {
            // Находим ноду в обновлённом дереве и выбираем
            const node = treeData.nodes.find(n => n.id === savedNode.id);
            if (node) selection.selectNode(node);
        }
    },
  });

  await initTree();

  renderer.onNodeClick = (node) => selection.selectNode(node);

  // Контекстное меню на ноде
  renderer.onNodeContextMenu = (node, x, y) => {
    const items = [];
    if (isAdmin) {
      items.push({ label: '✏️ Редактировать ноду', action: () => nodeEditor.open(node) });
      items.push({ label: '➕ Создать дочернюю', action: () => nodeEditor.open({ parent: node.id }) });
      items.push({
        label: '🗑️ Удалить ноду',
        action: async () => {
          if (confirm('Удалить ноду?')) {
            await api.delete(`/wiki/nodes/${node.id}/delete/`);
            clearCache();
            await initTree();
          }
        }
      });

      items.push({
        label: node.is_published ? '👁️ Скрыть' : '👁️ Опубликовать',
        action: async () => {
          await api.patch(`/wiki/nodes/${node.id}/update/`, { is_published: !node.is_published });
          clearCache();
          await initTree();
        }
      });
    }
    contextMenu.show(items, x, y);
  };

  // Контекстное меню на пустом месте
  renderer.onBackgroundContextMenu = (x, y) => {
    if (isAdmin) {
      contextMenu.show([{
        label: '🌳 Создать корневую ноду',
        action: () => nodeEditor.open()
      }], x, y);
    }
  };

  svgEl.addEventListener('click', (e) => {
    if (!e.target.closest('.node')) selection.clear();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      guidePanel.hide();
      fullGuideModal.close();
      guideContentEditor.close();
    }
    if (isAdmin && e.ctrlKey && e.key === 'n') {
      e.preventDefault();
      nodeEditor.open();
    }
  });

  // Поиск
  const searchInput = document.getElementById('global-search');
  if (searchInput) {
    searchInput.addEventListener('input', debounce(async (e) => {
      const query = e.target.value.trim();
      if (!query) { Animations.clearSearch(); return; }
      const results = await api.get(`/wiki/nodes/?search=${encodeURIComponent(query)}`);
      Animations.search(results.map(r => r.id));
      if (results.length) controls.centerOn(results[0]);
    }, 300));
  }

  // Переход из избранного: ?node=slug
  const urlParams = new URLSearchParams(window.location.search);
  const nodeSlug = urlParams.get('node');
  if (nodeSlug && selection && treeData) {
    const node = treeData.nodes.find(n => n.slug === nodeSlug);
    if (node) {
      selection.selectNode(node);
      history.replaceState(null, '', window.location.pathname);
    }
  }
}

async function initTree() {
  const container = document.getElementById('tree-svg');
  treeData = await withLoading(container, loadTree(), { errorMessage: 'Ошибка загрузки дерева' });
  renderer.render(treeData);
  console.log('initTree data', treeData);
  if (!selection) {
    selection = new Selection(renderer, controls, guidePanel, treeData.nodes);
    console.log('selection initialized', selection);
  } else {
    selection.updateNodes(treeData.nodes);
    console.log('update selection');
  }
  controls.fit(treeData.nodes);
}

document.addEventListener('DOMContentLoaded', init);