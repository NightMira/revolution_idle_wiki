
import { api } from '../core/api.js';
import { loadTree, clearCache } from './data/tree_loader.js';
import { Renderer } from './renderer.js';
import { Selection } from './selection.js';
import { Controls } from './controls.js';
import { Animations } from './animations.js';
import { GuidePanel } from './guide/guide_panel.js';
import { FullGuideModal } from './guide/full_guide_modal.js';
import { NodeEditor } from './guide/node_editor.js';
import { GuideContentEditor } from './guide/guide_content_editor.js';
import { ControlPanel } from './control_panel.js';
import { ContextMenu } from './context_menu.js';
import { showToast } from '../core/toast.js';
import { confirmAction } from '../core/confirm.js';
import { debounce } from '../core/utils.js';

let treeData = null;
let renderer = null;
let miniRenderer = null;
let controls = null;
let selection = null;
let guidePanel = null;
let fullGuideModal = null;
let nodeEditor = null;
let guideContentEditor = null;
let controlPanel = null;
let contextMenu = null;

let initialized = false;
let initializationPromise = null;
let treeLoadPromise = null;

async function init() {
  if (initialized) return;
  if (initializationPromise) return initializationPromise;

  initializationPromise = initializeApplication();

  try {
    await initializationPromise;
  } catch (error) {
    console.error('Ошибка инициализации карты:', error);
    showToast('Не удалось инициализировать карту', 'error');
  } finally {
    initializationPromise = null;
  }
}

async function initializeApplication() {
  const mainSvg = document.getElementById('tree-svg');
  const miniSvg = document.getElementById('mini-tree-svg');

  if (!mainSvg) return;

  const configEl = document.getElementById('tree-config');
  const isAdmin = configEl?.dataset?.isAdmin === 'true';

  renderer = new Renderer(mainSvg, { mode: 'main' });

  controls = new Controls(
    mainSvg,
    renderer.viewport,
    renderer.projection
  );

  if (miniSvg) {
    miniRenderer = new Renderer(miniSvg, { mode: 'mini' });
  }

  contextMenu = new ContextMenu();

  guideContentEditor = new GuideContentEditor({
    onSave: refreshTree,
  });

  fullGuideModal = new FullGuideModal({
    onEditGuide: (slug) => guideContentEditor.open(slug),
    onProgressChanged: refreshTree,
  });

  nodeEditor = new NodeEditor({
    onSave: refreshTree,
  });

  guidePanel = new GuidePanel(
    document.getElementById('guide-bubble-container'),
    {
      isAdmin,

      onOpenFullGuide: (node) => fullGuideModal.open(node),

      onEdit: (node) => nodeEditor.open(node),

      onCreate: (data) => nodeEditor.open(null, data),

      onDelete: async (nodeId) => {
        if (!(await confirmAction('Удалить ноду?'))) return;

        try {
          await api.deleteNode(nodeId);
          await refreshTree();
          showToast('Нода удалена', 'success');
        } catch (error) {
          console.error('Ошибка удаления ноды:', error);
          showToast('Не удалось удалить ноду', 'error');
        }
      },

      onTogglePublish: async (nodeId, newState) => {
        try {
          await api.patch(`/wiki/nodes/${nodeId}/update/`, {
            is_published: newState,
          });

          await refreshTree();
        } catch (error) {
          console.error('Ошибка изменения публикации:', error);
          showToast('Не удалось изменить публикацию', 'error');
        }
      },

      onProgressChanged: refreshTree,
    }
  );

  const controlPanelInstance = new ControlPanel({ nodeEditor });
  const hasControlAccess = await controlPanelInstance.init();

  if (hasControlAccess) {
    controlPanel = controlPanelInstance;
  }

  renderer.onNodeClick = (node) => {
    selection?.selectNode(node);
  };

  renderer.onNodeContextMenu = (node, x, y) => {
    if (!isAdmin) {
      contextMenu.show([], x, y);
      return;
    }

    const items = [
      {
        label: '✏️ Редактировать ноду',
        action: () => nodeEditor.open(node),
      },
      {
        label: '➕ Создать дочернюю',
        action: () => nodeEditor.open(null, {
          parent: node.id,
          category: node.category?.id,
          orbit: node.orbit?.id ?? node.orbit_id,
          order: (node.order ?? 0) + 1,
        }),
      },
      {
        label: '🗑️ Удалить ноду',
        action: async () => {
          if (!(await confirmAction('Удалить ноду?'))) return;

          try {
            await api.deleteNode(node.id);
            await refreshTree();
          } catch (error) {
            console.error('Ошибка удаления ноды:', error);
            showToast('Не удалось удалить ноду', 'error');
          }
        },
      },
      {
        label: node.is_published ? '👁️ Скрыть' : '👁️ Опубликовать',
        action: async () => {
          try {
            await api.patch(`/wiki/nodes/${node.id}/update/`, {
              is_published: !node.is_published,
            });

            await refreshTree();
          } catch (error) {
            console.error('Ошибка изменения публикации:', error);
            showToast('Не удалось изменить публикацию', 'error');
          }
        },
      },
    ];

    contextMenu.show(items, x, y);
  };

  mainSvg.addEventListener('click', handleBackgroundClick);
  document.addEventListener('keydown', handleKeydown);

  initSearch();

  initialized = true;

  try {
    await initTree();
    openNodeFromUrl();
  } catch (error) {
    initialized = false;
    throw error;
  }
}

