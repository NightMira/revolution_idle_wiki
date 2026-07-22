// layout.js
const Layout = {

    centerX: 800,
    centerY: 500,

    firstRadius: 160,
    orbitSpacing: 175,

    calculate(nodes) {

        const orbitMap = this.groupByOrbit(nodes);
        const links = [];
        const orbits = [];

        Object.keys(orbitMap)
        .sort((a, b) => {
            const orbitA = orbitMap[a][0]?.orbit;
            const orbitB = orbitMap[b][0]?.orbit;
            return (orbitA?.order || 0) - (orbitB?.order || 0);
        })
        .forEach((level, index) => {

            const orbitNodes = orbitMap[level];
            const orbitObj = orbitNodes[0]?.orbit; // объект орбиты

            if (orbitObj && orbitObj.order === 0) {
                // Стартовая орбита (order = 0)
                if (orbitNodes.length > 0) {
                    orbitNodes[0].x = this.centerX;
                    orbitNodes[0].y = this.centerY;
                    orbitNodes[0].radius = 0;
                }
            } else {
                const radius = this.firstRadius + (index - (orbitObj?.order === 0 ? 1 : 0)) * this.orbitSpacing;
                this.placeOrbit(orbitNodes, radius);
            }

            orbits.push({
                level: Number(level),
                radius: orbitNodes[0]?.radius || 0
            });

        });

        // Связи
        nodes.forEach(node => {
            if (node.parent) {
                const parent = nodes.find(n => n.id === node.parent);
                if (parent) {
                    links.push({ source: parent, target: node });
                }
            }
        });

        return { nodes, links, orbits };
    },

    groupByOrbit(nodes) {
        const map = {};
        nodes.forEach(node => {
            // orbit теперь объект
            const level = node.orbit ? node.orbit.id : 0;
            if (!map[level]) map[level] = [];
            map[level].push(node);
        });
        return map;
    },

    placeOrbit(nodes, radius) {
        const angleStep = (Math.PI * 2) / nodes.length;
        nodes.forEach((node, i) => {
            const angle = i * angleStep - Math.PI / 2;
            node.x = this.centerX + Math.cos(angle) * radius;
            node.y = this.centerY + Math.sin(angle) * radius;
            node.radius = radius;
            node.angle = angle;
        });
    },

    createBezier(source, target) {
        if (source.radius != target.radius) {
            return `M ${source.x} ${source.y} L ${target.x} ${target.y}`;
        }

        const midAngle = (source.angle + target.angle) / 2;
        const radius = (source.radius + target.radius) / 2;

        const cx = this.centerX;
        const cy = this.centerY;

        const startX = cx + Math.cos(source.angle) * source.radius;
        const startY = cy + Math.sin(source.angle) * source.radius;

        const endX = cx + Math.cos(target.angle) * target.radius;
        const endY = cy + Math.sin(target.angle) * target.radius;

        const controlX = cx + Math.cos(midAngle) * (radius * 1.04);
        const controlY = cy + Math.sin(midAngle) * (radius * 1.04);

        return `M ${startX} ${startY} Q ${controlX} ${controlY} ${endX} ${endY}`;
    }

};

window.Layout = Layout;