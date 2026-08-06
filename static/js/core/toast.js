// static/js/core/toast.js

const ICONS = {
  success: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#35d07f" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`,
  error: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ff5b6b" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  info: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8a2be2" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
  warning: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#f5b642" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  loading: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8a2be2" stroke-width="2.5" class="toast-spinner"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>`,
};

class ToastManager {
  constructor() {
    this.container = document.createElement('div');
    this.container.className = 'toast-container';
    document.body.appendChild(this.container);
    this.toasts = [];
    this.maxToasts = 3;
  }

  show(message, type = 'info', duration = 4000) {
    if (this.toasts.length >= this.maxToasts) {
      const oldest = this.toasts.shift();
      oldest.el.remove();
      oldest.onDismiss?.();
    }

    const toastEl = document.createElement('div');
    toastEl.className = `toast toast-${type}`;
    toastEl.innerHTML = `
      <div class="toast-icon">${ICONS[type] || ICONS.info}</div>
      <div class="toast-body">
        <div class="toast-message">${message}</div>
      </div>
      <div class="toast-progress"><div class="toast-progress-bar"></div></div>
    `;

    const progressBar = toastEl.querySelector('.toast-progress-bar');
    let isActive = true; // тост не удалён
    let dismissTimeout = null;
    let startTime = null;
    let remainingTime = duration;
    let currentType = type;
    const self = this; // ссылка на менеджер

    function startAutoDismiss(durationMs) {
      if (!isActive) return;
      if (currentType === 'loading') return; // loading не закрывается сам
      // Сбрасываем предыдущий таймаут
      if (dismissTimeout) clearTimeout(dismissTimeout);
      progressBar.style.animation = 'none';
      progressBar.offsetHeight; // reflow
      progressBar.style.animation = `shrink ${durationMs}ms linear forwards`;
      startTime = Date.now();
      remainingTime = durationMs;
      dismissTimeout = setTimeout(() => {
        self._removeToast(toastEl);
      }, durationMs);
    }

    function stopAutoDismiss() {
      if (dismissTimeout) {
        clearTimeout(dismissTimeout);
        dismissTimeout = null;
        if (startTime) {
          const elapsed = Date.now() - startTime;
          remainingTime = Math.max(0, remainingTime - elapsed);
        }
        progressBar.style.animationPlayState = 'paused';
      }
    }

    function resumeAutoDismiss() {
      if (remainingTime > 0 && currentType !== 'loading') {
        progressBar.style.animation = 'none';
        progressBar.offsetHeight;
        progressBar.style.animation = `shrink ${remainingTime}ms linear forwards`;
        progressBar.style.animationPlayState = 'running';
        startTime = Date.now();
        dismissTimeout = setTimeout(() => {
          self._removeToast(toastEl);
        }, remainingTime);
      }
    }

    const control = {
      el: toastEl,
      update: ({ message: newMessage, type: newType }) => {
        if (newType) {
          currentType = newType;
          toastEl.className = `toast toast-${newType}`;
          const iconContainer = toastEl.querySelector('.toast-icon');
          iconContainer.innerHTML = ICONS[newType] || ICONS.info;
          // Если переключили с loading на не-loading, запускаем таймер
          if (newType !== 'loading') {
            startAutoDismiss(duration);
          } else {
            // Останавливаем таймер, убираем прогресс-бар
            stopAutoDismiss();
            progressBar.style.animation = 'none';
            progressBar.style.width = '100%';
          }
        }
        if (newMessage) {
          toastEl.querySelector('.toast-message').textContent = newMessage;
        }
      },
      dismiss: () => {
        self._removeToast(toastEl);
      },
      onDismiss: null,
    };

    // Анимация появления
    requestAnimationFrame(() => {
      toastEl.classList.add('toast-enter');
    });

    if (type !== 'loading') {
      startAutoDismiss(duration);
    }

    // Остановка/возобновление при наведении
    toastEl.addEventListener('mouseenter', () => {
      if (currentType !== 'loading') {
        stopAutoDismiss();
      }
    });
    toastEl.addEventListener('mouseleave', () => {
      if (currentType !== 'loading') {
        resumeAutoDismiss();
      }
    });

    this.container.appendChild(toastEl);
    this.toasts.push(control);
    return control;
  }

  _removeToast(toastEl) {
    const index = this.toasts.findIndex(t => t.el === toastEl);
    if (index !== -1) {
      const control = this.toasts[index];
      this.toasts.splice(index, 1);
      control.onDismiss?.();
    }
    toastEl.classList.add('toast-exit');
    toastEl.addEventListener('animationend', () => {
      toastEl.remove();
    }, { once: true });
  }
}

const toastManager = new ToastManager();

export function showToast(message, type = 'info', duration = 4000) {
  return toastManager.show(message, type, duration);
}

export function showLoadingToast(message = 'Загрузка...') {
  return toastManager.show(message, 'loading', 0);
}