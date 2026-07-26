const ProfilePosts = {
    editor: null,
    editingId: null,

    async init(username) {
        this.username = username;
        this.bindEvents();
        await this.loadPosts();
    },

    bindEvents() {
        const createBtn = document.getElementById("create-post-btn");

        if (createBtn) {
            createBtn.addEventListener("click", () => this.openEditor());
        }

        document.addEventListener("click", e => {
            if (e.target.matches(".publish-post")) {
                this.publish();
            }
            if (e.target.matches(".cancel-post")) {
                this.closeEditor();
            }
            if (e.target.matches(".edit-post")) {
                this.edit(e.target.dataset.id);
            }
            if (e.target.matches(".delete-post")) {
                this.remove(e.target.dataset.id);
            }
        });
    },

    //------------------------------------------------------

    async loadPosts() {
        const container =
            document.getElementById("posts-list");

        if (!container)
            return;

        container.innerHTML =
            "<div class='loader'></div>";

        const response =
            await fetch(
                `/api/profile/${this.username}/posts/`
            );

        const posts =
            await response.json();

        container.innerHTML = "";

        posts.forEach(post => {

            container.insertAdjacentHTML(
                "beforeend",
                this.renderPost(post)
            );
        });
    },

    //------------------------------------------------------

    renderPost(post) {

        const canEdit =
            post.author_username === CURRENT_USER ||
            post.target_username === CURRENT_USER ||
            CURRENT_USER_IS_MODERATOR;

        return `

        <article class="post">

            <header class="post-header">

                <div class="post-user">

                    <img
                        class="post-avatar"
                        src="${post.avatar}"
                        alt="">

                    <div class="post-user-info">

                        <div class="post-name">

                            ${post.author}

                        </div>

                        <div class="post-group">

                            ${post.group}

                        </div>

                    </div>

                </div>

                <div class="post-date">

                    ${post.created_at}

                </div>

            </header>

            <div class="post-content">

                ${post.content}

            </div>

            ${
                canEdit
                ?
                `
                <footer class="post-footer">

                    <button
                        class="secondary-btn edit-post"
                        data-id="${post.id}">

                        Редактировать

                    </button>

                    <button
                        class="secondary-btn delete-post"
                        data-id="${post.id}">

                        Удалить

                    </button>

                </footer>
                `
                :
                ""
            }

        </article>

        `;

    },

    //------------------------------------------------------

    async openEditor(content = "") {
        document
            .getElementById("create-post-btn")
            ?.classList.add("hidden");

        document
            .getElementById("post-editor")
            ?.classList.remove("hidden");

        if (!this.editor) {
            this.editor = await Editors.init(".profile-editor", "profile");
        }
        if (this.editor) {
            this.editor.setContent(content || "");
            this.editor.focus();
        }
    },

    closeEditor() {
        this.editingId = null;

        document
            .getElementById("post-editor")
            ?.classList.add("hidden");

        document
            .getElementById("create-post-btn")
            ?.classList.remove("hidden");

        if (this.editor)
            this.editor.setContent("");
    },

    //------------------------------------------------------

    async publish() {
        if (!this.editor) return;

        const html = this.editor.getContent();
        if (!html.trim()) return;

        let url =
            "/api/profile/posts/";

        let method =
            "POST";

        if (this.editingId) {
            url =
                `/api/profile/posts/${this.editingId}/`;

            method =
                "PUT";
        }

        await fetch(url, {
            method,
            headers: {
                "Content-Type":"application/json",
                "X-CSRFToken": getCookie("csrftoken")
            },

            body: JSON.stringify({
                content: html
            })
        });

        this.closeEditor();
        this.loadPosts();
    },

    //------------------------------------------------------

    async edit(id) {
        const response = await fetch(`/api/profile/posts/${id}/`);
        const post = await response.json();

        this.editingId = id;
        await this.openEditor(post.content);
    },

    //------------------------------------------------------

    async remove(id) {
        if (!confirm("Удалить пост?"))
            return;

        await fetch(
            `/api/profile/posts/${id}/`,
            {
                method:"DELETE",

                headers:{
                    "X-CSRFToken":
                        getCookie("csrftoken")
                }
            }
        );

        this.loadPosts();
    }

};

function getCookie(name) {
    let cookieValue = null;

    if (document.cookie) {
        document.cookie
            .split(";")
            .forEach(cookie => {
                cookie = cookie.trim();

                if (cookie.startsWith(name + "="))
                    cookieValue =
                        decodeURIComponent(
                            cookie.substring(
                                name.length + 1
                            )
                        );
            });
    }

    return cookieValue;
}