import { MiniTreeRenderer } from '../tree/renderer.js';
import { api } from '../core/api.js';

document.addEventListener(
    "DOMContentLoaded",
    initProfile
);

async function initProfile() {
	const root = document.getElementById('profile-root');
	if (!root) return;
	const render = null;

	const data = await api.getTree();
	const svg = document.getElementById('mini-tree-container');
	if (svg) {
		render = new MiniTreeRenderer(svg);
		render.render(data);
	}
}