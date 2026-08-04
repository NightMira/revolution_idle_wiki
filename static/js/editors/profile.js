// static/js/editors/profile.js

/**
 * Конфигурация редактора для стены профиля (облегчённая).
 */

import { getCsrfToken } from '../core/cookies.js';

function createImageUploadHandler() {
  return async (blobInfo) => {
    const formData = new FormData();
    formData.append('image', blobInfo.blob(), blobInfo.filename());

    const headers = {};
    const csrfToken = getCsrfToken();
    if (csrfToken) headers['X-CSRFToken'] = csrfToken;

    const response = await fetch('/api/v1/common/upload/image/', {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Image upload failed: ${response.status}`);
    }

    const json = await response.json();
    return json.location;
  };
}

export const profileEditorConfig = {
  menubar: true,
  branding: false,
  promotion: false,
  height: 260,
  plugins: [
    'lists', 'link', 'image', 'table', 'code',
    'emoticons', 'fullscreen', 'autoresize',
  ],
  min_height: 260,
  autoresize_min_height: 260,
  autoresize_bottom_margin: 20,
  toolbar:
    'undo redo | bold italic underline | bullist numlist | ' +
    'forecolor backcolor | link image table | emoticons | ' +
    'code fullscreen',
  color_cols: 5,
  color_map: [
    '000000', 'Black',
    'FFFFFF', 'White',
    '8A2BE2', 'Purple',
    'C084FF', 'Light purple',
    'FF0000', 'Red',
    '22C55E', 'Green',
    '3B82F6', 'Blue',
    'EAB308', 'Yellow',
  ],
  automatic_uploads: true,
  images_upload_handler: createImageUploadHandler(),
};