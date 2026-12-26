/**
 * DisplaySyncEngine - Handles multi-display synchronization, mirroring, and extended desktop modes for HarmonyOS NEXT simulator.
 * Daily addition 2026-12-25.
 */
export class DisplaySyncEngine {
  constructor() {
    this.displays = new Map();
    this.syncMode = 'extended'; // mirror, extended, single
    this.primaryDisplay = null;
  }

  registerDisplay(id, config) {
    this.displays.set(id, {
      id,
      resolution: config.resolution || [1920, 1080],
      refreshRate: config.refreshRate || 60,
      position: config.position || [0, 0],
      active: true
    });
    if (!this.primaryDisplay) this.primaryDisplay = id;
  }

  setSyncMode(mode) {
    this.syncMode = mode;
    this.applySync();
  }

  applySync() {
    if (this.syncMode === 'mirror') {
      this.displays.forEach(display => {
        if (display.id !== this.primaryDisplay) {
          display.mirroring = this.primaryDisplay;
        }
      });
    }
  }

  getLayout() {
    return Array.from(this.displays.values());
  }

  // Additional methods for full functionality
  updateDisplayPosition(id, x, y) {
    const display = this.displays.get(id);
    if (display) display.position = [x, y];
  }

  getActiveDisplays() {
    return Array.from(this.displays.values()).filter(d => d.active);
  }
}

export default DisplaySyncEngine;
