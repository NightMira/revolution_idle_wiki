document.addEventListener("DOMContentLoaded", () => {

    document
        .querySelectorAll(".achievement-category")
        .forEach(category => {

            const header = category.querySelector(
                ".achievement-category-header"
            );

            category.classList.add("open");

            header.addEventListener("click", () => {

                category.classList.toggle("open");

            });

        });

});