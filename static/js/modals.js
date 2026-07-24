window.showFavoritesModal = async () => {
    const modal = document.createElement('div');
    modal.id = 'favorites-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <h2>Избранное</h2>
            <div id="favorites-list"></div>
        </div>
    `;
    document.body.appendChild(modal);

    try {
        const res = await API.get('/api/favorites/');
        renderFavorites(res, modal);
    } catch (e) {
        console.error(e);
    }
};

function renderFavorites(favorites, modal) {
    const list = modal.querySelector('#favorites-list');
    list.innerHTML = favorites.map(f => `
        <div class="fav-item">
            <a href="/node/${f.node.slug}">${f.node.title}</a>
        </div>
    `).join('');
}