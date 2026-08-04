// static/js/tree/context_menu.js
export class ContextMenu {
  constructor() {
    this.menu = document.createElement('div');
    this.menu.className = 'context-menu';
    document.body.appendChild(this.menu);
    this.menu.style.display = 'none';
    this.currentItems = [];
  }

  show(items, x, y) {
    this.currentItems = items;
    this.menu.innerHTML = '';
    items.forEach(item => {
      const el = document.createElement('button');
      el.className = 'context-menu-item';
      el.textContent = item.label;
      el.onclick = () => {
        item.action();
        this.hide();
      };
      this.menu.appendChild(el);
    });
    this.menu.style.left = x + 'px';
    this.menu.style.top = y + 'px';
    this.menu.style.display = 'block';
  }

  hide() {
    this.menu.style.display = 'none';
  }
}