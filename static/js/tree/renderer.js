
import { Layout } from './layout.js';

const d3 = window.d3;

if (!d3) {
  throw new Error(
    'D3 не найден. Подключи d3.min.js перед tree_app.js.'
  );
}

export class Renderer {
  constructor(svgElement, options = {}) {
    if (!svgElement) {
      throw new Error('Renderer: SVG-элемент не найден.');
    }

    this.mode = options.mode === 'mini' ? 'mini' : 'main';
    this.interactive = this.mode === 'main';
    this.projection = Layout.projections[this.mode];

    this.svg = d3.select(svgElement);
    this.svg.selectAll('*').remove();

    this.viewport = this.svg
      .append('g')
      .attr('class', `tree-viewport tree-viewport--${this.mode}`);

    this.layers = {
      orbits: this.viewport
        .append('g')
        .attr('class', 'tree-orbits')
        .attr('id', `orbits-${this.mode}`),

      links: this.viewport
        .append('g')
        .attr('class', 'tree-links')
        .attr('id', `links-${this.mode}`),

      nodes: this.viewport
        .append('g')
        .attr('class', 'tree-nodes')
        .attr('id', `nodes-${this.mode}`),
    };

    this.layers.orbits.attr('visibility', 'hidden');

    this.onNodeClick = null;
    this.onNodeContextMenu = null;
  }

  render(tree) {
    if (!tree) return;

    const nodes = Array.isArray(tree.nodes) ? tree.nodes : [];
    const links = Array.isArray(tree.links) ? tree.links : [];
    const orbits = Array.isArray(tree.orbits) ? tree.orbits : [];

    this.drawOrbits(orbits);
    this.drawLinks(links);
    this.drawNodes(nodes);
  }

  drawOrbits(orbits) {
    const selection = this.layers.orbits
      .selectAll('ellipse')
      .data(orbits, (orbit) => orbit.id ?? orbit.level);

    selection.exit().remove();

    selection
      .enter()
      .append('ellipse')
      .attr('fill', 'none')
      .attr('stroke', 'none')
      .merge(selection)
      .attr('cx', Layout.centerX)
      .attr('cy', Layout.centerY)
      .attr('rx', (orbit) => orbit.radius * this.projection.scaleX)
      .attr('ry', (orbit) => orbit.radius * this.projection.scaleY)
      .attr('visibility', 'hidden');
  }

  drawLinks(links) {
    const selection = this.layers.links
      .selectAll('path.tree-link')
      .data(links, (link) => link.id);

    selection.exit().remove();

    const entered = selection
      .enter()
      .append('path')
      .attr('class', 'tree-link')
      .attr('fill', 'none')
      .attr('stroke-width', 2)
      .attr('stroke-linecap', 'round');

    entered.merge(selection)
      .attr('data-source-id', (link) => link.source.id)
      .attr('data-target-id', (link) => link.target.id)
      .attr('stroke', (link) => Layout.getNodeColor(link.source))
      .attr('d', (link) => Layout.createBezier(
        link.source,
        link.target,
        this.projection
      ));
  }

  drawNodes(nodes) {
    const selection = this.layers.nodes
      .selectAll('g.node')
      .data(nodes, (node) => node.id);

    selection.exit().remove();

    const entered = selection
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr('data-id', (node) => node.id);

    entered.append('circle')
      .attr('class', 'node-shape node-shape--circle');

    entered.append('polygon')
      .attr('class', 'node-shape node-shape--hexagon');

    entered.append('foreignObject')
      .attr('class', 'node-icon-container')
      .attr('x', -20)
      .attr('y', -20)
      .attr('width', 40)
      .attr('height', 40)
      .append('xhtml:div')
      .attr('class', 'node-icon');

    const merged = entered.merge(selection);

    merged
      .attr('class', (node) => this.getNodeClasses(node))
      .attr('data-id', (node) => node.id)
      .attr('data-status', (node) => node.status ?? '')
      .attr('data-category-id', (node) => node.category?.id ?? '')
      .style('--node-color', (node) => Layout.getNodeColor(node))
      .attr('transform', (node) => {
        const position = Layout.getNodePosition(
          node,
          this.projection
        );

        return `translate(${position.x},${position.y})`;
      });

    merged.select('.node-shape--circle')
      .attr('r', 30)
      .attr('display', (node) =>
        node.status === 'completed' || node.status === 'locked'
          ? null
          : 'none'
      );

    merged.select('.node-shape--hexagon')
      .attr('points', Layout.getHexPoints(35))
      .attr('display', (node) =>
        node.status === 'completed' || node.status === 'locked'
          ? 'none'
          : null
      );

    // Удаляем только обработчики, добавленные этим Renderer.
    merged.on('.tree', null);

    if (this.interactive) {
      merged
        .on('click.tree', (event, node) => {
          event.stopPropagation();
          this.onNodeClick?.(node);
        })
        .on('contextmenu.tree', (event, node) => {
          event.preventDefault();
          event.stopPropagation();

          this.onNodeContextMenu?.(
            node,
            event.clientX,
            event.clientY
          );
        });
    }

    merged.select('.node-icon')
      .html((node) => this.getNodeIcon(node));
  }

  getNodeClasses(node) {
    const classes = ['node'];

    if (node.status) {
      classes.push(`node--${this.toClassToken(node.status)}`);
    }

    if (!node.is_published) {
      classes.push('node--unpublished');
    }

    return classes.join(' ');
  }

  toClassToken(value) {
    return String(value)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-');
  }

  getNodeIcon(node) {
    if (node.status === 'locked') {
      return '<span aria-hidden="true">🔒</span>';
    }

    if (node.icon?.svg_code) {
      return node.icon.svg_code;
    }

    return '<span aria-hidden="true">⭐</span>';
  }

  highlightLinks(ids = []) {
    const highlighted = new Set(ids);

    this.layers.links
      .selectAll('path.tree-link')
      .classed('is-highlighted', (link) =>
        highlighted.has(link.source.id) &&
        highlighted.has(link.target.id)
      );
  }

  highlightPath(ids = []) {
    const highlighted = new Set(ids);

    this.layers.nodes
      .selectAll('g.node')
      .classed('is-path', (node) => highlighted.has(node.id));

    this.highlightLinks(ids);
  }

  clearHighlight() {
    this.layers.nodes
      .selectAll('g.node')
      .classed('is-path', false)
      .classed('is-selected', false);

    this.layers.links
      .selectAll('path.tree-link')
      .classed('is-highlighted', false);
  }

  setNodeSelected(nodeId, selected = true) {
    this.layers.nodes
      .selectAll('g.node')
      .classed('is-selected', (node) =>
        node.id === nodeId && selected
      );
  }
}
