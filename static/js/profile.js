// profile.js

const Profile = {
    async init() {
        this.attachConnectButtons();
        this.attachAchievementEvents();
        this.attachWallEvents();
        await this.loadAchievements();
        this.progressBar();
    },

    //----------------------------------------------------
    // OAuth
    //----------------------------------------------------

    attachConnectButtons() {
        document
            .querySelectorAll(".connect-btn")
            .forEach(button => {
                button.addEventListener("click", () => {
                    this.connectAccount(
                        button.dataset.provider
                    );
                });
            });
    },

    connectAccount(provider) {
        console.log("Connect:", provider);

        // window.location.href =
        // `/accounts/${provider}/login/`;
    },

    //----------------------------------------------------
    // Achievements
    //----------------------------------------------------

    async loadAchievements() {
        if (!API.getAchievements)
            return;
        try {
            const achievements =
                await API.getAchievements();
            this.renderAchievements(
                achievements
            );
        }
        catch (error) {
            console.error(error);
        }
    },

    renderAchievements(list) {
        const container =
            document.querySelector(
                ".achievements-grid"
            );
        if (!container)
            return;

        container.innerHTML = "";
        list.forEach(item => {
            const card =
                document.createElement("div");
            card.className =
                "achievement-card";
            card.dataset.id =
                item.achievement.id;
            card.innerHTML = `
                <div class="achievement-icon">
                    ${item.achievement.icon
                        ? item.achievement.icon.svg_code
                        : ""}
                </div>
                <span>
                    ${item.achievement.name}
                </span>
            `;
            container.appendChild(card);
        });
    },

    attachAchievementEvents() {
        document.addEventListener("click", e => {
            const card =
                e.target.closest(
                    ".achievement-card"
                );

            if (!card)
                return;

            this.showAchievement(
                card.dataset.id
            );
        });
    },

    async showAchievement(id) {
        const modal =
            document.getElementById(
                "achievement-modal"
            );

        if (!modal)
            return;

        modal.style.display = "flex";

        // TODO:
        // API.getAchievement(id)

    },

    closeAchievement() {
        const modal =
            document.getElementById(
                "achievement-modal"
            );

        if (modal)
            modal.style.display = "none";
    },

    attachWallEvents() {
        const button =
            document.getElementById("publish-post");

        if (!button)
            return;

        button.addEventListener(
            "click",
            () => this.publishPost()
        );
    },

    async publishPost() {
        const editor =
            tinymce.get(
                document.querySelector(".profile-editor").id
            );

        if (!editor)
            return;

        const content =
            editor.getContent();

        if (!content.trim())
            return;

        console.log(content);

        // await API.publishPost(content);
    },

    progressBar() {
        document
            .querySelectorAll(".progress-fill")
            .forEach(bar => {
                bar.style.width =
                    `${bar.dataset.progress}%`;
            });
    }
}

window.closeModal = () =>
    Profile.closeAchievement();

document.addEventListener(
    "DOMContentLoaded",
    () => Profile.init()
);