/**
 * StorageEngine - Persistent storage simulation for HarmonyOS NEXT simulator
 * Provides local storage, preferences, and data persistence across sessions.
 */

class StorageEngine {
  constructor() {
    this.storage = new Map();
    this.preferences = new Map();
    this.listeners = new Map();
  }

  /**
   * Set a value in storage
   */
  set(key, value) {
    const oldValue = this.storage.get(key);
    this.storage.set(key, {
      value,
      timestamp: Date.now(),
      type: typeof value
    });
    this._notify(key, value, oldValue);
    return true;
  }

  /**
   * Get a value from storage
   */
  get(key, defaultValue = null) {
    const item = this.storage.get(key);
    return item ? item.value : defaultValue;
  }

  /**
   * Remove a key
   */
  remove(key) {
    const existed = this.storage.has(key);
    this.storage.delete(key);
    if (existed) this._notify(key, null, undefined);
    return existed;
  }

  /**
   * Clear all storage
   */
  clear() {
    const keys = Array.from(this.storage.keys());
    this.storage.clear();
    keys.forEach(key => this._notify(key, null, undefined));
  }

  /**
   * Get all keys
   */
  keys() {
    return Array.from(this.storage.keys());
  }

  /**
   * Check if key exists
   */
  has(key) {
    return this.storage.has(key);
  }

  /**
   * Get storage size
   */
  size() {
    return this.storage.size;
  }

  /**
   * Set preference (typed settings)
   */
  setPreference(key, value, type = 'string') {
    this.preferences.set(key, { value, type, updatedAt: Date.now() });
    return true;
  }

  /**
   * Get preference
   */
  getPreference(key, defaultValue = null) {
    const pref = this.preferences.get(key);
    return pref ? pref.value : defaultValue;
  }

  /**
   * Subscribe to changes
   */
  subscribe(key, callback) {
    if (!this.listeners.has(key)) {
      this.listeners.set(key, new Set());
    }
    this.listeners.get(key).add(callback);
    return () => this.listeners.get(key)?.delete(callback);
  }

  _notify(key, newValue, oldValue) {
    const listeners = this.listeners.get(key);
    if (listeners) {
      listeners.forEach(cb => {
        try {
          cb(newValue, oldValue, key);
        } catch (e) {
          console.error('Storage listener error:', e);
        }
      });
    }
  }

  /**
   * Export all data
   */
  export() {
    return {
      storage: Object.fromEntries(
        Array.from(this.storage.entries()).map(([k, v]) => [k, v.value])
      ),
      preferences: Object.fromEntries(this.preferences),
      exportedAt: Date.now()
    };
  }

  /**
   * Import data
   */
  import(data) {
    if (data.storage) {
      for (const [key, value] of Object.entries(data.storage)) {
        this.set(key, value);
      }
    }
    if (data.preferences) {
      for (const [key, pref] of Object.entries(data.preferences)) {
        this.preferences.set(key, pref);
      }
    }
  }

  /**
   * Get metadata for a key
   */
  getMetadata(key) {
    const item = this.storage.get(key);
    if (!item) return null;
    return {
      timestamp: item.timestamp,
      type: item.type,
      size: JSON.stringify(item.value).length
    };
  }

  /**
   * Simulate disk usage
   */
  getUsage() {
    let totalSize = 0;
    for (const item of this.storage.values()) {
      totalSize += JSON.stringify(item.value).length;
    }
    return {
      keys: this.storage.size,
      estimatedBytes: totalSize,
      preferences: this.preferences.size
    };
  }
}

// Global instance for simulator
const storageEngine = new StorageEngine();

module.exports = { StorageEngine, storageEngine };
export { StorageEngine, storageEngine };
export default StorageEngine;
