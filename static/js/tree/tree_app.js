// static/js/tree/tree_app.js
import { loadTree, clearCache } from './data/tree_loader.js';
import { Renderer } from './renderer.js';
import { Controls } from './controls.js';
import { Selection } from './selection.js';
import { GuidePanel } from './guide/guide_panel.js';
import { FullGuideModal } from './guide/full_guide_modal.js';
import { NodeEditor } from './guide/node_editor.js';
import { GuideContentEditor } from './guide/guide_content_editor.js';
import { api } from '../core/api.js';
import { showToast } from '../core/ui.js';
import { debounce } from '../core/utils.js';
import { ContextMenu } from './context_menu.js';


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

  // Инициализация компонентов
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
	onCreate: () => nodeEditor.open(),                          // создание без привязки
	onDelete: async (slug) => {
		if (confirm('Удалить ноду?')) {
		await api.delete(`/wiki/nodes/${slug}/`);
		clearCache();
		await initTree();
		}
	},
	onTogglePublish: async (slug, newState) => {
		await api.patch(`/wiki/nodes/${slug}/`, { is_published: newState });
		clearCache();
		await initTree();
	},
	});

  nodeEditor = new NodeEditor({
    onSave: async () => {
      clearCache();
      await initTree();
    },
  });

  await initTree();

  renderer.onNodeClick = (node) => selection.selectNode(node);
  	// когда клик правой кнопкой на ноде
	renderer.onNodeContextMenu = (node, x, y) => {
	const items = [];
	if (isAdmin) {
		items.push({ label: '✏️ Редактировать ноду', action: () => nodeEditor.open(node) });
		items.push({ label: '➕ Создать дочернюю', action: () => {
		// открыть NodeEditor с предустановленным родителем
		nodeEditor.open({ parent: node.id });
		}});
		items.push({ label: '🗑️ Удалить ноду', action: async () => {
		if (confirm('Удалить ноду?')) {
			await api.delete(`/wiki/nodes/${node.slug}/`);
			clearCache();
			await initTree();
		}
		}});
		items.push({
		label: node.is_published ? '👁️ Скрыть' : '👁️ Опубликовать',
		action: async () => {
			await api.patch(`/wiki/nodes/${node.slug}/`, { is_published: !node.is_published });
			clearCache();
			await initTree();
		}
		});
	}
	contextMenu.show(items, x, y);
	};

	// на пустом месте карты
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
}

async function initTree() {
  const container = document.getElementById('tree-svg');
  const tree = await loadTree();
  renderer.render(tree);
  if (!selection) {
    selection = new Selection(renderer, controls, guidePanel, tree.nodes);
  } else {
    selection.updateNodes(tree.nodes);
  }
  controls.fit(tree.nodes);
}

document.addEventListener('DOMContentLoaded', init);