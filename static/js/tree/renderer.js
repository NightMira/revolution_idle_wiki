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
	this.svg.on('contextmenu', (event) => {
	// если клик не на ноде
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
    circles.transition().duration(500).attr("r", d => d.radius);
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
    const path = this.layers.links.selectAll("path").data(links, d => d.id);
    path.exit().remove();
    path.transition().duration(400).attr("d", d => Layout.createBezier(d.source, d.target));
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

    nodeGroups
        .attr("class", d => `node ${d.is_published ? '' : 'node-unpublished'}`);

    const enterGroups = nodeGroups.enter()
      .append("foreignObject")
      .attr("class", d => `node ${d.is_published ? '' : 'node-unpublished'}`)
      .attr("data-id", d => d.id)
      .attr("x", d => d.x - 64)
      .attr("y", d => d.y - 64)
      .attr("width", 84)
      .attr("height", 84);

    enterGroups.append("xhtml:div")
      .attr("class", d => `node-icon node-${d.category?.name || 'default'} node-${d.status || 'available'}`)
      .html(d => d.icon ? d.icon.svg_code : '<svg>⭐</svg>');

    enterGroups
      .on("mouseenter", function () {
        d3.select(this).select(".node-icon").classed("hover", true);
      })
      .on("mouseleave", function () {
        d3.select(this).select(".node-icon").classed("hover", false);
      })
      .on("click", (event, node) => {
        event.stopPropagation();
        if (this.onNodeClick) this.onNodeClick(node);
      });

	  enterGroups.on('contextmenu', (event, node) => {
		event.preventDefault();
		if (this.onNodeContextMenu) {
			this.onNodeContextMenu(node, event.clientX, event.clientY);
		}
		});

    nodeGroups.merge(enterGroups)
      .transition()
      .duration(400)
      .attr("x", d => d.x - 45)
      .attr("y", d => d.y - 45);
  }

  highlightPath(ids) {
    this.layers.links.selectAll("path")
      .classed("highlight", d => ids.includes(d.target.id));
  }

  clearHighlight() {
    this.layers.links.selectAll("path").classed("highlight", false);
  }

  // Ширина и высота заданы статически, можно синхронизировать с SVG
  width = 1600;
  height = 1000;
}