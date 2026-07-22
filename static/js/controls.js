// controls.js
// Revolution Idle Wiki
// D3 Zoom & Pan Controller

const Controls = {

    svg: null,
    viewport: null,
    zoom: null,

    minScale: 0.35,
    maxScale: 4,

    currentTransform: d3.zoomIdentity,

    init(svgSelector = "#tree-svg") {

        this.svg = d3.select(svgSelector);

        this.viewport = this.svg.select("#viewport");

        this.createZoom();

        this.attachShortcuts();

    },

    //-----------------------------------------
    // Zoom
    //-----------------------------------------

    createZoom() {

        this.zoom = d3.zoom()

            .scaleExtent([
                this.minScale,
                this.maxScale
            ])

            .filter(event => {

                // ЛКМ
                if (event.type === "mousedown")
                    return event.button === 0;

                // колесо
                if (event.type === "wheel")
                    return true;

                // touch
                if (event.type === "touchstart")
                    return true;

                return !event.ctrlKey;

            })

            .on("zoom", (event) => {

                this.currentTransform = event.transform;

                this.viewport.attr(
                    "transform",
                    event.transform
                );

            });

        this.svg.call(this.zoom);

    },

    //-----------------------------------------
    // Центрирование
    //-----------------------------------------

    centerOn(node) {

        if (!node)
            return;

        const width =
            this.svg.node().clientWidth;

        const height =
            this.svg.node().clientHeight;

        const transform = d3.zoomIdentity
            .translate(
                this.svg.node().clientWidth / 2 - node.x * this.currentTransform.k,
                this.svg.node().clientHeight / 2 - node.y * this.currentTransform.k
            )
            .scale(this.currentTransform.k);

        this.svg
            .transition()
            .duration(700)
            .call(
                this.zoom.transform,
                transform
            );

    },

    //-----------------------------------------
    // Масштаб
    //-----------------------------------------

    zoomIn() {

        this.svg
            .transition()
            .duration(250)
            .call(
                this.zoom.scaleBy,
                1.2
            );

    },

    zoomOut() {

        this.svg
            .transition()
            .duration(250)
            .call(
                this.zoom.scaleBy,
                0.8
            );

    },

    //-----------------------------------------
    // Полный обзор дерева
    //-----------------------------------------

    fit(nodes) {

        if (!nodes.length)
            return;

        const minX = d3.min(nodes, d => d.x);
        const maxX = d3.max(nodes, d => d.x);

        const minY = d3.min(nodes, d => d.y);
        const maxY = d3.max(nodes, d => d.y);

        const width =
            maxX - minX;

        const height =
            maxY - minY;

        const svgWidth =
            this.svg.node().clientWidth;

        const svgHeight =
            this.svg.node().clientHeight;

        const scale =
            Math.min(
                svgWidth / (width + 200),
                svgHeight / (height + 200)
            );

        const transform =
            d3.zoomIdentity

                .translate(
                    svgWidth / 2,
                    svgHeight / 2
                )

                .scale(scale)

                .translate(
                    -(minX + maxX) / 2,
                    -(minY + maxY) / 2
                );

        this.svg
            .transition()
            .duration(800)
            .call(
                this.zoom.transform,
                transform
            );

    },

    //-----------------------------------------
    // Сброс
    //-----------------------------------------

    reset() {

        this.svg
            .transition()
            .duration(600)
            .call(
                this.zoom.transform,
                d3.zoomIdentity
            );

    },

    //-----------------------------------------
    // Горячие клавиши
    //-----------------------------------------

    attachShortcuts() {

        document.addEventListener(
            "keydown",
            (event) => {

                switch (event.key) {

                    case "+":
                    case "=":

                        this.zoomIn();
                        break;

                    case "-":

                        this.zoomOut();
                        break;

                    case "0":

                        this.reset();
                        break;

                    case "f":

                        if (window.Tree?.nodes)
                            this.fit(window.Tree.nodes);

                        break;

                }

            }
        );

    }

};

window.Controls = Controls;