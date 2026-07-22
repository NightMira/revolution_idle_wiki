// utils.js
// Revolution Idle Wiki
// Common Utilities

const Utils = {

    //------------------------------------------
    // Debounce
    //------------------------------------------

    debounce(callback, delay = 250) {

        let timer;

        return (...args) => {

            clearTimeout(timer);

            timer = setTimeout(() => {

                callback(...args);

            }, delay);

        };

    },

    //------------------------------------------
    // Throttle
    //------------------------------------------

    throttle(callback, limit = 100) {

        let waiting = false;

        return (...args) => {

            if (waiting)
                return;

            callback(...args);

            waiting = true;

            setTimeout(() => {

                waiting = false;

            }, limit);

        };

    },

    //------------------------------------------
    // UUID
    //------------------------------------------

    uuid() {

        return crypto.randomUUID();

    },

    //------------------------------------------
    // Clamp
    //------------------------------------------

    clamp(value, min, max) {

        return Math.max(
            min,
            Math.min(max, value)
        );

    },

    //------------------------------------------
    // Distance
    //------------------------------------------

    distance(x1, y1, x2, y2) {

        return Math.hypot(
            x2 - x1,
            y2 - y1
        );

    },

    //------------------------------------------
    // Angle
    //------------------------------------------

    angle(x1, y1, x2, y2) {

        return Math.atan2(
            y2 - y1,
            x2 - x1
        );

    },

    //------------------------------------------
    // Degrees
    //------------------------------------------

    degrees(rad) {

        return rad * 180 / Math.PI;

    },

    //------------------------------------------
    // Radians
    //------------------------------------------

    radians(deg) {

        return deg * Math.PI / 180;

    },

    //------------------------------------------
    // Lerp
    //------------------------------------------

    lerp(a, b, t) {

        return a + (b - a) * t;

    },

    //------------------------------------------
    // Normalize
    //------------------------------------------

    normalize(value, min, max) {

        return (value - min) / (max - min);

    },

    //------------------------------------------
    // Random
    //------------------------------------------

    random(min, max) {

        return Math.random() * (max - min) + min;

    },

    //------------------------------------------
    // Deep Clone
    //------------------------------------------

    clone(object) {

        return structuredClone(object);

    },

    //------------------------------------------
    // HTML Escape
    //------------------------------------------

    escapeHTML(text) {

        const div = document.createElement("div");

        div.textContent = text;

        return div.innerHTML;

    },

    //------------------------------------------
    // Format Date
    //------------------------------------------

    formatDate(date) {

        return new Intl.DateTimeFormat(
            document.documentElement.lang || "en",
            {
                year: "numeric",
                month: "long",
                day: "numeric"
            }
        ).format(new Date(date));

    },

    //------------------------------------------
    // Mobile
    //------------------------------------------

    isMobile() {

        return window.matchMedia(
            "(pointer: coarse)"
        ).matches;

    },

    //------------------------------------------
    // Sleep
    //------------------------------------------

    sleep(ms) {

        return new Promise(resolve => {

            setTimeout(resolve, ms);

        });

    },

    //------------------------------------------
    // DOM
    //------------------------------------------

    $(selector) {

        return document.querySelector(selector);

    },

    $$(selector) {

        return document.querySelectorAll(selector);

    }

};

window.Utils = Utils;