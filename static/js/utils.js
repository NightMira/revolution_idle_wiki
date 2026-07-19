// Utility functions for Revolution Idle Wiki

const Utils = {
    // Форматирование даты
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('ru-RU', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    },

    // Генерация случайного цвета для отладки
    randomColor() {
        const colors = ['#8a2be2', '#00bfff', '#ff00ff', '#39ff14'];
        return colors[Math.floor(Math.random() * colors.length)];
    },

    // Debounce для частых событий
    debounce(func, wait = 200) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Throttle
    throttle(func, limit = 100) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    // Проверка является ли устройство мобильным
    isMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    },

    // Безопасное получение вложенного свойства
    get(obj, path, defaultValue = null) {
        return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : defaultValue), obj);
    }
};

// Глобальный доступ
window.Utils = Utils;