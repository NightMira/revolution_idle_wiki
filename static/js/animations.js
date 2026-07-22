// animations.js
// Revolution Idle Wiki
// D3 Animation Engine

const Animations = {

    duration: 300,

    entranceDuration: 800,

    //---------------------------------------
    // Появление всего дерева
    //---------------------------------------

    animateEntrance() {

        d3.selectAll("#nodes circle")
            .attr("opacity", 0)
            .attr("r", 0)
            .transition()
            .duration(this.entranceDuration)
            .delay((d, i) => i * 35)
            .attr("opacity", 1)
            .attr("r", 30);

        d3.selectAll("#labels text")
            .attr("opacity", 0)
            .transition()
            .duration(600)
            .delay((d, i) => 250 + i * 20)
            .attr("opacity", 1);

        d3.selectAll("#links path")
            .attr("opacity", 0)
            .transition()
            .duration(700)
            .attr("opacity", 1);

        d3.selectAll("#orbits circle")
            .attr("opacity", 0)
            .transition()
            .duration(700)
            .attr("opacity", 1);

    },

    //---------------------------------------
    // Hover
    //---------------------------------------

    hover(element) {

        d3.select(element)
            .raise()
            .interrupt()
            .transition()
            .duration(180)
            .attr("r", 36);

    },

    //---------------------------------------
    // Hover Leave
    //---------------------------------------

    leave(element) {

        d3.select(element)
            .interrupt()
            .transition()
            .duration(180)
            .attr("r", 30);

    },

    //---------------------------------------
    // Выбор ноды
    //---------------------------------------

    select(element) {

        d3.selectAll(".node")
            .interrupt()
            .transition()
            .duration(200)
            .attr("stroke-width", 3)
            .attr("r", 30);

        d3.select(element)
            .raise()
            .transition()
            .duration(250)
            .attr("stroke-width", 6)
            .attr("r", 38);

    },

    //---------------------------------------
    // Импульс
    //---------------------------------------

    pulse(element) {

        const node = d3.select(element);

        node.interrupt();

        const repeat = () => {

            node.transition()
                .duration(500)
                .attr("r", 38)

                .transition()
                .duration(500)
                .attr("r", 30)

                .on("end", repeat);

        };

        repeat();

    },

    //---------------------------------------
    // Остановить импульс
    //---------------------------------------

    stopPulse(element) {

        d3.select(element)
            .interrupt()
            .transition()
            .duration(150)
            .attr("r", 30);

    },

    //---------------------------------------
    // Подсветка связи
    //---------------------------------------

    highlightLinks(ids) {

        d3.selectAll("#links path")
            .transition()
            .duration(200)
            .attr("stroke", d =>
                ids.includes(d.target.id)
                    ? "#c084ff"
                    : "#555"
            )
            .attr("stroke-width", d =>
                ids.includes(d.target.id)
                    ? 4
                    : 2
            );

    },

    //---------------------------------------
    // Подсветка орбиты
    //---------------------------------------

    highlightOrbit(level) {

        d3.selectAll("#orbits circle")
            .transition()
            .duration(250)
            .attr("stroke", d =>
                d.level === level
                    ? "#8a2be2"
                    : "#2a2a40"
            )
            .attr("stroke-width", d =>
                d.level === level
                    ? 4
                    : 2
            );

    },

    //---------------------------------------
    // Плавное исчезновение
    //---------------------------------------

    fadeOut(selection) {

        selection
            .transition()
            .duration(250)
            .attr("opacity", 0);

    },

    //---------------------------------------
    // Плавное появление
    //---------------------------------------

    fadeIn(selection) {

        selection
            .transition()
            .duration(250)
            .attr("opacity", 1);

    },

    //---------------------------------------
    // Подсветка результатов поиска
    //---------------------------------------

    search(ids) {

        d3.selectAll(".node")
            .transition()
            .duration(250)
            .attr("opacity", d =>
                ids.includes(d.id)
                    ? 1
                    : 0.25
            );

    },

    //---------------------------------------
    // Сброс поиска
    //---------------------------------------

    clearSearch() {

        d3.selectAll(".node")
            .transition()
            .duration(200)
            .attr("opacity", 1);

    }

};

window.Animations = Animations;