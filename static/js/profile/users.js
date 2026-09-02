// static/js/profile/users.js

import { api } from "../core/api.js";
import { debounce } from "../core/utils.js";


const listElement = document.getElementById("users-list");
const searchElement = document.getElementById("users-search");


async function loadUsers(query = "") {

    if (!listElement) {
        return;
    }

    listElement.innerHTML = `
        <div class="users-loading">
            Загрузка...
        </div>
    `;

    try {

        let url = "/core/users/";

        if (query) {
            url += `?search=${encodeURIComponent(query)}`;
        }

        const users = await api.get(url);

        renderUsers(users);

    } catch (error) {

        console.error(error);

        listElement.innerHTML = `
            <div class="users-error">
                Не удалось загрузить пользователей.
            </div>
        `;
    }
}


function renderUsers(users) {

    if (!users?.length) {

        listElement.innerHTML = `
            <div class="users-empty">
                Пользователи не найдены.
            </div>
        `;

        return;
    }

    listElement.innerHTML = users
        .map(renderUser)
        .join("");
}


function renderUser(user) {

    const group = user.group || {};

    const avatar = user.avatar
        ? `
            <img
                src="${escapeHtml(user.avatar)}"
                alt="${escapeHtml(user.username)}"
            >
        `
        : `
            <span>
                ${escapeHtml(
                    user.username
                        .charAt(0)
                        .toUpperCase()
                )}
            </span>
        `;

    const progress = user.progress || {};

    return `
        <a
            class="user-card"
            href="/@${encodeURIComponent(
                user.username
            )}/"
            style="--user-group-color: ${
                escapeHtml(group.color || "#808080")
            }"
        >

            <div class="user-card-avatar">

                ${avatar}

                <span
                    class="
                        user-online-dot
                        status-${escapeHtml(
                            user.online_status || "offline"
                        )}
                    "
                ></span>

            </div>


            <div class="user-card-main">

                <div class="user-card-name">
                    ${escapeHtml(user.username)}
                </div>

                <div
                    class="user-card-group"
                    style="
                        color: ${
                            escapeHtml(
                                group.color || "#808080"
                            )
                        }
                    "
                >
                    ${escapeHtml(group.name || "Пользователь")}
                </div>

            </div>


            <div class="user-card-stats">

                <div>
                    <strong>
                        ${escapeHtml(String(user.level ?? 1))}
                    </strong>

                    <span>
                        LVL
                    </span>
                </div>

                <div>
                    <strong>
                        ${escapeHtml(
                            String(progress.percent ?? 0)
                        )}%
                    </strong>

                    <span>
                        Прогресс
                    </span>
                </div>

            </div>

        </a>
    `;
}


function escapeHtml(value) {

    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}


if (searchElement) {

    searchElement.addEventListener(
        "input",
        debounce(
            event => {
                loadUsers(
                    event.target.value.trim()
                );
            },
            300
        )
    );
}


document.addEventListener(
    "DOMContentLoaded",
    () => loadUsers()
);