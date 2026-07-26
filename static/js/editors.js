// editors.js

const Editors = {
    instances: {},
    configs: {
        lite: {
            menubar: false,
            branding: false,
            promotion: false,
            height: 220,
            plugins: [
                "lists",
                "link",
                "emoticons",
                "autoresize"
            ],
            toolbar:
                "undo redo | " +
                "bold italic | " +
                "bullist numlist | " +
                "emoticons"
        },
        profile: {
            menubar: true,
            branding: false,
            promotion: false,
            height: 260,
            plugins: [
                "lists",
                "link",
                "image",
                "table",
                "code",
                "emoticons",
                "fullscreen",
                "autoresize"
            ],
            min_height: 260,
            autoresize_min_height: 260,
            autoresize_bottom_margin: 20,
            toolbar:
                "undo redo | " +
                "bold italic underline | " +
                "bullist numlist | " +
                "forecolor backcolor |" +
                "link image table | " +
                "emoticons | " +
                "code fullscreen",
            color_cols: 5,
            color_map: [
                "000000", "Black",
                "FFFFFF", "White",
                "8A2BE2", "Purple",
                "C084FF", "Light purple",
                "FF0000", "Red",
                "22C55E", "Green",
                "3B82F6", "Blue",
                "EAB308", "Yellow"
            ],
            automatic_uploads: true,
            images_upload_handler: async (blobInfo) => {
                const form = new FormData();
                form.append(
                    "image",
                    blobInfo.blob(),
                    blobInfo.filename()
                );

                const response = await fetch(
                    "/api/upload/image/",
                    {
                        method: "POST",

                        headers: {
                            "X-CSRFToken": getCookie("csrftoken")
                        },

                        body: form
                    }
                );

                const json = await response.json();
                return json.location;
            },
        },
        guide: {
            menubar: "file edit view insert format tools table",
            branding: false,
            promotion: false,
            height: 700,
            plugins: [
                "lists",
                "link",
                "image",
                "table",
                "code",
                "fullscreen",
                "media",
                "anchor",
                "searchreplace",
                "wordcount",
                "emoticons",
                "autoresize"
            ],
            min_height: 260,
            autoresize_min_height: 260,
            autoresize_bottom_margin: 20,
            toolbar:
                "undo redo | " +
                "styles | " +
                "bold italic underline | " +
                "alignleft aligncenter alignright | " +
                "bullist numlist | " +
                "forecolor backcolor |" +
                "table image media link | " +
                "anchor | " +
                "emoticons | " +
                "code fullscreen",
            color_cols: 5,
            color_map: [
                "000000", "Black",
                "FFFFFF", "White",
                "8A2BE2", "Purple",
                "C084FF", "Light purple",
                "FF0000", "Red",
                "22C55E", "Green",
                "3B82F6", "Blue",
                "EAB308", "Yellow"
            ],
            automatic_uploads: true,
            images_upload_handler: async (blobInfo) => {
                const form = new FormData();
                form.append(
                    "image",
                    blobInfo.blob(),
                    blobInfo.filename()
                );

                const response = await fetch(
                    "/api/upload/image/",
                    {
                        method: "POST",

                        headers: {
                            "X-CSRFToken": getCookie("csrftoken")
                        },

                        body: form
                    }
                );

                const json = await response.json();
                return json.location;
            },
        }
    },

    async init(selector = ".tinymce", type = "profile") {
        const config = this.configs[type];

        if (!config)
            return;

        if (this.instances[type]) {
            return this.instances[type];
        }

        const editors = (await tinymce.init({
            selector,
            license_key: 'gpl',
            // language: document.documentElement.lang,
            autoresize_bottom_margin: 20,
            ...config

        }));

        const editor = editors[0];
        this.instances[type] = editor;
        return editor;
    },

    get(type) {
        return this.instances[type] ?? null;
    },

    remove(type) {
        const editor = this.instances[type];

        if (!editor)
            return;

        editor.remove();

        delete this.instances[type];
    }
};

function getCookie(name) {
    let cookieValue = null;

    if (document.cookie) {
        const cookies = document.cookie.split(";");
        for (let cookie of cookies) {
            cookie = cookie.trim();
            if (cookie.startsWith(name + "=")) {
                cookieValue = decodeURIComponent(
                    cookie.substring(name.length + 1)
                );
                break;
            }
        }
    }
    return cookieValue;
}

window.Editors = Editors;