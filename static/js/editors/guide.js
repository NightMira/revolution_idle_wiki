// static/js/editors/guide.js

/**
 * Конфигурация редактора для гайдов (полнофункциональный).
 */
import { api } from '../core/api.js';
import { showToast } from '../core/toast.js';

function createImageUploadHandler() {
  return async (blobInfo) => {
    const formData = new FormData();
    formData.append('image', blobInfo.blob(), blobInfo.filename());

    const response = await api.createImage(formData);

    if (!response.ok) {
      showToast('Failed to upload image', 'error');
    }
    else {
      showToast('Image uploaded successfully', 'success');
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