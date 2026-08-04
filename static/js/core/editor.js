// static/js/core/editor.js

/**
 * Универсальная фабрика редакторов.
 * Не зависит от конкретной конфигурации — она передаётся извне.
 */

/**
 * Инициализирует редактор TinyMCE на заданном селекторе.
 * @param {string} selector - CSS-селектор (например, '.profile-editor')
 * @param {object} config - готовая конфигурация TinyMCE
 * @returns {Promise<object>} экземпляр редактора
 */
export async function createEditor(selector, config) {
  if (!config) {
    throw new Error('Editor config is required');
  }

  const editors = await tinymce.init({
    selector,
    license_key: 'gpl',
    autoresize_bottom_margin: 20,
    ...config,
  });

  return editors[0];
}

/**
 * Удаляет экземпляр редактора.
 * @param {object} editor - экземпляр TinyMCE
 */
export function removeEditor(editor) {
  if (editor && editor.remove) {
    editor.remove();
  }
}