// Guide Panel Controller

const GuidePanel = {
    panel: null,
    fullGuideModal: null,

    init() {
        this.panel = document.querySelector('.guide-panel');
    },

    show(node) {
        if (!this.panel) return;

        document.getElementById('node-title').textContent = node.title;
        document.getElementById('node-desc').innerHTML = node.short_description || 'Описание отсутствует';

        const fullBtn = document.getElementById('full-guide-btn');
        if (fullBtn) {
            fullBtn.onclick = () => this.openFullGuide(node);
        }

        this.panel.classList.add('visible');
    },

    hide() {
        if (this.panel) this.panel.classList.remove('visible');
    },

    async openFullGuide(node) {
        if (!node.full_guide) {
            alert('Полный гайд ещё не загружен');
            return;
        }

        // Создаём модальное окно
        let modal = document.getElementById('full-guide-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'full-guide-modal';
            modal.innerHTML = `
                <div class="modal-content">
                    <button class="close-btn">✕</button>
                    <div class="guide-content" id="guide-content"></div>
                </div>
            `;
            document.body.appendChild(modal);
        }

        // Загрузка HTML гайда
        try {
            const res = await fetch(node.full_guide);
            const html = await res.text();
            document.getElementById('guide-content').innerHTML = html;
        } catch (e) {
            document.getElementById('guide-content').innerHTML = '<p>Ошибка загрузки гайда.</p>';
        }

        modal.style.display = 'flex';

        // Закрытие
        modal.querySelector('.close-btn').onclick = () => modal.style.display = 'none';
    }
};

// Инициализация
document.addEventListener('DOMContentLoaded', () => GuidePanel.init());

window.GuidePanel = GuidePanel;