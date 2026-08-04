// static/js/tree/controls.js
export class Controls {
  constructor(svgElement, viewport) {
    this.svg = d3.select(svgElement);
    this.viewport = viewport;
    this.zoom = d3.zoom()
      .scaleExtent([0.35, 4])
      .filter(event => {
        if (event.type === "mousedown") return event.button === 0;
        if (event.type === "wheel") return true;
        if (event.type === "touchstart") return true;
        return !event.ctrlKey;
      })
      .on("zoom", event => {
        this.viewport.attr("transform", event.transform);
        this.currentTransform = event.transform;
      });
    this.currentTransform = d3.zoomIdentity;
    this.svg.call(this.zoom);
    this._attachShortcuts();
  }

  centerOn(node) {
    if (!node) return;
    const k = this.currentTransform.k;
    const transform = d3.zoomIdentity
      .translate(
        this.svg.node().clientWidth / 2 - node.x * k,
        this.svg.node().clientHeight / 2 - node.y * k
      )
      .scale(k);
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
    const minX = d3.min(nodes, d => d.x);
    const maxX = d3.max(nodes, d => d.x);
    const minY = d3.min(nodes, d => d.y);
    const maxY = d3.max(nodes, d => d.y);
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

  _attachShortcuts() {
    document.addEventListener("keydown", event => {
      switch (event.key) {
        case "+":
        case "=":
          this.zoomIn(); break;
        case "-":
          this.zoomOut(); break;
        case "0":
          this.reset(); break;
        case "f":
          if (window.Tree?.nodes) this.fit(window.Tree.nodes); break;
      }
    });
  }
}