/**
 * MultiUserEngine for HarmonyOS NEXT Simulator
 * Manages multiple user profiles, switching, permissions, and shared resources
 * in the phone & tablet simulator environment.
 */

class MultiUserEngine {
  constructor() {
    this.users = new Map();
    this.currentUser = null;
    this.sharedResources = new Map();
  }

  createUser(id, name, role = 'standard') {
    const user = {
      id,
      name,
      role,
      created: Date.now(),
      preferences: {},
      apps: []
    };
    this.users.set(id, user);
    if (!this.currentUser) this.currentUser = id;
    return user;
  }

  switchUser(id) {
    if (this.users.has(id)) {
      this.currentUser = id;
      console.log(`Switched to user: ${this.users.get(id).name}`);
      return true;
    }
    return false;
  }

  getCurrentUser() {
    return this.users.get(this.currentUser);
  }

  updatePreferences(prefs) {
    const user = this.getCurrentUser();
    if (user) {
      user.preferences = { ...user.preferences, ...prefs };
    }
  }

  addSharedResource(key, resource, permissions = ['read']) {
    this.sharedResources.set(key, { resource, permissions, owner: this.currentUser });
  }

  canAccess(userId, resourceKey) {
    const res = this.sharedResources.get(resourceKey);
    if (!res) return false;
    if (res.owner === userId) return true;
    const user = this.users.get(userId);
    return user && (user.role === 'admin' || res.permissions.includes('read'));
  }

  listUsers() {
    return Array.from(this.users.values()).map(u => ({ id: u.id, name: u.name, role: u.role }));
  }
}

export function createMultiUserEngine() {
  const engine = new MultiUserEngine();
  engine.createUser('owner', 'Primary User', 'admin');
  engine.createUser('guest', 'Guest', 'limited');
  return engine;
}

module.exports = { MultiUserEngine, createMultiUserEngine };

console.log('MultiUserEngine loaded');
