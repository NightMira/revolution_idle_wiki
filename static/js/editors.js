// editors.js

const Editors = {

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

            menubar: false,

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

            toolbar:

                "undo redo | " +

                "bold italic underline | " +

                "bullist numlist | " +

                "link image table | " +

                "emoticons | " +

                "code fullscreen"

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

            toolbar:

                "undo redo | " +

                "styles | " +

                "bold italic underline | " +

                "alignleft aligncenter alignright | " +

                "bullist numlist | " +

                "table image media link | " +

                "anchor | " +

                "emoticons | " +

                "code fullscreen"

        }

    },

    async init(selector = ".tinymce", type = "profile") {

        const config = this.configs[type];

        if (!config)
            return;

        await tinymce.init({

            selector,

            license_key: 'gpl',

            language: document.documentElement.lang,

            autoresize_bottom_margin: 20,

            ...config

        });

    }

};

window.Editors = Editors;