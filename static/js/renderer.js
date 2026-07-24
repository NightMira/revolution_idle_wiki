// renderer.js
// Revolution Idle Wiki
// D3 Renderer

const Renderer = {

    svg: null,
    viewport: null,

    layers: {},

    width: 1600,
    height: 1000,

    init(selector = "#tree-svg") {

        this.svg = d3.select(selector);

        this.svg.selectAll("*").remove();

        this.viewport = this.svg
            .append("g")
            .attr("id", "viewport");

        this.layers.orbits = this.viewport
            .append("g")
            .attr("id", "orbits");

        this.layers.links = this.viewport
            .append("g")
            .attr("id", "links");

        this.layers.nodes = this.viewport
            .append("g")
            .attr("id", "nodes");

        this.layers.labels = this.viewport
            .append("g")
            .attr("id", "labels");
    },

    render(data) {

        const nodes = data.nodes;
        const links = data.links;
        const orbits = data.orbits;

        this.drawOrbits(orbits);
        this.drawLinks(links);
        this.drawNodes(nodes);
        // this.drawLabels(nodes);

        if (window.Animations) {
            Animations.animateEntrance();
        }
    },

    drawOrbits(orbits) {

        const circles = this.layers.orbits
            .selectAll("circle")
            .data(orbits, d => d.id);

        circles.exit().remove();

        circles
            .transition()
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

    },

    drawLinks(links) {

        const path = this.layers.links
            .selectAll("path")
            .data(links, d => d.id);

        path.exit().remove();

        path
            .transition()
            .duration(400)
            .attr("d", d => Layout.createBezier(d.source, d.target));

        path.enter()
            .append("path")
            .attr("class", "tree-link")
            .attr("fill", "none")
            .attr("stroke", "#555")
            .attr("stroke-width", 2)
            .attr("opacity", 0)
            .attr("d", d => Layout.createBezier(d.source, d.target))
            .transition()
            .duration(500)
            .attr("opacity", 1);

    },

        drawNodes(nodes) {
        const nodeGroups = this.layers.nodes
            .selectAll("foreignObject.node")
            .data(nodes, d => d.id);

        nodeGroups.exit().remove();

        const enterGroups = nodeGroups.enter()
            .append("foreignObject")
            .attr("class", "node")
            .attr("data-id", d => d.id)
            .attr("x", d => d.x - 64)
            .attr("y", d => d.y - 64)
            .attr("width", 84)
            .attr("height", 84);

        // SVG-иконка + HTML
        enterGroups.append("xhtml:div")
            .attr("class", d => `node-icon node-${d.category.name || 'default'} node-${d.status || 'available'}`)
            .html(d => `
                ${d.icon ? d.icon.svg_code : '<svg>⭐</svg>'}

            `);

        // Текст
        // enterGroups.append("text")
        //     .attr("y", 48)
        //     .attr("text-anchor", "middle")
        //     .attr("fill", "#ddd")
        //     .attr("font-size", 12.5)
        //     .text(d => d.title.length > 14 ? d.title.substring(0, 14) + "..." : d.title);

        // Hover & Click
        enterGroups
            .on("mouseenter", function() {
                d3.select(this).select("circle")
                    .transition()
                    .duration(150)
                    .attr("r", 38);
            })
            .on("mouseleave", function() {
                d3.select(this).select("circle")
                    .transition()
                    .duration(150)
                    .attr("r", 32);
            })
            .on("click", (event, node) => {
                Selection.selectNode(node);
            });

        // Update
        nodeGroups.merge(enterGroups)
            .transition()
            .duration(400)
            // .attr("transform", d => `translate(${d.x}, ${d.y})`);
            //     nodeGroups.merge(enter)
            .attr("x", d => d.x - 45)
            .attr("y", d => d.y - 45);

    },

    drawLabels(nodes) {

        const labels = this.layers.labels
            .selectAll("text")
            .data(nodes, d => d.id);

        labels.exit().remove();

        labels
            .transition()
            .duration(300)
            .attr("x", d => d.x)
            .attr("y", d => d.y + 52);

        labels.enter()
            .append("text")
            .attr("class", "node-label")
            .attr("text-anchor", "middle")
            .attr("fill", "#ddd")
            .attr("font-size", 13)
            .attr("x", d => d.x)
            .attr("y", d => d.y + 52)
            .text(d => d.title);

    },

    nodeColor(node) {

        switch (node.status) {

            case "completed":
                return "#22c55e";

            case "current":
                return "#f59e0b";

            case "available":
                return "#2563eb";

            default:
                return "#1a1a2e";

        }

    },

    highlightPath(ids) {

        this.layers.links
            .selectAll("path")
            .classed("highlight", d => ids.includes(d.target.id));

    },

    focusNode(node) {

        const transform = d3.zoomIdentity
            .translate(
                this.width / 2 - node.x,
                this.height / 2 - node.y
            )
            .scale(1.4);

        this.svg
            .transition()
            .duration(600)
            .call(
                Controls.zoom.transform,
                transform
            );

    }

};

window.Renderer = Renderer;