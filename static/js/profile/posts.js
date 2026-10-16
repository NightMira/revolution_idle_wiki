import { api } from '../core/api.js';
import { createEditor } from '../core/editor.js';
import { profileEditorConfig } from '../editors/profile.js';
import { showToast } from '../core/ui.js';
import { formatPostDate } from '../core/utils.js';
import { confirmAction } from '../core/confirm.js';
import { userPermissions } from '../core/user_permissions.js';

export class ProfilePosts {
  constructor(containerEl, { username, currentUser = '', isOwner = false } = {}) {
    this.container = containerEl;
    this.username = username;
    this.currentUser = currentUser;
    this.isOwner = isOwner;
    this.isModerator = userPermissions.canModeratePosts?.() ?? false;
    this.editor = null;
    this.editingId = null;
    this._bindEvents();
  }

  async init() {
    await this.loadPosts();
  }

  async loadPosts() {
    const listEl = this.container.querySelector('#posts-list');
    if (!listEl) return;

    listEl.innerHTML = '<div class="loader"></div>';

    try {
      const posts = await api.getProfilePosts(this.username);
      listEl.innerHTML = (posts || []).map((post) => this._renderPost(post)).join('');
    } catch (err) {
      listEl.innerHTML = `<p class="error">Ошибка загрузки: ${this._escape(err.message)}</p>`;
      showToast(`Ошибка загрузки постов: ${err.message}`, 'error');
    }
  }

  _renderPost(post) {
    const author = post.author || post.author_username || '';
    const canEdit = author === this.currentUser;
    const canDelete = canEdit || this.isOwner || this.isModerator;
    const avatarUrl =
      post.avatar ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(author)}&background=8a2be2&color=fff`;

    return `
      <article class="post" data-post-id="${post.id}">
        <header class="post-header">
          <div class="post-user" data-user-mention="${this._escape(author)}">
            <img class="post-avatar" src="${this._escape(avatarUrl)}" alt="">
            <div class="post-user-info">
              <div class="post-name">${this._escape(author)}</div>
              <div class="post-group">${this._escape(post.group || '')}</div>
            </div>
          </div>
          <div class="post-date">${formatPostDate(post.created_at)}</div>
        </header>
        <div class="post-content">${post.content || ''}</div>
        <footer class="post-footer">
          ${canEdit ? `<button type="button" class="secondary-btn edit-post" data-id="${post.id}">Редактировать</button>` : ''}
          ${canDelete ? `<button type="button" class="secondary-btn delete-post" data-id="${post.id}">Удалить</button>` : ''}
        </footer>
      </article>
    `;
  }

  _bindEvents() {
    this.container.addEventListener('click', async (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;

      if (btn.matches('#create-post-btn')) await this.openEditor();
      else if (btn.matches('.publish-post')) await this.publish();
      else if (btn.matches('.cancel-post')) this.closeEditor();
      else if (btn.matches('.edit-post')) await this.edit(btn.dataset.id);
      else if (btn.matches('.delete-post')) await this.remove(btn.dataset.id);
    });
  }

  async openEditor(content = '') {
    this.container.querySelector('#create-post-btn')?.classList.add('hidden');
    this.container.querySelector('#post-editor')?.classList.remove('hidden');

    if (!this.editor) {
      this.editor = await createEditor('.profile-editor', profileEditorConfig);
    }
    if (this.editor) {
      this.editor.setContent(content || '');
      this.editor.focus();
    }
  }

  closeEditor() {
    this.editingId = null;
    this.container.querySelector('#create-post-btn')?.classList.remove('hidden');
    this.container.querySelector('#post-editor')?.classList.add('hidden');
    this.editor?.setContent('');
  }

  async publish() {
    if (!this.editor) return;
    const content = this.editor.getContent();
    if (!content.trim()) return;

    try {
      if (this.editingId) {
        await api.updatePost(this.editingId, { content });
      } else {
        await api.createPost({ content });
      }
      this.closeEditor();
      await this.loadPosts();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async edit(id) {
    try {
      const post = await api.getPost(id);
      this.editingId = id;
      await this.openEditor(post.content);
    } catch {
      showToast('Не удалось загрузить пост', 'error');
    }
  }

  async remove(id) {
    const ok = await confirmAction('Удалить пост?');
    if (!ok) return;
    try {
      await api.deletePost(id);
      await this.loadPosts();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  _escape(value) {
    return String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  }
}