import { Layout } from './layout.js';
import { Animations } from './animations.js';

export class MiniTreeRenderer {
    constructor(container) {
        this.svg = d3.select(container).append('svg')
            .attr('width', '100%')
            .attr('height', '100%')
            .attr('viewBox', '0 0 1600 1000');
        this.viewport = this.svg.append('g');
    }

    render(data) {
        // Просто отрисовываем ноды и линии в миниатюре
        this.viewport.selectAll('circle.node')
            .data(data.nodes)
            .enter().append('circle')
            .attr('cx', d => d.x)
            .attr('cy', d => d.y)
            .attr('r', 10)
            .attr('fill', d => d.status === 'locked' ? '#555' : '#8a2be2');
    }
}

export class Renderer {
  constructor(svgElement) {
    this.svg = d3.select(svgElement);

    this.svg.selectAll('*').remove();

    this.width = Layout.centerX * 2;
    this.height = Layout.centerY * 2;

    this.viewport = this.svg
      .append('g')
      .attr('id', 'viewport');

    this.layers = {
      orbits: this.viewport
        .append('g')
        .attr('id', 'orbits'),

      links: this.viewport
        .append('g')
        .attr('id', 'links'),

      nodes: this.viewport
        .append('g')
        .attr('id', 'nodes'),

      labels: this.viewport
        .append('g')
        .attr('id', 'labels'),
    };

    this.onNodeClick = null;
    this.onNodeContextMenu = null;
    this.onBackgroundContextMenu = null;

    this.svg.on('contextmenu', (event) => {
      if (event.target.closest('.node')) {
        return;
      }

      event.preventDefault();

      if (this.onBackgroundContextMenu) {
        this.onBackgroundContextMenu(
          event.clientX,
          event.clientY
        );
      }
    });
  }

  render(data) {
    this.drawOrbits(data.orbits);
    this.drawLinks(data.links);
    this.drawNodes(data.nodes);

    Animations.animateEntrance(this.svg);
  }

  drawOrbits(orbits = []) {
    const tiltY = 0.7; // должно совпадать с Layout
    const ellipses = this.layers.orbits.selectAll("ellipse")
        .data(orbits, d => d.id);

    ellipses.exit().remove();

    ellipses
      .transition()
      .duration(500)
      .attr('cx', Layout.centerX)
      .attr('cy', Layout.centerY)
      .attr('r', d => d.radius);

    ellipses.enter().append("ellipse")
        .attr("cx", this.width / 2)
        .attr("cy", this.height / 2)
        .attr("rx", d => d.radius)
        .attr("ry", d => d.radius * tiltY)
        .attr("fill", "none")
        .attr("stroke", "#2a2a40")
        .attr("stroke-width", 2)
        .attr("stroke-dasharray", "8 8");
  }

  drawLinks(links) {
    const path = this.layers.links.selectAll("path").data(links, d => d.id);
    path.exit().remove();

    path.enter()
        .append("path")
        .attr("fill", "none")
        .attr("stroke", d => {
            const source = d.source;
            if (source.status === 'locked') return '#555';
            return source.category_color || '#888';
        })
        .attr("stroke-width", 2)
        .attr("class", d => d.source.status === 'locked' ? 'link locked' : 'link')
        .attr("d", d => Layout.createBezier(d.source, d.target))
        .style("opacity", d => d.source.status === 'locked' ? 0.4 : 1);

    path.transition().duration(400)
        .attr("d", d => Layout.createBezier(d.source, d.target));
  }

  drawNodes(nodes = []) {
    const nodeGroups = this.layers.nodes
      .selectAll('g.node')
      .data(nodes, d => d.id);

    nodeGroups.exit().remove();

    nodeGroups.attr("transform", d => `translate(${d.x},${d.y})`)
        .select("polygon, circle")
        .attr("class", d => `node-shape status-${d.status}`)
        .attr("points", d => this._getNodePoints(d))
        .attr("cx", d => d.status === 'completed' || d.status === 'locked' ? 0 : null)
        .attr("cy", d => d.status === 'completed' || d.status === 'locked' ? 0 : null)
        .attr("r", d => d.status === 'completed' || d.status === 'locked' ? 30 : null);

    const enterGroups = nodeGroups.enter()
        .append("g")
        .attr("class", d => `node ${d.status} ${d.is_published ? '' : 'node-unpublished'}`)
        .attr("data-id", d => d.id)
        .attr("transform", d => `translate(${d.x},${d.y})`);

    // Форма
    const shape = enterGroups.append(d => 
        d.status === 'completed' || d.status === 'locked'
            ? document.createElementNS('http://www.w3.org/2000/svg', 'circle')
            : document.createElementNS('http://www.w3.org/2000/svg', 'polygon')
    );
    shape.attr("class", d => `node-shape status-${d.status}`)
         .attr("r", d => d.status === 'completed' || d.status === 'locked' ? 30 : null)
         .attr("points", d => d.status !== 'completed' && d.status !== 'locked' ? this._getNodePoints(d) : null)
         .style("fill", d => d.status === 'locked' ? '#444' : 'var(--node-bg, #1a1a2e)')
         .style("stroke", d => d.status === 'locked' ? '#666' : 'var(--cat-color, #888)');

    // Иконка
    enterGroups.append("foreignObject")
        .attr("x", -20)
        .attr("y", -20)
        .attr("width", 40)
        .attr("height", 40)
        .append("xhtml:div")
        .attr("class", "node-icon")
        .html(d => {
            if (d.status === 'locked') return '🔒';
            return d.icon ? d.icon.svg_code : '⭐';
        });

    // Обработчики
    enterGroups
        .on("mouseenter", function() { d3.select(this).classed("hover", true); })
        .on("mouseleave", function() { d3.select(this).classed("hover", false); })
        .on("click", (event, node) => {
            event.stopPropagation();
            if (this.onNodeClick) this.onNodeClick(node);
        })
        .on('contextmenu', (event, node) => {
            event.preventDefault();
            if (this.onNodeContextMenu) this.onNodeContextMenu(node, event.clientX, event.clientY);
        });

    // Обновляем позиции
    nodeGroups.merge(enterGroups)
        .transition().duration(400)
        .attr("transform", d => `translate(${d.x},${d.y})`);
  }

