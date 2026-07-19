// Revolution Idle Wiki - Главный модуль Tree

let svg, currentScale = 1, currentTranslate = { x: 0, y: 0 };

document.addEventListener('DOMContentLoaded', async () => {
    svg = document.getElementById('tree-svg');
    if (!svg) {
        console.error('SVG element not found');
        return;
    }

    // Инициализация модулей
    Controls.init(svg);
    Renderer.init(svg);
    Animations.init();
    Search.init();
    GuidePanel.init();

    // Загрузка и отрисовка карты
    try {
        const data = await API.getTree();
        const positionedData = Layout.calculatePositions(data);
        Renderer.renderTree(positionedData);
        Animations.animateTreeEntrance();
    } catch (error) {
        console.error('Failed to load tree data:', error);
        svg.innerHTML = '<text x="50%" y="50%" text-anchor="middle" fill="#ff6666">Ошибка загрузки карты</text>';
    }
});

// Глобальная функция выбора ноды (вызывается из renderer)
window.selectNode = (node) => {
    Selection.selectNode(node);
    GuidePanel.show(node);
};

// Для отладки
window.treeDebug = {
    reload: () => location.reload()
};