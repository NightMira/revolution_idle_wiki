// static/js/tree/animations.js

export const Animations = {
  duration: 300,
  entranceDuration: 800,

  animateEntrance(svg) {
    // можно оставить как было, но без зависимостей от renderer
  },

  highlightLinks(ids) {
    d3.selectAll("#links path")
      .transition()
      .duration(200)
      .attr("stroke", d => ids.includes(d.target.id) ? "#c084ff" : "#555")
      .attr("stroke-width", d => ids.includes(d.target.id) ? 4 : 2);
  },

  highlightOrbit(level) {
    d3.selectAll("#orbits ellipse")
      .transition()
      .duration(250)
      .attr("stroke", d => d.level === level ? "#8a2be2" : "#2a2a40")
      .attr("stroke-width", d => d.level === level ? 4 : 2);
  },

  fadeOut(selection) {
    selection.transition().duration(250).attr("opacity", 0);
  },

  fadeIn(selection) {
    selection.transition().duration(250).attr("opacity", 1);
  },
};