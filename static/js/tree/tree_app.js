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
import { ControlPanel } from './control_panel.js';
import { confirmAction } from '../core/confirm.js'; 
import { userPermissions } from '../core/user_permissions.js';

let treeData = null;
let renderer, controls, selection, guidePanel, fullGuideModal, nodeEditor, guideContentEditor;
let contextMenu;
let controlPanel;

async function init() {
  const svgEl = document.getElementById('tree-svg');
  if (!svgEl) return;

  const configEl = document.getElementById('tree-config');

  renderer = new Renderer(svgEl);
  controls = new Controls(svgEl, renderer.viewport);
  contextMenu = new ContextMenu();

  // Инициализация редакторов
  guideContentEditor = new GuideContentEditor({
    onSave: async () => { clearCache(); await initTree(); }
  });

  fullGuideModal = new FullGuideModal({
    onEditGuide: (slug) => guideContentEditor.open(slug),
    onProgressChanged: async () => {
        clearCache();
        await initTree();
    },
  });

  guidePanel = new GuidePanel(document.getElementById('guide-panel'), {
    onOpenFullGuide: (node) => fullGuideModal.open(node),
    onEdit: (node) => nodeEditor.open(node),
    onCreate: (presets) => nodeEditor.open(null, presets),
    onDelete: async (nodeId) => {
      const ok = await confirmAction('Удалить ноду?');
      if (ok) {
        await api.deleteNode(nodeId);
        clearCache();
        await initTree();
        guidePanel.reset();
      }
    },
    onTogglePublish: async (nodeId, newState) => {
      try {
        await api.updateNode(nodeId, { is_published: newState });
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
    onProgressChanged: async () => {
        clearCache();
        await initTree();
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

    const controlPanelInstance = new ControlPanel({ nodeEditor });
    const hasControlAccess = await controlPanelInstance.init();
    if (hasControlAccess) {
        controlPanel = controlPanelInstance;
    }

  await initTree();

  renderer.onNodeClick = (node) => selection.selectNode(node);

  svgEl.addEventListener('click', (e) => {
    if (!e.target.closest('.node')) selection.clear();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      guidePanel.hide();
      fullGuideModal.close();
      guideContentEditor.close();
    }
  });

  // TODO: Поиск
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

  const urlParams = new URLSearchParams(window.location.search);
  const nodeSlug = urlParams.get('node');
  if (nodeSlug && treeData) {
    setTimeout(() => {
      const node = treeData.nodes.find(n => n.slug === nodeSlug);
      if (node) {
        selection.selectNode(node);
        history.replaceState(null, '', window.location.pathname);
      }
    }, 900);
  }
}

async function initTree() {
    const container = document.getElementById('tree-svg');
    treeData = await withLoading(container, loadTree(), { errorMessage: 'Ошибка загрузки дерева' });
    
    if (!selection) {
        renderer.render(treeData);
        selection = new Selection(renderer, controls, guidePanel, treeData.nodes);
    } else {
        // Просто обновляем данные в существующих объектах
        selection.updateNodes(treeData.nodes);
        renderer.drawNodes(treeData.nodes);
        renderer.drawLinks(treeData.links);
        renderer.drawOrbits(treeData.orbits);
    }
    controls.fit(treeData.nodes);
}

document.addEventListener('DOMContentLoaded', init);