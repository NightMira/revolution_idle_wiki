import { api } from './api.js';

class UserPermissions {
  constructor() {
    this.cache = {};
  }

  async load(permissionKeys) {
    if (!permissionKeys || permissionKeys.length === 0) return;
    const result = await api.checkPermissions(permissionKeys);
    Object.assign(this.cache, result);
    return result;
  }

  async can(perm) {
    return await this._check(perm);
  }

  // Удобные обёртки, повторяющие методы PermissionsService
  async canEditNode()   { return await this._check('wiki.manage_nodes'); }
  async canPublishNode() { return await this._check('wiki.publish_nodes'); }
  async canEditAchievement() { return await this._check('wiki.manage_achievements'); }
  async canEditTheme() { return await this._check('wiki.manage_themes'); }
  async canEditCategori() { return await this._check('wiki.manage_categories'); }
  async canEditOrbit() { return await this._check('wiki.manage_orbits'); }
  async canManageUsers() { return await this._check('core.manage_users'); }
  async canAccessAdmin() { return await this._check('core.manage_users'); }
  async canModeratePosts() { return await this._check('social.moderate_posts'); }

  async _check(perm) {
    if (this.cache[perm] !== undefined) return this.cache[perm];
    await this.load([perm]);
    return this.cache[perm] || false;
  }
}

export const userPermissions = new UserPermissions();