import {
  loadTree,
  clearCache
} from './data/tree_loader.js';

import { Renderer } from './renderer.js';
import { Controls } from './controls.js';
import { Selection } from './selection.js';
import { Animations } from './animations.js';

import { GuidePanel } from './guide/guide_panel.js';
import { FullGuideModal } from './guide/full_guide_modal.js';
import { NodeEditor } from './guide/node_editor.js';
import { GuideContentEditor } from './guide/guide_content_editor.js';

import { ContextMenu } from './context_menu.js';
import { ControlPanel } from './control_panel.js';

import { api } from '../core/api.js';
import {
  withLoading,
  showToast
} from '../core/ui.js';

import { debounce } from '../core/utils.js';
import { confirmAction } from '../core/confirm.js';

let treeData = null;

let renderer = null;
let controls = null;
let selection = null;

let guidePanel = null;
let fullGuideModal = null;
let nodeEditor = null;
let guideContentEditor = null;

let contextMenu = null;
let controlPanel = null;

let initialized = false;

async function init() {
  if (initialized) {
    return;
  }

  const svgEl =
    document.getElementById('tree-svg');

  if (!svgEl) {
    return;
  }

  initialized = true;

  renderer =
    new Renderer(svgEl);

  controls =
    new Controls(
      svgEl,
      renderer.viewport
    );

  contextMenu =
    new ContextMenu();

  guideContentEditor =
    new GuideContentEditor({
      onSave: async () => {
        clearCache();
        await initTree();
      },
    });

  fullGuideModal =
    new FullGuideModal({
      onEditGuide: (slug) => {
        guideContentEditor.open(slug);
      },

      onProgressChanged: async () => {
        clearCache();
        await initTree();
      },
    });

  nodeEditor =
    new NodeEditor({
      onSave: async (savedNode) => {
        clearCache();

        await initTree();

        if (!savedNode || !selection) {
          return;
        }

        const node =
          treeData.nodes.find(
            item => item.id === savedNode.id
          );

        if (node) {
          selection.selectNode(node);
        }
      },
    });

  guidePanel =
    new GuidePanel(
      document.getElementById('guide-panel'),
      {
        onOpenFullGuide: (node) => {
          fullGuideModal.open(node);
        },

        onEdit: (node) => {
          nodeEditor.open(node);
        },

        onCreate: (presets) => {
          nodeEditor.open(
            null,
            presets
          );
        },

        onDelete: async (nodeId) => {
          const ok =
            await confirmAction(
              'Удалить ноду?'
            );

          if (!ok) {
            return;
          }

          try {
            await api.deleteNode(nodeId);

            clearCache();

            await initTree();

            guidePanel.reset();

            showToast(
              'Нода удалена',
              'success'
            );
          } catch (error) {
            showToast(
              error.message,
              'error'
            );
          }
        },

        onTogglePublish:
          async (nodeId, newState) => {
            try {
              await api.updateNode(
                nodeId,
                {
                  is_published: newState,
                }
              );

              const updatedNode =
                treeData.nodes.find(
                  node => node.id === nodeId
                );

              if (updatedNode) {
                updatedNode.is_published =
                  newState;

                selection.updateNodes(
                  treeData.nodes
                );

                renderer.drawNodes(
                  treeData.nodes
                );

                guidePanel.updatePublishButton(
                  newState
                );
              }

              showToast(
                newState
                  ? 'Нода опубликована'
                  : 'Нода скрыта',
                'success'
              );
            } catch (error) {
              showToast(
                error.message,
                'error'
              );
            }
          },

        onProgressChanged: async () => {
          clearCache();
          await initTree();
        },
      }
    );

  const controlPanelInstance =
    new ControlPanel({
      nodeEditor,
    });

  const hasControlAccess =
    await controlPanelInstance.init();

  if (hasControlAccess) {
    controlPanel =
      controlPanelInstance;
  }

  await initTree();

  renderer.onNodeClick =
    (node) => {
      selection.selectNode(node);
    };

  renderer.onNodeContextMenu =
    (node, x, y) => {
      if (
        contextMenu &&
        typeof contextMenu.open === 'function'
      ) {
        contextMenu.open(
          node,
          x,
          y
        );
      }
    };

  renderer.onBackgroundContextMenu =
    (x, y) => {
      if (
        contextMenu &&
        typeof contextMenu.openBackground === 'function'
      ) {
        contextMenu.openBackground(
          x,
          y
        );
      }
    };

  svgEl.addEventListener(
    'click',
    (event) => {
      if (
        !event.target.closest('.node')
      ) {
        selection.clear();
      }
    }
  );

  document.addEventListener(
    'keydown',
    handleKeyDown
  );

  initSearch();

  initUrlNode();

  controls.fit(
    treeData.nodes
  );
}

async function initTree() {
  const container =
    document.getElementById(
      'tree-svg'
    );

  if (!container) {
    return;
  }

  treeData =
    await withLoading(
      container,
      loadTree(),
      {
        errorMessage:
          'Ошибка загрузки дерева',
      }
    );

  if (!selection) {
    renderer.render(treeData);

    selection =
      new Selection(
        renderer,
        controls,
        guidePanel,
        treeData.nodes
      );
  } else {
    selection.updateNodes(
      treeData.nodes
    );

    renderer.drawOrbits(
      treeData.orbits
    );

    renderer.drawLinks(
      treeData.links
    );

    renderer.drawNodes(
      treeData.nodes
    );
  }

  controls.fit(
    treeData.nodes
  );
}

function handleKeyDown(event) {
  if (event.key !== 'Escape') {
    return;
  }

  guidePanel?.hide();
  fullGuideModal?.close();
  guideContentEditor?.close();

  if (
    contextMenu &&
    typeof contextMenu.close === 'function'
  ) {
    contextMenu.close();
  }
}

function initSearch() {
  const searchInput =
    document.getElementById(
      'global-search'
    );

  if (!searchInput) {
    return;
  }

  searchInput.addEventListener(
    'input',
    debounce(
      async (event) => {
        const query =
          event.target.value.trim();

        if (!query) {
          Animations.clearSearch();
          return;
        }

        try {
          const results =
            await api.get(
              `/wiki/nodes/?search=${encodeURIComponent(
                query
              )}`
            );

          const ids =
            results.map(
              result => result.id
            );

          Animations.search(ids);

          if (results.length) {
            const firstId =
              results[0].id;

            const node =
              treeData.nodes.find(
                item =>
                  item.id === firstId
              );

            if (node) {
              controls.centerOn(node);
            }
          }
        } catch (error) {
          showToast(
            'Ошибка поиска',
            'error'
          );
        }
      },
      300
    )
  );
}

function initUrlNode() {
  const urlParams =
    new URLSearchParams(
      window.location.search
    );

  const nodeSlug =
    urlParams.get('node');

  if (!nodeSlug || !treeData) {
    return;
  }

  setTimeout(() => {
    const node =
      treeData.nodes.find(
        item =>
          item.slug === nodeSlug
      );

    if (!node) {
      return;
    }

    selection.selectNode(node);

    history.replaceState(
      null,
      '',
      window.location.pathname
    );
  }, 500);
}

document.addEventListener(
  'DOMContentLoaded',
  init
);