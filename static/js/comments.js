const Comments = {

    editor: null,

    profileId: null,

    async init(profileId) {

        this.profileId = profileId;

        await this.initEditor();

        this.attachEvents();

        this.loadComments();

    },

    //--------------------------------------

    async initEditor() {

        const textarea =
            document.querySelector("#comment-editor");

        if (!textarea)
            return;

        this.editor = await tinymce.init({

            target: textarea,

            menubar: false,

            toolbar:

                "bold italic underline | bullist numlist | emoticons",

            height: 180

        });

    },

    //--------------------------------------

    attachEvents() {

        document

            .getElementById("send-comment-btn")

            ?.addEventListener("click", () => {

                this.send();

            });

    },

    //--------------------------------------

    async send() {

        const html =
            tinymce.activeEditor.getContent();

        await API.sendComment(

            this.profileId,

            html

        );

        tinymce.activeEditor.setContent("");

        this.loadComments();

    },

    //--------------------------------------

    async loadComments() {

        const comments =
            await API.getComments(this.profileId);

        this.render(comments);

    },

    //--------------------------------------

    render(comments) {

        const container =
            document.getElementById("comments");

        container.innerHTML = "";

        comments.forEach(comment => {

            container.insertAdjacentHTML(

                "beforeend",

                `
                <article class="comment">

                    <header>

                        ${comment.author}

                    </header>

                    <div>

                        ${comment.text}

                    </div>

                </article>
                `

            );

        });

    }

};

window.Comments = Comments;