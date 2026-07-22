// guide.js
// Guide Panel & Guide Modal

const GuidePanel = {

    panel: null,
    modal: null,
    cache: new Map(),
    currentNode: null,

    init() {

        this.panel = document.querySelector(".guide-panel");

        this.createModal();

    },

    createModal() {

        if (document.getElementById("guide-modal")) {
            this.modal = document.getElementById("guide-modal");
            return;
        }

        this.modal = document.createElement("div");
        this.modal.id = "guide-modal";

        this.modal.innerHTML = `
            <div class="guide-modal-window">

                <div class="guide-modal-header">

                    <h2 id="guide-modal-title"></h2>

                    <button class="guide-close">
                        ✕
                    </button>

                </div>

                <div id="guide-modal-content"></div>

            </div>
        `;

        document.body.appendChild(this.modal);

        this.modal
            .querySelector(".guide-close")
            .addEventListener("click", () => this.close());

        this.modal.addEventListener("click", (e) => {

            if (e.target === this.modal)
                this.close();

        });

        document.addEventListener("keydown", (e) => {

            if (
                e.key === "Escape" &&
                this.modal.classList.contains("open")
            ) {
                this.close();
            }

        });

    },

    show(node) {

        this.currentNode = node;
        console.log("GuidePanel.show", node);

        document.getElementById("node-title").textContent =
            node.title || "Без названия";

        document.getElementById("node-desc").innerHTML =
            node.short_description || "Описание отсутствует.";

        const fullBtn = document.getElementById("full-guide-btn");

        if (fullBtn) {

            fullBtn.disabled = false;

            fullBtn.onclick = () => this.open(node);

        }
        this.updateCompleteButton(node);

        this.panel.classList.add("visible");

    },

    updateCompleteButton(node) {
        let completeBtn = document.getElementById("complete-btn");

        if (!completeBtn) {
            completeBtn = document.createElement("button");
            completeBtn.id = "complete-btn";
            completeBtn.className = "complete-btn";
            this.panel.appendChild(completeBtn);
        }

        const isCompleted = node.status === 'completed';

        completeBtn.textContent = isCompleted ? "✓ Завершено" : "Завершить";
        completeBtn.disabled = isCompleted;
        completeBtn.style.pointerEvents = isCompleted ? "none" : "auto";

        completeBtn.classList.toggle("completed", isCompleted);

        completeBtn.onclick = () => this.completeNode(node);
    },

    async completeNode(node) {
        // TODO: отправить на бэкенд
        node.status = 'completed';

        // Обновляем класс ноды на карте
        const nodeEl = document.querySelector(`.node[data-id="${node.id}"]`);
        console.log("nodeEl", nodeEl);
        if (nodeEl) {
            const innerDiv = nodeEl.querySelector('.icon-link');
            console.log("innerDiv", innerDiv);
            if (innerDiv) {
                innerDiv.classList.remove('node-current', 'node-available');
                innerDiv.classList.add('node-completed');
            }
        }

        this.updateCompleteButton(node);
    },

    hide() {

        this.panel.classList.remove("visible");

    },

    async open(node = this.currentNode) {

        if (!node)
            return;

        document.getElementById(
            "guide-modal-title"
        ).textContent = node.title;

        const container =
            document.getElementById(
                "guide-modal-content"
            );

        container.innerHTML = `
            <div class="guide-loading">
                Загрузка...
            </div>
        `;

        try {

            let data;

            if (this.cache.has(node.slug)) {

                data = this.cache.get(node.slug);

            } else {

                data = await API.getNode(node.slug);

                this.cache.set(node.slug, data);

            }

            if (data.full_guide) {

                const html =
                    await fetch(data.full_guide)
                        .then(r => r.text());

                container.innerHTML = html;

            } else {

                container.innerHTML = `
                    <p>
                        Полный гайд пока не добавлен.
                    </p>
                `;

            }

        }
        catch (error) {

            console.error(error);

            container.innerHTML = `
                <p>
                    Ошибка загрузки гайда.
                </p>
            `;

        }

        this.modal.classList.add("open");

    },

    close() {

        this.modal.classList.remove("open");

    }

};

window.GuidePanel = GuidePanel;