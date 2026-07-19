// Layout Calculator for Concentric Orbits

const Layout = {
    radiusStep: 120,
    angleOffset: 0,

    calculatePositions(nodes) {
        const levels = this.groupByOrbit(nodes);
        let currentRadius = 100;

        Object.keys(levels).forEach((orbitLevel, index) => {
            const orbitNodes = levels[orbitLevel];
            const angleStep = (2 * Math.PI) / orbitNodes.length;

            orbitNodes.forEach((node, i) => {
                const angle = i * angleStep + this.angleOffset;
                node.x = Math.cos(angle) * currentRadius + 800; // center X
                node.y = Math.sin(angle) * currentRadius + 450; // center Y
                node.angle = angle;
            });

            currentRadius += this.radiusStep;
        });

        return nodes;
    },

    groupByOrbit(nodes) {
        const groups = {};
        nodes.forEach(node => {
            const level = node.orbit || 0;
            if (!groups[level]) groups[level] = [];
            groups[level].push(node);
        });
        return groups;
    },

    // Соединения (Bezier)
    getLinkPath(parent, child) {
        if (!parent || !child) return '';
        const dx = child.x - parent.x;
        const dy = child.y - parent.y;
        return `M ${parent.x} ${parent.y} Q ${parent.x + dx*0.5} ${parent.y + dy*0.3} ${child.x} ${child.y}`;
    }
};

window.Layout = Layout;