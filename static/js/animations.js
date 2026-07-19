// Animations for Revolution Idle Wiki

const Animations = {
    init() {
        this.addNodeHoverEffects();
    },

    addNodeHoverEffects() {
        const nodes = document.querySelectorAll('.node');
        nodes.forEach(node => {
            node.addEventListener('mouseenter', () => {
                node.style.transition = 'all 0.3s ease';
                node.style.transform = 'scale(1.15)';
                node.style.filter = 'drop-shadow(0 0 20px #8a2be2)';
            });

            node.addEventListener('mouseleave', () => {
                node.style.transform = 'scale(1)';
                node.style.filter = 'none';
            });
        });
    },

    // Анимация появления карты
    animateTreeEntrance() {
        const nodes = document.querySelectorAll('.node');
        nodes.forEach((node, index) => {
            node.style.opacity = '0';
            node.style.transform = 'scale(0.3) translateY(30px)';
            
            setTimeout(() => {
                node.style.transition = `all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) ${index * 30}ms`;
                node.style.opacity = '1';
                node.style.transform = 'scale(1) translateY(0)';
            }, 100);
        });
    },

    // Свечение при выборе ноды
    pulseNode(nodeElement) {
        if (!nodeElement) return;
        nodeElement.style.transition = 'all 0.4s';
        nodeElement.style.boxShadow = '0 0 40px #c084ff';
        
        setTimeout(() => {
            nodeElement.style.boxShadow = '0 0 15px #8a2be2';
        }, 800);
    }
};

// Автоинициализация
document.addEventListener('DOMContentLoaded', () => Animations.init());

window.Animations = Animations;