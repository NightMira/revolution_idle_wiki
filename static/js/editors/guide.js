// static/js/editors/guide.js

/**
 * Конфигурация редактора для гайдов (полнофункциональный).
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

export const guideEditorConfig = {
  menubar: 'file edit view insert format tools table',
  branding: false,
  promotion: false,
  height: 700,
  plugins: [
    'lists', 'link', 'image', 'table', 'code',
    'fullscreen', 'media', 'anchor', 'searchreplace',
    'wordcount', 'emoticons', 'autoresize',
  ],
  min_height: 260,
  autoresize_min_height: 260,
  autoresize_bottom_margin: 20,
  toolbar:
    'undo redo | styles | bold italic underline | ' +
    'alignleft aligncenter alignright | bullist numlist | ' +
    'forecolor backcolor | table image media link | ' +
    'anchor | emoticons | code fullscreen',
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