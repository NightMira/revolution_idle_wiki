// tree.js
// Revolution Idle Wiki
// Main Application Controller

const Tree = {

    nodes: [],
    links: [],
    orbits: [],

    nodeMap: new Map(),

    initialized: false,

    //--------------------------------------------------
    // Запуск приложения
    //--------------------------------------------------

    async init() {

        try {

            Renderer.init("#tree-svg");

            Controls.init("#tree-svg");

            GuidePanel.init();

            await this.loadTree();

            this.registerEvents();

            this.initialized = true;

            console.log("Tree initialized");

        }

        catch (error) {

            console.error(error);

            this.showError(error);

        }

    },

    //--------------------------------------------------
    // Загрузка дерева
    //--------------------------------------------------

    async loadTree() {

        const raw = await API.getTree();
        console.log("Raw ", raw);

        const tree = Layout.calculate(raw);
        console.log("Tree ", tree);

        this.nodes = tree.nodes;
        this.links = tree.links;
        this.orbits = tree.orbits;

        this.nodeMap = new Map(
            this.nodes.map(node => [
                node.id,
                node
            ])
        );

        Renderer.render(tree);

        Controls.fit(this.nodes);

    },

    //--------------------------------------------------
    // Перерисовка
    //--------------------------------------------------

    redraw() {

        Renderer.render({

            nodes: this.nodes,

            links: this.links,

            orbits: this.orbits

        });

    },

    //--------------------------------------------------
    // Получить ноду
    //--------------------------------------------------

    getNode(id) {

        return this.nodeMap.get(id);

    },

    //--------------------------------------------------
    // Выделить ноду
    //--------------------------------------------------

    select(id) {

        const node =
            this.getNode(id);

        if (!node)
            return;

        Selection.selectNode(node);

    },

    //--------------------------------------------------
    // Обновить дерево
    //--------------------------------------------------

    async reload() {

        await this.loadTree();

    },

    //--------------------------------------------------
    // Поиск
    //--------------------------------------------------

    async search(query) {

        if (!query.trim()) {

            Animations.clearSearch();

            return;

        }

        const results =
            await API.search(query);

        const ids =
            results.map(r => r.id);

        Animations.search(ids);

        if (results.length) {

            const node =
                this.getNode(results[0].id);

            Controls.centerOn(node);

        }

    },

    //--------------------------------------------------
    // Регистрация событий
    //--------------------------------------------------

    registerEvents() {

        const input =
            document.getElementById(
                "global-search"
            );

        if (input) {

            input.addEventListener(

                "input",

                Utils.debounce(event => {

                    this.search(
                        event.target.value
                    );

                }, 300)

            );

        }

        document.addEventListener(

            "keydown",

            event => {

                if (event.key === "Escape") {

                    GuidePanel.close();

                }

            }

        );

    },

    //--------------------------------------------------
    // Ошибка
    //--------------------------------------------------

    showError(error) {

        console.error(error);

        const svg =
            document.getElementById(
                "tree-svg"
            );

        if (!svg)
            return;

        svg.outerHTML = `

<div class="tree-error">

<h2>

Ошибка загрузки дерева

</h2>

<p>

${error.message}

</p>

</div>

`;

    }

};

window.Tree = Tree;

document.addEventListener(

    "DOMContentLoaded",

    () => Tree.init()

);