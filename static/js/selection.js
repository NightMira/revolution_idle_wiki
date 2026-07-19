// Node Selection & Path Highlighting

const Selection = {
    currentNode: null,
    highlightedPath: [],

    selectNode(node) {
        this.currentNode = node;
        
        // Убираем предыдущую подсветку
        document.querySelectorAll('.node').forEach(el => {
            el.classList.remove('active', 'highlighted');
        });

        // Активируем текущую ноду
        const activeNode = document.querySelector(`.node[data-id="${node.id}"]`);
        if (activeNode) activeNode.classList.add('active');

        // Обновляем панель гайда
        this.updateGuidePanel(node);

        // Подсветка пути к корню (опционально)
        this.highlightPath(node);
    },

    updateGuidePanel(node) {
        document.getElementById('node-title').textContent = node.title || 'Без названия';
        document.getElementById('node-desc').textContent = node.short_description || 'Нет описания';
        
        const btn = document.getElementById('full-guide-btn');
        if (btn) {
            btn.onclick = () => openFullGuide(node);
        }
    },

    highlightPath(node) {
        // Логика подсветки цепочки от корня до ноды
        console.log('Подсветка пути для ноды:', node.title);
        // Реализация через классы .highlighted
    }
};

// Глобальная функция для вызова из renderer
window.selectNode = (node) => Selection.selectNode(node);

function openFullGuide(node) {
    if (node.full_guide) {
        // Открытие модального окна с iframe или fetch HTML
        console.log('Открываем полный гайд:', node.title);
    }
}