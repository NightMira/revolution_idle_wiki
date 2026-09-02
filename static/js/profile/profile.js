// static/js/profile/profile.js

import { SteamProfile } from './steam_profile.js';

const steamProfile =
  document.querySelector('#steam-profile');

if (steamProfile) {
  new SteamProfile(
    steamProfile
  ).init();
}

function initProfile() {
    const page = document.querySelector(".profile-page");

    if (!page) {
        return;
    }

    initAvatarPreview();
    initProfileAnimations();
	document.querySelectorAll('.progress-ring__value').forEach((ring) => {
		const progress = Math.max(
			0,
			Math.min(100, Number(ring.dataset.progress) || 0)
		);

		const circumference = 2 * Math.PI * 50;

		ring.style.strokeDashoffset =
			circumference - (progress / 100) * circumference;
	});
}


function initAvatarPreview() {
    const input = document.querySelector(
        'input[type="file"][name="avatar"]'
    );

    const preview = document.querySelector(
        ".settings-avatar-preview"
    );

    if (!input || !preview) {
        return;
    }

    input.addEventListener("change", () => {
        const file = input.files?.[0];

        if (!file) {
            return;
        }

        if (!file.type.startsWith("image/")) {
            return;
        }

        const url = URL.createObjectURL(file);

        preview.innerHTML = "";

        const image = document.createElement("img");

        image.src = url;
        image.alt = "Предпросмотр аватара";

        preview.appendChild(image);
    });
}


function initProfileAnimations() {
    const cards = document.querySelectorAll(
        ".profile-card, .achievement-card"
    );

    if (!("IntersectionObserver" in window)) {
        cards.forEach(card => {
            card.classList.add("visible");
        });

        return;
    }

    const observer = new IntersectionObserver(
        entries => {
            entries.forEach(entry => {

                if (!entry.isIntersecting) {
                    return;
                }

                entry.target.classList.add("visible");

                observer.unobserve(entry.target);
            });
        },
        {
            threshold: 0.08,
        }
    );

    cards.forEach(card => {
        observer.observe(card);
    });
}


document.addEventListener(
    "DOMContentLoaded",
    initProfile
);