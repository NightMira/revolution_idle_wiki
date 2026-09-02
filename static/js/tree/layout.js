export const Layout = {
  centerX: 800,
  centerY: 500,

  // Радиус первой внешней орбиты
  firstRadius: 160,

  // Расстояние между орбитами
  orbitSpacing: 175,

  /**
   * Расположение всех нод по орбитам.
   *
   * ВАЖНО:
   * parent здесь не используется.
   * Связи создаются ТОЛЬКО между нодами одной орбиты.
   */
  calculate(nodes) {
    const tiltY = 0.7;
    const orbitMap = this.groupByOrbit(nodes);

    nodes.forEach(node => {
        if (node.x !== undefined && node.y !== undefined) {
            node.y = this.centerY + (node.y - this.centerY) * tiltY;
        }
    });

    const links = [];
    const orbits = [];

    const orbitEntries = Object.entries(orbitMap)
      .map(([id, orbitNodes]) => ({
        id,
        nodes: orbitNodes,
        orbit: orbitNodes[0]?.orbit || null,
      }))
      .sort((a, b) => {
        const orderA = a.orbit?.order ?? 0;
        const orderB = b.orbit?.order ?? 0;

        return orderA - orderB;
      });

    orbitEntries.forEach((entry, index) => {
      const orbitNodes = entry.nodes;
      const orbit = entry.orbit;

      /*
       * Орбита с order === 0 считается центральной.
       *
       * Если центральных нод несколько, первая становится
       * центральной, остальные будут распределены вокруг неё
       * как обычные ноды этой орбиты.
       */
      if (orbit?.order === 0) {
        this.placeCenterOrbit(orbitNodes);

        orbits.push({
          id: orbit?.id ?? Number(entry.id),
          level: orbit?.order ?? 0,
          radius: 0,
        });

        return;
      }

      const radius =
        this.firstRadius +
        (index - 1) * this.orbitSpacing;

      this.placeOrbit(orbitNodes, radius);

      orbits.push({
        id: orbit?.id ?? Number(entry.id),
        level: orbit?.order ?? index,
        radius,
      });

      /*
       * Связи создаются только внутри этой орбиты.
       */
      links.push(...this.createOrbitLinks(orbitNodes));
    });

    return {
      nodes,
      links,
      orbits,
    };
  },

  /**
   * Группировка нод по орбите.
   */
  groupByOrbit(nodes) {
    const map = {};

    nodes.forEach(node => {
      const orbitId = node.orbit?.id ?? 0;

      if (!map[orbitId]) {
        map[orbitId] = [];
      }

      map[orbitId].push(node);
    });

    return map;
  },

  /**
   * Центральная орбита.
   *
   * Если там одна нода — она находится в центре.
   * Если несколько — первая в центре, остальные распределяются
   * по маленькой окружности вокруг центра.
   */
  placeCenterOrbit(nodes) {
    if (!nodes.length) {
      return;
    }

    if (nodes.length === 1) {
      const node = nodes[0];

      node.x = this.centerX;
      node.y = this.centerY;
      node.radius = 0;
      node.angle = 0;

      return;
    }

    /*
     * На случай, если в центральной орбите несколько нод.
     */
    const radius = this.firstRadius * 0.55;

    this.placeOrbit(nodes, radius);
  },

  /**
   * Равномерное размещение нод на окружности.
   */
  placeOrbit(nodes, radius) {
    if (!nodes.length) {
      return;
    }

    const angleStep = (Math.PI * 2) / nodes.length;

    nodes.forEach((node, index) => {
      const angle =
        index * angleStep -
        Math.PI / 2;

      node.x =
        this.centerX +
        Math.cos(angle) * radius;

      node.y =
        this.centerY +
        Math.sin(angle) * radius;

      node.radius = radius;
      node.angle = angle;
    });
  },

  /**
   * Создаёт связи ТОЛЬКО внутри одной орбиты.
   *
   * Каждая нода соединяется со следующей.
   * Последняя соединяется с первой, поэтому получается
   * замкнутое кольцо.
   */
  createOrbitLinks(nodes) {
    if (nodes.length < 2) {
      return [];
    }

    const links = [];

    for (let i = 0; i < nodes.length; i++) {
      const source = nodes[i];
      const target = nodes[(i + 1) % nodes.length];

      links.push({
        id: `orbit-${source.id}-${target.id}`,
        source,
        target,
      });
    }

    return links;
  },

  /**
   * Создание дуги между двумя нодами одной орбиты.
   *
   * Дуга идёт вдоль окружности, а не через центр.
   */
  createBezier(source, target) {
    if (
      source.radius === 0 ||
      target.radius === 0
    ) {
      return `M ${source.x} ${source.y} L ${target.x} ${target.y}`;
    }

    if (source.radius !== target.radius) {
      return `M ${source.x} ${source.y} L ${target.x} ${target.y}`;
    }

    const cx = this.centerX;
    const cy = this.centerY;
    const radius = source.radius;

    let startAngle = source.angle;
    let endAngle = target.angle;

    /*
     * Нормализуем разницу углов, чтобы выбирать
     * кратчайшую дугу.
     */
    let delta = endAngle - startAngle;

    while (delta > Math.PI) {
      delta -= Math.PI * 2;
    }

    while (delta < -Math.PI) {
      delta += Math.PI * 2;
    }

    endAngle = startAngle + delta;

    const startX =
      cx + Math.cos(startAngle) * radius;

    const startY =
      cy + Math.sin(startAngle) * radius;

    const endX =
      cx + Math.cos(endAngle) * radius;

    const endY =
      cy + Math.sin(endAngle) * radius;

    const largeArcFlag =
      Math.abs(delta) > Math.PI ? 1 : 0;

    const sweepFlag =
      delta >= 0 ? 1 : 0;

    return [
      `M ${startX} ${startY}`,
      `A ${radius} ${radius} 0`,
      `${largeArcFlag} ${sweepFlag}`,
      `${endX} ${endY}`,
    ].join(" ");
  },
};