function handleBackgroundClick(event) {
  if (!event.target.closest('.node')) {
    selection?.clear();
  }
}

function handleKeydown(event) {
  if (event.key === 'Escape') {
    guidePanel?.hide();
    fullGuideModal?.close();
    guideContentEditor?.close();
    contextMenu?.hide?.();
  }

  const configEl = document.getElementById('tree-config');
  const isAdmin = configEl?.dataset?.isAdmin === 'true';

  if (
    isAdmin &&
    event.ctrlKey &&
    event.key.toLowerCase() === 'n'
  ) {
    event.preventDefault();
    nodeEditor?.open();
  }
}

async function initTree() {
  if (treeLoadPromise) {
    return treeLoadPromise;
  }

  treeLoadPromise = (async () => {
    const nextTreeData = await loadTree();

    if (!nextTreeData || !Array.isArray(nextTreeData.nodes)) {
      throw new Error('Получены некорректные данные дерева');
    }

    treeData = nextTreeData;

    renderer.render(treeData);
    miniRenderer?.render(treeData);

    if (!selection) {
      selection = new Selection(
        renderer,
        controls,
        guidePanel,
        treeData.nodes,
        treeData.links
      );
    } else {
      selection.updateNodes(treeData.nodes, treeData.links);
    }

    controls.fit(treeData.nodes);
  })();

  try {
    await treeLoadPromise;
  } finally {
    treeLoadPromise = null;
  }

  return treeData;
}

async function refreshTree() {
  clearCache();
  await initTree();
}

function initSearch() {
  const searchInput = document.getElementById('global-search');

  if (!searchInput) return;

  searchInput.addEventListener(
    'input',
    debounce(async (event) => {
      const query = event.target.value.trim();

      if (!query) {
        Animations.clearSearch(renderer?.layers);
        return;
      }

      try {
        const response = await api.get(
          `/wiki/nodes/?search=${encodeURIComponent(query)}`
        );

        const results = Array.isArray(response)
          ? response
          : response?.results ?? response?.nodes ?? [];

        const resultIds = results.map((node) => node.id);

        Animations.search(resultIds, renderer?.layers);

        if (results.length) {
          const firstResult = treeData?.nodes.find(
            (node) => node.id === results[0].id
          );

          if (firstResult) {
            controls.centerOn(firstResult);
          }
        }
      } catch (error) {
        console.error('Ошибка поиска:', error);
        showToast('Не удалось выполнить поиск', 'error');
      }
    }, 300)
  );
}

function openNodeFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('node');

  if (!slug || !treeData) return;

  const node = treeData.nodes.find((item) => item.slug === slug);

  if (!node) return;

  selection?.selectNode(node);

  params.delete('node');

  const query = params.toString();
  const nextUrl = [
    window.location.pathname,
    query ? `?${query}` : '',
    window.location.hash,
  ].join('');

  history.replaceState(null, '', nextUrl);
}

document.addEventListener('DOMContentLoaded', init);
