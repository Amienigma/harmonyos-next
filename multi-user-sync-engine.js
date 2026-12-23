/**
 * Multi-User Sync Engine for HarmonyOS NEXT Simulator
 * Handles state synchronization across simulated multi-user sessions.
 */

class MultiUserSyncEngine {
  constructor() {
    this.users = new Map();
    this.sharedState = {};
  }

  registerUser(id, initialState = {}) {
    this.users.set(id, { state: initialState, lastSync: Date.now() });
  }

  syncUser(id, localState) {
    const user = this.users.get(id);
    if (!user) return null;
    const merged = { ...this.sharedState, ...localState };
    this.sharedState = merged;
    user.state = merged;
    user.lastSync = Date.now();
    return merged;
  }

  broadcastUpdate(key, value) {
    this.sharedState[key] = value;
    this.users.forEach(u => { u.state[key] = value; });
  }

  getUserState(id) {
    return this.users.get(id)?.state || null;
  }

  listActiveUsers() {
    return Array.from(this.users.keys());
  }
}

module.exports = MultiUserSyncEngine;
