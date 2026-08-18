// static/js/tree/renderer.js
import { Layout } from './layout.js';
import { Animations } from './animations.js';

export class Renderer {
  constructor(svgElement) {
    this.svg = d3.select(svgElement);
    this.svg.selectAll("*").remove();
    this.viewport = this.svg.append("g").attr("id", "viewport");
    this.layers = {
      orbits: this.viewport.append("g").attr("id", "orbits"),
      links: this.viewport.append("g").attr("id", "links"),
      nodes: this.viewport.append("g").attr("id", "nodes"),
      labels: this.viewport.append("g").attr("id", "labels"),
    };

    // Обработчик правого клика по фону
    this.svg.on('contextmenu', (event) => {
      if (!event.target.closest('.node')) {
        event.preventDefault();
        if (this.onBackgroundContextMenu) {
          this.onBackgroundContextMenu(event.clientX, event.clientY);
        }
      }
    });
  }

  render(data) {
    this.drawOrbits(data.orbits);
    this.drawLinks(data.links);
    this.drawNodes(data.nodes);
    Animations.animateEntrance(this.svg);
  }

  drawOrbits(orbits) {
    const circles = this.layers.orbits
      .selectAll("circle")
      .data(orbits, d => d.id);

    circles.exit().remove();

    circles.transition()
      .duration(500)
      .attr("r", d => d.radius);

    circles.enter()
      .append("circle")
      .attr("cx", this.width / 2)
      .attr("cy", this.height / 2)
      .attr("r", 0)
      .attr("fill", "none")
      .attr("stroke", "#2a2a40")
      .attr("stroke-width", 2)
      .attr("stroke-dasharray", "8 8")
      .transition()
      .duration(700)
      .attr("r", d => d.radius);
  }

  drawLinks(links) {
    const path = this.layers.links
      .selectAll("path")
      .data(links, d => d.id);

    path.exit().remove();

    path.transition()
      .duration(400)
      .attr("d", d => Layout.createBezier(d.source, d.target));

    path.enter()
      .append("path")
      .attr("fill", "none")
      .attr("stroke", "#555")
      .attr("stroke-width", 2)
      .attr("opacity", 0)
      .attr("d", d => Layout.createBezier(d.source, d.target))
      .transition()
      .duration(500)
      .attr("opacity", 1);
  }

  drawNodes(nodes) {
    const nodeGroups = this.layers.nodes
      .selectAll("foreignObject.node")
      .data(nodes, d => d.id);

    nodeGroups.exit().remove();

    // Обновляем класс и координаты существующих нод
    nodeGroups
      .attr("class", d => `node ${d.is_published ? '' : 'node-unpublished'}`)
      .attr("x", d => d.x - 45)
      .attr("y", d => d.y - 45);

    // Обновляем внутренний div.node-icon: классы и содержимое с обёрткой SVG
    nodeGroups.select("div.node-icon")
      .attr("class", d => {
        const cat = d.category?.name || 'default';
        const status = d.status || 'available';
        return `node-icon node-${cat} node-${status}`;
      })
      .html(d => d.icon ? this._wrapIcon(d.icon.svg_code, d.icon.id) : '⭐');

    // Новые ноды
    const enterGroups = nodeGroups.enter()
      .append("foreignObject")
      .attr("class", d => `node ${d.is_published ? '' : 'node-unpublished'}`)
      .attr("data-id", d => d.id)
      .attr("x", d => d.x - 45)
      .attr("y", d => d.y - 45)
      .attr("width", 90)
      .attr("height", 90);

    enterGroups.append("xhtml:div")
      .attr("class", d => {
        const cat = d.category?.name || 'default';
        const status = d.status || 'available';
        return `node-icon node-${cat} node-${status}`;
      })
      .html(d => d.icon
        ? this._wrapIcon(d.icon.svg_code, d.icon.id)
        : '⭐'
      );

    // Обработчики
    enterGroups
      .on("mouseenter", function () {
        d3.select(this).select("div.node-icon").classed("hover", true);
      })
      .on("mouseleave", function () {
        d3.select(this).select("div.node-icon").classed("hover", false);
      })
      .on("click", (event, node) => {
        event.stopPropagation();
        if (this.onNodeClick) this.onNodeClick(node);
      })
      .on('contextmenu', (event, node) => {
        event.preventDefault();
        if (this.onNodeContextMenu) {
          this.onNodeContextMenu(node, event.clientX, event.clientY);
        }
      });

    // Плавное обновление позиций
    nodeGroups.merge(enterGroups)
      .transition()
      .duration(400)
      .attr("x", d => d.x - 45)
      .attr("y", d => d.y - 45);
}

  _wrapIcon(svgCode, iconId = '', size = 64) {
    if (!svgCode) return '⭐';

    const prefix = `i${iconId || Math.random().toString(36).slice(2, 9)}_`;

    const uniquify = (code) => {
      let c = code.replace(/\bid="([^"]+)"/g, (_, id) => `id="${prefix}${id}"`);
      c = c.replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${prefix}${id})`);
      c = c.replace(/(href|xlink:href)="#([^"]+)"/g, (_, attr, id) => `${attr}="#${prefix}${id}"`);
      return c;
    };

    let code = uniquify(svgCode.trim());

    // Уже полный документ
    if (/^<svg\b/i.test(code)) {
      code = code
        .replace(/\s(width|height)="[^"]*"/gi, '')
        .replace(
          /<svg\b/i,
          `<svg width="${size}" height="${size}" style="display:block;overflow:visible"`
        );
      return code;
    }

    // Legacy: только inner content
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 124 124" width="${size}" height="${size}" fill="none" style="display:block;overflow:visible">${code}</svg>`;
  }

  highlightPath(ids) {
    this.layers.links.selectAll("path")
      .classed("highlight", d => ids.includes(d.target.id));
  }

  clearHighlight() {
    this.layers.links.selectAll("path").classed("highlight", false);
  }

  width = 1600;
  height = 1000;
}