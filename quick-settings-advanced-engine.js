/**
 * QuickSettingsAdvancedEngine - Enhanced quick settings for HarmonyOS NEXT simulator
 * Supports custom tiles, persistence, and animation states.
 * Daily addition 2026-12-19
 */

class QuickSettingsAdvancedEngine {
  constructor() {
    this.tiles = new Map();
    this.order = [];
    this.expanded = false;
  }

  registerTile(id, config) {
    this.tiles.set(id, {
      id,
      label: config.label,
      icon: config.icon,
      enabled: config.enabled !== false,
      value: config.value,
      type: config.type || 'toggle',
      ...config
    });
    if (!this.order.includes(id)) {
      this.order.push(id);
    }
  }

  toggle(id) {
    const tile = this.tiles.get(id);
    if (tile && tile.type === 'toggle') {
      tile.enabled = !tile.enabled;
      return tile.enabled;
    }
    return null;
  }

  setValue(id, value) {
    const tile = this.tiles.get(id);
    if (tile) {
      tile.value = value;
    }
  }

  getTiles() {
    return this.order.map(id => this.tiles.get(id)).filter(Boolean);
  }

  reorder(newOrder) {
    this.order = newOrder.filter(id => this.tiles.has(id));
  }

  expand() {
    this.expanded = true;
  }

  collapse() {
    this.expanded = false;
  }

  exportState() {
    return {
      order: [...this.order],
      tiles: Object.fromEntries(this.tiles),
      expanded: this.expanded
    };
  }

  importState(state) {
    if (state.order) this.order = state.order;
    if (state.tiles) {
      this.tiles = new Map(Object.entries(state.tiles));
    }
    this.expanded = !!state.expanded;
  }
}

module.exports = { QuickSettingsAdvancedEngine };