  _getNodePoints(d) {
      const size = 35;
      const angle = Math.PI / 6;
      const points = [];
      for (let i = 0; i < 6; i++) {
          const a = angle + i * Math.PI / 3;
          points.push(`${(Math.cos(a) * size).toFixed(2)},${(Math.sin(a) * size).toFixed(2)}`);
      }
      return points.join(' ');
  }

  getNodeClass(node) {
    const classes = ['node'];

    if (!node.is_published) {
      classes.push('node-unpublished');
    }

    if (node.is_main) {
      classes.push('node-main');
    }

    if (node.status) {
      classes.push(`node-status-${node.status}`);
    }

    if (node.completed) {
      classes.push('node-completed');
    }

    if (node.favorite) {
      classes.push('node-favorite');
    }

    return classes.join(' ');
  }

  getIconClass(node) {
    const category =
      node.category?.slug ||
      node.category?.name ||
      'default';

    const status =
      node.status ||
      'available';

    return [
      'node-icon',
      `node-${category}`,
      `node-${status}`,
    ].join(' ');
  }

  getIconHtml(node) {
    if (!node.icon) {
      return '⭐';
    }

    const svgCode =
      node.icon.svg_code;

    if (!svgCode) {
      return '⭐';
    }

    return this._wrapIcon(
      svgCode,
      node.icon.id
    );
  }

  bindNodeEvents(selection) {
    selection
      .on('mouseenter', function () {
        d3.select(this)
          .select('.node-icon')
          .classed('hover', true);
      })
      .on('mouseleave', function () {
        d3.select(this)
          .select('.node-icon')
          .classed('hover', false);
      })
      .on('click', (event, node) => {
        event.stopPropagation();

        if (this.onNodeClick) {
          this.onNodeClick(node);
        }
      })
      .on('contextmenu', (event, node) => {
        event.preventDefault();
        event.stopPropagation();

        if (this.onNodeContextMenu) {
          this.onNodeContextMenu(
            node,
            event.clientX,
            event.clientY
          );
        }
      });
  }

  _wrapIcon(
    svgCode,
    iconId = '',
    size = 64
  ) {
    if (!svgCode) {
      return '⭐';
    }

    const prefix =
      `icon_${iconId || Math.random()
        .toString(36)
        .slice(2, 9)}_`;

    const uniquify = (code) => {
      let result = code;

      result = result.replace(
        /\bid="([^"]+)"/g,
        (_, id) =>
          `id="${prefix}${id}"`
      );

      result = result.replace(
        /url\(#([^)]+)\)/g,
        (_, id) =>
          `url(#${prefix}${id})`
      );

      result = result.replace(
        /(href|xlink:href)="?#([^"]+)"?/g,
        (_, attr, id) =>
          `${attr}="#${prefix}${id}"`
      );

      return result;
    };

    let code =
      uniquify(svgCode.trim());

    if (/^<svg\b/i.test(code)) {
      code = code
        .replace(
          /\s(width|height)="[^"]*"/gi,
          ''
        )
        .replace(
          /^<svg\b/i,
          `<svg width="${size}" height="${size}" ` +
          `style="display:block;overflow:visible"`
        );

      return code;
    }

    return `
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 124 124"
        width="${size}"
        height="${size}"
        fill="none"
        style="display:block;overflow:visible"
      >
        ${code}
      </svg>
    `;
  }

  highlightPath(ids = []) {
    const idSet = new Set(ids);

    this.layers.links
      .selectAll('path')
      .classed(
        'highlight',
        d => idSet.has(d.target.id)
      );
  }

  clearHighlight() {
    this.layers.links
      .selectAll('path')
      .classed(
        'highlight',
        false
      );
  }

  get width() {
    return Layout.centerX * 2;
  }

  set width(value) {
    // Совместимость со старым кодом.
  }

  get height() {
    return Layout.centerY * 2;
  }

  set height(value) {
    // Совместимость со старым кодом.
  }
}