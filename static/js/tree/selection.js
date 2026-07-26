// selection.js
// Revolution Idle Wiki
// Node Selection Manager

const Selection = {

    current: null,

    //----------------------------------------
    // Выбор ноды
    //----------------------------------------

    selectNode(node) {

        if (!node)
            return;

        this.current = node;

        this.clearSelection();

        this.activateNode(node);

        const path =
            this.collectPath(node);

        const ids =
            path.map(n => n.id);

        Renderer.highlightPath(ids);

        Animations.highlightLinks(ids);

        Animations.highlightOrbit(
            node.orbit
        );

        GuidePanel.show(node);

        Controls.centerOn(node);

    },

    //----------------------------------------
    // Подсветить выбранную ноду
    //----------------------------------------

    activateNode(node) {

        const element =
            d3.select(
                `node[data-id="${node.id}"]`
            );
            console.log(element);

        element.classed(
            "active",
            true
        );

        Animations.select(
            element.node()
        );

    },

    //----------------------------------------
    // Очистить выделение
    //----------------------------------------

    clearSelection() {

        d3.selectAll(".node")
            .classed(
                "active",
                false
            );

        d3.selectAll("#links path")
            .classed(
                "highlight",
                false
            );

    },

    //----------------------------------------
    // Построение пути до корня
    //----------------------------------------

    collectPath(node) {

        if (!window.Tree)
            return [node];

        const result = [];

        const map =
            new Map(
                window.Tree.nodes.map(
                    n => [n.id, n]
                )
            );

        let current = node;

        while (current) {

            result.unshift(current);

            current =
                map.get(current.parent);

        }

        return result;

    },

    //----------------------------------------
    // Следующая рекомендуемая нода
    //----------------------------------------

    next(node = this.current) {

        if (!node)
            return null;

        const children =
            window.Tree.nodes.filter(
                n => n.parent === node.id
            );

        if (!children.length)
            return null;

        children.sort(
            (a, b) =>
                a.order - b.order
        );

        return children[0];

    },

    //----------------------------------------
    // Родитель
    //----------------------------------------

    parent(node = this.current) {

        if (!node)
            return null;

        return window.Tree.nodes.find(
            n => n.id === node.parent
        );

    },

    //----------------------------------------
    // Все потомки
    //----------------------------------------

    descendants(node = this.current) {

        const result = [];

        const visit = current => {

            const children =
                window.Tree.nodes.filter(
                    n => n.parent === current.id
                );

            children.forEach(child => {

                result.push(child);

                visit(child);

            });

        };

        visit(node);

        return result;

    },

    //----------------------------------------
    // Выбрать следующую
    //----------------------------------------

    selectNext() {

        const next =
            this.next();

        if (next)
            this.selectNode(next);

    },

    //----------------------------------------
    // Выбрать родителя
    //----------------------------------------

    selectParent() {

        const parent =
            this.parent();

        if (parent)
            this.selectNode(parent);

    },

    //----------------------------------------
    // Сброс
    //----------------------------------------

    clear() {

        this.current = null;

        this.clearSelection();

        GuidePanel.hide();

    }

};

window.Selection = Selection;