// static/js/tree/controls.js
import { Layout } from './layout.js';

export class Controls {
  constructor(svgElement, viewport, projection) {
    this.svg = d3.select(svgElement);
    this.viewport = viewport;
    this.projection = projection;
    this.currentTransform = d3.zoomIdentity;

    this.zoom = d3.zoom()
      .scaleExtent([0.35, 4])
      .filter(event => {
        if (event.type === "mousedown") return event.button === 0;
        if (event.type === "wheel") return true;
        if (event.type === "touchstart") return true;
        return !event.ctrlKey;
      })
      .on("zoom", (event) => {
        this.currentTransform = event.transform;
        this.viewport.attr("transform", event.transform);
      });

    this.svg.call(this.zoom);
  }

  centerOn(node) {
    if (!node) return;
    const pos = Layout.getNodePosition(node, this.projection);
    const transform = d3.zoomIdentity
      .translate(
        this.svg.node().clientWidth / 2 - pos.x * this.currentTransform.k,
        this.svg.node().clientHeight / 2 - pos.y * this.currentTransform.k
      )
      .scale(this.currentTransform.k);
    this.svg.transition().duration(700).call(this.zoom.transform, transform);
  }

  zoomIn() {
    this.svg.transition().duration(250).call(this.zoom.scaleBy, 1.2);
  }

  zoomOut() {
    this.svg.transition().duration(250).call(this.zoom.scaleBy, 0.8);
  }

  fit(nodes) {
    if (!nodes.length) return;
    const positions = nodes.map(n => Layout.getNodePosition(n, this.projection));
    const minX = d3.min(positions, p => p.x);
    const maxX = d3.max(positions, p => p.x);
    const minY = d3.min(positions, p => p.y);
    const maxY = d3.max(positions, p => p.y);
    const width = maxX - minX;
    const height = maxY - minY;

    const svgWidth = this.svg.node().clientWidth;
    const svgHeight = this.svg.node().clientHeight;
    const scale = Math.min(svgWidth / (width + 200), svgHeight / (height + 200));

    const transform = d3.zoomIdentity
      .translate(svgWidth / 2, svgHeight / 2)
      .scale(scale)
      .translate(-(minX + maxX) / 2, -(minY + maxY) / 2);

    this.svg.transition().duration(800).call(this.zoom.transform, transform);
  }

  reset() {
    this.svg.transition().duration(600).call(this.zoom.transform, d3.zoomIdentity);
  }
}