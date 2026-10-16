
export class Selection {
  constructor(renderer, controls, guidePanel, nodes, links = []) {
    this.renderer = renderer;
    this.controls = controls;
    this.guidePanel = guidePanel;

    this.nodes = [];
    this.links = [];
    this.nodeMap = new Map();
    this.adjacency = new Map();

    this.current = null;

    this.updateNodes(nodes, links);
  }

  selectNode(node) {
    if (!node) return;

    // Получаем актуальный объект из последнего загруженного дерева.
    const actualNode = this.nodeMap.get(node.id);

    if (!actualNode) return;

    if (this.current?.id === actualNode.id) {
      this.controls?.centerOn(actualNode);
      return;
    }

    this.current = actualNode;

    this.clearSelection();

    this.activateNode(actualNode);

    const path = this.findPathToCenter(actualNode);
    const pathIds = path.map((item) => item.id);

    this.renderer.highlightPath(pathIds);

    this.renderer.setNodeSelected(actualNode.id, true);

    this.guidePanel?.show(actualNode);
    this.controls?.centerOn(actualNode);
  }

  activateNode(node) {
    this.renderer.layers.nodes
      .selectAll('g.node')
      .classed('is-selected', (item) => item.id === node.id);
  }

  clearSelection() {
    this.renderer.clearHighlight();

    this.renderer.layers.nodes
      .selectAll('g.node')
      .classed('is-selected', false);

    this.renderer.layers.links
      .selectAll('path.tree-link')
      .interrupt()
      .attr('opacity', 1)
      .classed('is-highlighted', false);
  }

  /*
   * Находим кратчайший путь по реальным связям.
   * Если центральная нода недостижима, возвращаем
   * только выбранную ноду.
   *
   * Связи считаются двунаправленными для поиска пути,
   * хотя у каждой линии сохраняются source и target.
   */
  findPathToCenter(node) {
    const centers = this.nodes.filter((item) => {
      const order = Number(
        item.orbit?.order ??
        item.orbit_id ??
        item.orbit?.id
      );

      return order === 0;
    });

    if (!centers.length) {
      return [node];
    }

    const centerIds = new Set(centers.map((item) => item.id));

    if (centerIds.has(node.id)) {
      return [node];
    }

    const queue = [node.id];
    const visited = new Set([node.id]);
    const previous = new Map();

    let foundId = null;

    while (queue.length) {
      const currentId = queue.shift();

      if (centerIds.has(currentId)) {
        foundId = currentId;
        break;
      }

      for (const neighborId of this.adjacency.get(currentId) ?? []) {
        if (visited.has(neighborId)) continue;

        visited.add(neighborId);
        previous.set(neighborId, currentId);
        queue.push(neighborId);
      }
    }

    if (foundId === null) {
      return [node];
    }

    const pathIds = [];
    let currentId = foundId;

    while (currentId !== undefined) {
      pathIds.unshift(currentId);

      if (currentId === node.id) break;

      currentId = previous.get(currentId);
    }

    return pathIds
      .map((id) => this.nodeMap.get(id))
      .filter(Boolean);
  }

  collectPath(node) {
    return this.findPathToCenter(node);
  }

  clear() {
    this.current = null;
    this.clearSelection();
    this.guidePanel?.reset();
  }

  updateNodes(nodes, links = this.links) {
    this.nodes = Array.isArray(nodes) ? nodes : [];
    this.links = Array.isArray(links) ? links : [];

    this.nodeMap = new Map(
      this.nodes.map((node) => [node.id, node])
    );

    this.adjacency = new Map(
      this.nodes.map((node) => [node.id, new Set()])
    );

    for (const link of this.links) {
      const sourceId = link.source?.id ?? link.source;
      const targetId = link.target?.id ?? link.target;

      if (!this.adjacency.has(sourceId)) {
        this.adjacency.set(sourceId, new Set());
      }

      if (!this.adjacency.has(targetId)) {
        this.adjacency.set(targetId, new Set());
      }

      this.adjacency.get(sourceId).add(targetId);
      this.adjacency.get(targetId).add(sourceId);
    }

    // Сохраняем выделение, если выбранная нода ещё существует.
    if (this.current) {
      const updatedNode = this.nodeMap.get(this.current.id);

      if (updatedNode) {
        this.current = updatedNode;
        this.activateNode(updatedNode);
      } else {
        this.current = null;
        this.guidePanel?.reset();
      }
    }
  }
}
