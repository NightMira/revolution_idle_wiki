
export const Layout = {
  centerX: 800,
  centerY: 500,

  firstRadius: 160,
  orbitSpacing: 175,

  projections: {
    main: {
      scaleX: 1,
      scaleY: 0.7,
    },

    mini: {
      scaleX: 0.5,
      scaleY: 0.35,
    },
  },

  calculate(nodes) {
    if (!Array.isArray(nodes)) {
      throw new TypeError(
        'Layout.calculate: nodes должен быть массивом.'
      );
    }

    const orbitMap = this.groupByOrbit(nodes);

    const entries = Object.entries(orbitMap).sort(
      ([keyA, nodesA], [keyB, nodesB]) => {
        const orderA = this.getOrbitOrder(nodesA[0], keyA);
        const orderB = this.getOrbitOrder(nodesB[0], keyB);

        return orderA - orderB ||
          String(keyA).localeCompare(String(keyB));
      }
    );

    const orbits = [];
    const links = [];

    entries.forEach(([key, orbitNodes]) => {
      if (!orbitNodes.length) return;

      const orbit = orbitNodes[0]?.orbit ?? null;
      const order = this.getOrbitOrder(orbitNodes[0], key);

      if (order === 0) {
        this.placeCenterOrbit(orbitNodes);
      } else {
        const radius =
          this.firstRadius +
          Math.max(0, order - 1) * this.orbitSpacing;

        this.placeOrbit(orbitNodes, radius);
      }

      orbits.push({
        id: orbit?.id ?? key,
        level: order,
        radius: orbitNodes[0]?.radius ?? 0,
      });

      links.push(...this.createOrbitLinks(orbitNodes));
    });

    return { nodes, links, orbits };
  },

  getOrbitOrder(node, fallbackKey) {
    const order = node?.orbit?.order;

    if (order !== null && order !== undefined) {
      const value = Number(order);

      if (Number.isFinite(value)) return value;
    }

    const fallback = Number(fallbackKey);

    return Number.isFinite(fallback) ? fallback : 0;
  },

  groupByOrbit(nodes) {
    return nodes.reduce((groups, node) => {
      const orbitId =
        node.orbit?.id ??
        node.orbit_id ??
        0;

      const key = String(orbitId);

      if (!groups[key]) groups[key] = [];

      groups[key].push(node);

      return groups;
    }, {});
  },

  placeCenterOrbit(nodes) {
    if (!nodes.length) return;

    if (nodes.length === 1) {
      const node = nodes[0];

      node.x = this.centerX;
      node.y = this.centerY;
      node.radius = 0;
      node.angle = undefined;

      return;
    }

    const radius = Math.max(
      55,
      Math.min(90, nodes.length * 12)
    );

    this.placeOrbit(nodes, radius);
  },

  placeOrbit(nodes, radius) {
    if (!nodes.length) return;

    const step = (Math.PI * 2) / nodes.length;

    nodes.forEach((node, index) => {
      const angle = index * step - Math.PI / 2;

      node.x = this.centerX + Math.cos(angle) * radius;
      node.y = this.centerY + Math.sin(angle) * radius;
      node.radius = radius;
      node.angle = angle;
    });
  },

  getNodeColor(node) {
    if (node?.status === 'locked') {
      return '#555555';
    }

    const color =
      node?.category?.color ??
      node?.category_color;

    return typeof color === 'string' && color.trim()
      ? color
      : '#888888';
  },

  createOrbitLinks(nodes) {
    if (nodes.length < 2) return [];

    const sorted = [...nodes].sort(
      (a, b) => (a.angle ?? 0) - (b.angle ?? 0)
    );

    // Для двух узлов достаточно одной линии.
    const count = sorted.length === 2
      ? 1
      : sorted.length;

    const links = [];

    for (let index = 0; index < count; index++) {
      const source = sorted[index];
      const target = sorted[(index + 1) % sorted.length];

      links.push({
        id: `${source.id}-${target.id}`,
        source,
        target,
        color: this.getNodeColor(source),
      });
    }

    return links;
  },

  getNodePosition(node, projection = this.projections.main) {
    const dx = node.x - this.centerX;
    const dy = node.y - this.centerY;

    return {
      x: this.centerX + dx * projection.scaleX,
      y: this.centerY + dy * projection.scaleY,
    };
  },

  getProjectedPositions(nodes, projection = this.projections.main) {
    return nodes.map((node) => ({
      node,
      ...this.getNodePosition(node, projection),
    }));
  },

  getHexPoints(size) {
    const points = [];

    for (let index = 0; index < 6; index++) {
      const angle = Math.PI / 6 + index * Math.PI / 3;

      const x = Math.cos(angle) * size;
      const y = Math.sin(angle) * size;

      points.push(`${x.toFixed(2)},${y.toFixed(2)}`);
    }

    return points.join(' ');
  },

  createBezier(source, target, projection = this.projections.main) {
    const start = this.getNodePosition(source, projection);
    const end = this.getNodePosition(target, projection);

    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const distance = Math.hypot(dx, dy);

    if (distance < 0.001) {
      return `M ${start.x} ${start.y}`;
    }

    const midX = (start.x + end.x) / 2;
    const midY = (start.y + end.y) / 2;

    const normalX = -dy / distance;
    const normalY = dx / distance;

    const centerDX = midX - this.centerX;
    const centerDY = midY - this.centerY;

    const dot =
      normalX * centerDX +
      normalY * centerDY;

    const direction = dot < 0 ? -1 : 1;

    const curve = Math.max(
      12,
      Math.min(70, distance * 0.12)
    );

    const controlX = midX + normalX * curve * direction;
    const controlY = midY + normalY * curve * direction;

    return (
      `M ${start.x} ${start.y} ` +
      `Q ${controlX} ${controlY} ${end.x} ${end.y}`
    );
  },
};
