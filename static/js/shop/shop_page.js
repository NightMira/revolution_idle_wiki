import { api } from '../core/api.js';
import { showToast } from '../core/toast.js';

document.addEventListener('DOMContentLoaded', async () => {
  const categoriesContainer = document.getElementById('shop-categories');
  const productsContainer = document.getElementById('shop-products');

  let allCategories = [];

  try {
    allCategories = await api.getShopCategories();
    renderCategories(allCategories);

    // Показываем первые 4 товара каждой категории
    for (const cat of allCategories) {
      const products = await api.getProducts({ category: cat.slug });
      renderCategorySection(cat, products.slice(0, 4));
    }
  } catch (err) {
    productsContainer.innerHTML = `<p class="error">Ошибка загрузки: ${err.message}</p>`;
    showToast(err.message, 'error');
  }

  function renderCategories(categories) {
    categoriesContainer.innerHTML = categories.map(c => `
      <button class="category-btn" data-category="${c.slug}">
        ${c.name}
      </button>
    `).join('');

    categoriesContainer.querySelectorAll('.category-btn').forEach(btn => {
      btn.addEventListener('click', () => filterByCategory(btn.dataset.category));
    });
  }

  async function filterByCategory(categorySlug) {
    productsContainer.innerHTML = '<div class="loader"></div>';
    try {
      const products = await api.getProducts({ category: categorySlug });
      productsContainer.innerHTML = '';
      const category = allCategories.find(c => c.slug === categorySlug);
      if (category) {
        renderCategorySection(category, products);
      } else {
        renderAllProducts(products);
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function renderCategorySection(category, products) {
    const section = document.createElement('section');
    section.className = 'shop-section';
    section.innerHTML = `
      <div class="section-header">
        <h2>${category.name}</h2>
        <button class="view-all-btn" data-category="${category.slug}">Смотреть всё</button>
      </div>
      <div class="product-grid">
        ${products.map(p => renderProductCard(p)).join('')}
      </div>
    `;
    productsContainer.appendChild(section);
  }

  function renderProductCard(product) {
    const details = product.item_details || {};
    const name = details.name || 'Без названия';
    const price = product.price || 0;
    let previewHtml = '';

    switch (product.item_type) {
      case 'avatar_frame':
        previewHtml = `
          <div class="avatar-preview">
            <img src="https://ui-avatars.com/api/?name=User&background=8a2be2&color=fff" class="avatar-base">
            ${details.image_url ? `<img src="${details.image_url}" class="frame-overlay">` : '<div class="frame-placeholder">?</div>'}
          </div>
        `;
        break;
      case 'group':
        previewHtml = `
          <div class="group-preview" style="color: ${details.color || '#ccc'}">
            ${details.icon_svg ? `<span class="group-icon">${details.icon_svg}</span>` : '<span class="group-icon">👥</span>'}
          </div>
        `;
        break;
      case 'theme':
        previewHtml = `
          <div class="theme-preview" style="background: ${details.preview_colors || '#8a2be2'}">
            <div class="theme-dot"></div>
            <div class="theme-dot"></div>
          </div>
        `;
        break;
      case 'profile_background':
        previewHtml = details.image_url ? `
          <div class="bg-preview" style="background-image: url('${details.image_url}')">
            <span class="bg-name">${name}</span>
          </div>
        ` : `
          <div class="bg-preview"><span class="bg-name">${name}</span></div>
        `;
        break;
      default:
        previewHtml = '<div class="product-placeholder">?</div>';
    }

    return `
      <div class="product-card" data-product-id="${product.id}">
        <div class="product-preview">${previewHtml}</div>
        <div class="product-info">
          <div class="product-name">${name}</div>
          <div class="product-price">${price} очков</div>
        </div>
        <button class="buy-btn" data-product-id="${product.id}">Купить</button>
      </div>
    `;
  }

  // Делегирование событий покупки и "Смотреть всё"
  productsContainer.addEventListener('click', async (e) => {
    const buyBtn = e.target.closest('.buy-btn');
    if (buyBtn) {
      const productId = buyBtn.dataset.productId;
      try {
        await api.purchaseProduct(productId);
        showToast('Предмет добавлен в инвентарь', 'success');
        buyBtn.textContent = 'Куплено';
        buyBtn.disabled = true;
      } catch (err) {
        showToast(err.message, 'error');
      }
      return;
    }

    const viewAllBtn = e.target.closest('.view-all-btn');
    if (viewAllBtn) {
      const categorySlug = viewAllBtn.dataset.category;
      await openModal(categorySlug);
    }
  });

  async function openModal(categorySlug) {
    const modal = document.createElement('div');
    modal.className = 'shop-modal';
    modal.innerHTML = `
      <div class="shop-modal-content">
        <span class="close-modal">✕</span>
        <div id="modal-products" class="modal-products"></div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('.close-modal').onclick = () => modal.remove();

    try {
      const products = await api.getProducts({ category: categorySlug });
      const modalProducts = document.getElementById('modal-products');
      modalProducts.innerHTML = products.map(p => renderProductCard(p)).join('');

      // Делегирование покупки внутри модального окна
      modalProducts.addEventListener('click', async (e) => {
        const buyBtn = e.target.closest('.buy-btn');
        if (buyBtn) {
          const productId = buyBtn.dataset.productId;
          try {
            await api.purchaseProduct(productId);
            showToast('Предмет добавлен в инвентарь', 'success');
            buyBtn.textContent = 'Куплено';
            buyBtn.disabled = true;
          } catch (err) {
            showToast(err.message, 'error');
          }
        }
      });
    } catch (err) {
      showToast(err.message, 'error');
      modal.remove();
    }
  }
});