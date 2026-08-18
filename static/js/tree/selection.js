// static/js/tree/selection.js
import { Animations } from './animations.js';

export class Selection {
  constructor(renderer, controls, guidePanel, treeNodes) {
    this.renderer = renderer;
    this.controls = controls;
    this.guidePanel = guidePanel;
    this.nodes = treeNodes;
    this.nodeMap = new Map(treeNodes.map(n => [n.id, n]));
    this.current = null;
  }

  selectNode(node) {
    if (!node || this.current?.id === node.id) return;
    this.current = node;

    d3.selectAll("#links path").interrupt().attr("opacity", 1);

    this.clearSelection();
    this.activateNode(node);
    const path = this.collectPath(node);
    const ids = path.map(n => n.id);
    this.renderer.highlightPath(ids);
    Animations.highlightLinks(ids);
    Animations.highlightOrbit(node.orbit);
    this.guidePanel.show(node);
    this.controls.centerOn(node);
  }

  activateNode(node) {
    const element = d3.select(`.node[data-id="${node.id}"]`);
    element.classed("active", true);
    Animations.select(element.node());
  }

  clearSelection() {
    d3.selectAll(".node").classed("active", false);
    this.renderer.clearHighlight();
    Animations.highlightLinks([]);
    Animations.highlightOrbit(null);
  }

  collectPath(node) {
    const path = [];
    let current = node;
    while (current) {
      path.unshift(current);
      current = this.nodeMap.get(current.parent);
    }
    return path;
  }

  next(node = this.current) {
    if (!node) return null;
    const children = this.nodes.filter(n => n.parent === node.id);
    children.sort((a, b) => a.order - b.order);
    return children[0] || null;
  }

  parent(node = this.current) {
    if (!node) return null;
    return this.nodeMap.get(node.parent) || null;
  }

  descendants(node = this.current) {
    const result = [];
    const visit = n => {
      this.nodes.filter(child => child.parent === n.id).forEach(child => {
        result.push(child);
        visit(child);
      });
    };
    visit(node);
    return result;
  }

  selectNext() {
    const nextNode = this.next();
    if (nextNode) this.selectNode(nextNode);
  }

  selectParent() {
    const parentNode = this.parent();
    if (parentNode) this.selectNode(parentNode);
  }

  clear() {
    this.current = null;
    this.clearSelection();
    this.guidePanel.reset();
  }

  // Позволяет обновить набор нод (после перезагрузки)
  updateNodes(nodes) {
    this.nodes = nodes;
    this.nodeMap = new Map(nodes.map(n => [n.id, n]));
  }
}