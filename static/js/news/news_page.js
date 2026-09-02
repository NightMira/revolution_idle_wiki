import { api } from '../core/api.js';
import { showToast } from '../core/toast.js';
import { confirmAction } from '../core/confirm.js';
import { userPermissions } from '../core/user_permissions.js';

let allCategories = [];
let currentCategory = null;
let allPosts = [];

document.addEventListener('DOMContentLoaded', async () => {
  const categoriesContainer = document.getElementById('news-categories');
  const listContainer = document.getElementById('news-list');
  const searchInput = document.getElementById('news-search');
  const createBtn = document.getElementById('create-news-btn');

  try {
    allCategories = await api.getNewsCategories();
    renderCategories(allCategories);
    await loadPosts();
  } catch (err) {
    listContainer.innerHTML = `<p class="error">Ошибка загрузки: ${err.message}</p>`;
    showToast(err.message, 'error');
  }

  searchInput.addEventListener('input', () => filterPosts());

  if (createBtn) {
    createBtn.addEventListener('click', () => openEditor());
  }

  function renderCategories(categories) {
    categoriesContainer.innerHTML = `<button class="category-btn ${!currentCategory ? 'active' : ''}" data-category="">Все</button>`;
    categories.forEach(cat => {
      categoriesContainer.innerHTML += `<button class="category-btn ${currentCategory === cat.slug ? 'active' : ''}" data-category="${cat.slug}">${cat.name}</button>`;
    });
    categoriesContainer.querySelectorAll('.category-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentCategory = btn.dataset.category || null;
        categoriesContainer.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filterPosts();
      });
    });
  }

  async function loadPosts() {
    listContainer.innerHTML = '<div class="loader"></div>';
    const params = {};
    if (currentCategory) params.category = currentCategory;
    if (searchInput.value.trim()) params.search = searchInput.value.trim();
    allPosts = await api.getNewsPosts(params);
    renderPosts(allPosts);
  }

  function renderPosts(posts) {
    if (posts.length === 0) {
      listContainer.innerHTML = '<p class="no-news">Новостей нет</p>';
      return;
    }
    listContainer.innerHTML = posts.map(post => `
      <article class="news-card" data-post-id="${post.id}">
        <div class="news-card-header">
          <h2>${post.title}</h2>
          <span class="news-date">${new Date(post.created_at).toLocaleDateString()}</span>
        </div>
        <div class="news-excerpt">${post.content.substring(0, 200)}...</div>
        <div class="news-meta">
          <span class="news-author">Автор: ${post.author}</span>
          <span class="news-category">${post.category_name || 'Без категории'}</span>
        </div>
        ${post.is_published ? '' : '<span class="draft-badge">Черновик</span>'}
        <div class="news-actions">
          <button class="read-news-btn" data-id="${post.id}">Читать</button>
          ${window.IS_ADMIN ? `
            <button class="edit-news-btn" data-id="${post.id}">✏️</button>
            <button class="delete-news-btn" data-id="${post.id}">🗑️</button>
          ` : ''}
        </div>
      </article>
    `).join('');

    // Обработчики
    listContainer.querySelectorAll('.read-news-btn').forEach(btn => {
      btn.addEventListener('click', () => openPost(btn.dataset.id));
    });
    listContainer.querySelectorAll('.edit-news-btn').forEach(btn => {
      btn.addEventListener('click', () => openEditor(btn.dataset.id));
    });
    listContainer.querySelectorAll('.delete-news-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (await confirmAction('Удалить новость?')) {
          await api.deleteNewsPost(btn.dataset.id);
          showToast('Удалено', 'success');
          loadPosts();
        }
      });
    });
  }

  function filterPosts() {
    loadPosts();
  }

  async function openPost(postId) {
    const post = await api.getNewsPost(postId);
    showPostModal(post);
  }

  function showPostModal(post) {
    const modal = document.createElement('div');
    modal.className = 'news-modal';
    modal.innerHTML = `
      <div class="news-modal-content">
        <span class="close-modal">✕</span>
        <h2>${post.title}</h2>
        <div class="news-modal-meta">
          <span>${post.author}</span>
          <span>${new Date(post.created_at).toLocaleString()}</span>
          <span>${post.category_name || 'Без категории'}</span>
        </div>
        <div class="news-full-content">${post.content}</div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('.close-modal').onclick = () => modal.remove();
    modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
  }

  async function openEditor(postId = null) {
    // Создаём модальное окно редактора
    const modal = document.createElement('div');
    modal.className = 'news-editor-modal';
    modal.innerHTML = `
      <div class="glass-panel news-editor-window">
        <div class="glass-panel-header">
          <h2>${postId ? 'Редактировать новость' : 'Создать новость'}</h2>
          <button class="close-modal">✕</button>
        </div>
        <div class="glass-panel-body">
          <label>Заголовок <input id="news-title" type="text"></label>
          <label>Slug (необязательно) <input id="news-slug" type="text"></label>
          <label>Категория
            <select id="news-category">
              <option value="">Без категории</option>
              ${allCategories.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
            </select>
          </label>
          <label>Тип автора
            <select id="news-author-type">
              <option value="site">Сайт</option>
              <option value="user">Пользователь</option>
            </select>
          </label>
          <label>Содержание <textarea id="news-content" rows="10"></textarea></label>
          <label class="checkbox-label"><input type="checkbox" id="news-is_published" checked> Опубликовано</label>
        </div>
        <div class="glass-panel-footer">
          <button class="danger-btn" id="news-delete" style="display:${postId ? 'inline-block' : 'none'}">Удалить</button>
          <button class="primary-btn" id="news-save">Сохранить</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('.close-modal').onclick = () => modal.remove();
    modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });

    // Если редактируем, заполняем
    if (postId) {
      const post = await api.getNewsPost(postId);
      modal.querySelector('#news-title').value = post.title;
      modal.querySelector('#news-slug').value = post.slug;
      modal.querySelector('#news-category').value = post.category || '';
      modal.querySelector('#news-author-type').value = post.author_type;
      modal.querySelector('#news-content').value = post.content;
      modal.querySelector('#news-is_published').checked = post.is_published;
    }

    modal.querySelector('#news-save').onclick = async () => {
      const data = {
        title: modal.querySelector('#news-title').value,
        slug: modal.querySelector('#news-slug').value,
        category: modal.querySelector('#news-category').value || null,
        author_type: modal.querySelector('#news-author-type').value,
        content: modal.querySelector('#news-content').value,
        is_published: modal.querySelector('#news-is_published').checked,
      };
      try {
        if (postId) {
          await api.updateNewsPost(postId, data);
        } else {
          await api.createNewsPost(data);
        }
        showToast('Сохранено', 'success');
        modal.remove();
        loadPosts();
      } catch (err) {
        showToast(err.message, 'error');
      }
    };

    modal.querySelector('#news-delete').onclick = async () => {
      if (await confirmAction('Удалить новость?')) {
        await api.deleteNewsPost(postId);
        showToast('Удалено', 'success');
        modal.remove();
        loadPosts();
      }
    };
  }
});