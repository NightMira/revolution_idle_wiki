// static/js/profile/posts.js
import { api } from '../core/api.js';
import { createEditor, removeEditor } from '../core/editor.js';
import { profileEditorConfig } from '../editors/profile.js';
import { showToast } from '../core/ui.js';
import { formatPostDate } from '../core/utils.js';
import { confirmAction } from '../core/confirm.js';
import { userPermissions } from '../core/user_permissions.js'

export class ProfilePosts {
  constructor(containerEl, username, isOwner = false) {
    this.container = containerEl;
    this.username = username;
    this.isOwner = isOwner;
    this.isModerator = userPermissions.canModeratePosts();
    this.editor = null;
    this.editingId = null;
    this._bindGlobalEvents();
  }

  async init() {
    await this.loadPosts();
  }

  // ------------------------------------------------------
  // Загрузка постов
  // ------------------------------------------------------
  async loadPosts() {
    const listEl = this.container.querySelector('#posts-list');
    if (!listEl) return;

    listEl.innerHTML = '<div class="loader"></div>';
    try {
      const posts = await api.getProfilePosts(this.username);
      listEl.innerHTML = '';
      posts.forEach(post => {
        listEl.insertAdjacentHTML('beforeend', this._renderPost(post));
      });
    } catch (err) {
      listEl.innerHTML = `<p class="error">Ошибка загрузки: ${err.message}</p>`;
      showToast("Ошибка загрузки постов: ${err.message}", "error");
    }
  }

  // ------------------------------------------------------
  // HTML одного поста
  // ------------------------------------------------------
  _renderPost(post) {
    const canEdit =
      post.author === this.currentUser;
    const canDelete = 
      post.author === this.currentUser ||
      this.isOwner ||
      this.isModerator;

    // Аватар: если есть URL, используем его, иначе генерируем через ui-avatars
    const avatarUrl = post.avatar
      ? post.avatar
      : `https://ui-avatars.com/api/?name=${encodeURIComponent(post.author)}&background=8a2be2&color=fff`;

    return `
      <article class="post">
        <header class="post-header">
          <div class="post-user" data-user-mention="${post.author}">
            <img class="post-avatar" src="${avatarUrl}" alt="">
            <div class="post-user-info">
              <div class="post-name">${post.author}</div>
              <div class="post-group">${post.group || ''}</div>
            </div>
          </div>
          <div class="post-date">${formatPostDate(post.created_at)}</div>
        </header>
        <div class="post-content">${post.content}</div>
        <footer class="post-footer">
          ${canEdit ? `<button class="secondary-btn edit-post" data-id="${post.id}">Редактировать</button>` : ``}
          ${canDelete ? `<button class="secondary-btn delete-post" data-id="${post.id}">Удалить</button>` : ``}
        </footer>
      </article>
    `;
  }

  // ------------------------------------------------------
  // События (клики по кнопкам)
  // ------------------------------------------------------
  _bindGlobalEvents() {
    this.container.addEventListener('click', async (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;

      if (btn.matches('#create-post-btn')) {
        await this.openEditor();
      } else if (btn.matches('.publish-post')) {
        await this.publish();
      } else if (btn.matches('.cancel-post')) {
        this.closeEditor();
      } else if (btn.matches('.edit-post')) {
        await this.edit(btn.dataset.id);
      } else if (btn.matches('.delete-post')) {
        await this.remove(btn.dataset.id);
      }
    });
  }

  // ------------------------------------------------------
  // Редактор
  // ------------------------------------------------------
  async openEditor(content = '') {
    const btn = this.container.querySelector('#create-post-btn');
    if (btn) btn.classList.add('hidden');
    const editorArea = this.container.querySelector('#post-editor');
    if (editorArea) editorArea.classList.remove('hidden');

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
    const btn = this.container.querySelector('#create-post-btn');
    if (btn) btn.classList.remove('hidden');
    const editorArea = this.container.querySelector('#post-editor');
    if (editorArea) editorArea.classList.add('hidden');
    if (this.editor) this.editor.setContent('');
  }

  // ------------------------------------------------------
  // Публикация
  // ------------------------------------------------------
  async publish() {
    if (!this.editor) return;
    const content = this.editor.getContent();
    if (!content.trim()) return;

    try {
      if (this.editingId) {
        await api.updatePost(this.editingId, {content});
      } else {
        await api.createPost({content});
      }
      this.closeEditor();
      await this.loadPosts();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  // ------------------------------------------------------
  // Редактирование существующего поста
  // ------------------------------------------------------
  async edit(id) {
    try {
      const post = await api.getPost(id);
      this.editingId = id;
      await this.openEditor(post.content);
    } catch (err) {
      showToast('Не удалось загрузить пост', 'error');
    }
  }

  // ------------------------------------------------------
  // Удаление поста
  // ------------------------------------------------------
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
}