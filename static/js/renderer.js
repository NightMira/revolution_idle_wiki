// SVG Renderer for Revolution Idle Wiki Tree

const Renderer = {
    svg: null,
    ns: "http://www.w3.org/2000/svg",

    init(svgElement) {
        this.svg = svgElement;
        this.clear();
    },

    clear() {
        while (this.svg.firstChild) {
            this.svg.removeChild(this.svg.firstChild);
        }
    },

    // Основная отрисовка дерева
    renderTree(nodes) {
        this.clear();

        const gLinks = this.createGroup('links');
        const gOrbits = this.createGroup('orbits');
        const gNodes = this.createGroup('nodes');

        this.svg.appendChild(gLinks);
        this.svg.appendChild(gOrbits);
        this.svg.appendChild(gNodes);

        // Здесь будет логика расчёта орбит и координат
        nodes.forEach(node => {
            this.drawNode(gNodes, node);
        });
    },

    createGroup(id) {
        const g = document.createElementNS(this.ns, 'g');
        g.setAttribute('id', id);
        return g;
    },

    drawNode(parent, node) {
        const circle = document.createElementNS(this.ns, 'circle');
        circle.setAttribute('cx', node.x || 400);
        circle.setAttribute('cy', node.y || 300);
        circle.setAttribute('r', 35);
        circle.setAttribute('fill', '#1a1a2e');
        circle.setAttribute('stroke', '#8a2be2');
        circle.setAttribute('stroke-width', '3');
        circle.setAttribute('class', 'node');
        circle.dataset.id = node.id;

        const text = document.createElementNS(this.ns, 'text');
        text.setAttribute('x', node.x || 400);
        text.setAttribute('y', (node.y || 300) + 50);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('fill', '#e0e0ff');
        text.textContent = node.title;

        parent.appendChild(circle);
        parent.appendChild(text);

        // Клик по ноде
        circle.addEventListener('click', () => {
            window.selectNode(node);
        });
    }
};

// Экспорт
window.Renderer = Renderer;