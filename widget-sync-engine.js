/**
 * WidgetSyncEngine - Synchronizes widgets across devices in HarmonyOS NEXT simulator.
 */
class WidgetSyncEngine {
  constructor() {
    this.widgets = new Map();
    this.syncQueue = [];
    this.devices = new Set();
    this.lastSync = null;
  }

  registerWidget(id, config) {
    this.widgets.set(id, {
      ...config,
      lastUpdated: Date.now(),
      version: 1
    });
  }

  updateWidget(id, updates) {
    const widget = this.widgets.get(id);
    if (widget) {
      Object.assign(widget, updates);
      widget.lastUpdated = Date.now();
      widget.version += 1;
      this.queueSync(id);
    }
  }

  queueSync(widgetId) {
    if (!this.syncQueue.includes(widgetId)) {
      this.syncQueue.push(widgetId);
    }
  }

  addDevice(deviceId) {
    this.devices.add(deviceId);
  }

  removeDevice(deviceId) {
    this.devices.delete(deviceId);
  }

  async sync() {
    if (this.syncQueue.length === 0) return { synced: 0 };
    const toSync = [...this.syncQueue];
    this.syncQueue = [];
    const results = [];
    for (const id of toSync) {
      const widget = this.widgets.get(id);
      if (widget) {
        // Simulate sync to devices
        results.push({
          id,
          version: widget.version,
          devices: Array.from(this.devices),
          success: true
        });
      }
    }
    this.lastSync = Date.now();
    return { synced: results.length, results };
  }

  getWidgetState(id) {
    return this.widgets.get(id) || null;
  }

  getAllWidgets() {
    return Array.from(this.widgets.entries()).map(([id, data]) => ({ id, ...data }));
  }

  resolveConflict(local, remote) {
    // Last write wins
    return local.version > remote.version ? local : remote;
  }

  getSyncStatus() {
    return {
      pending: this.syncQueue.length,
      devices: this.devices.size,
      lastSync: this.lastSync,
      widgetCount: this.widgets.size
    };
  }

  clearQueue() {
    this.syncQueue = [];
  }
}

module.exports = WidgetSyncEngine;
