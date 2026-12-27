/**
 * MultiDisplayAdvancedEngine
 * Advanced multi-display management for HarmonyOS NEXT simulator.
 * Supports layout sync, resolution adaptation, and gesture propagation.
 * 
 * @version 2026-12-26
 */

class MultiDisplayAdvancedEngine {
  constructor() {
    this.displays = [];
    this.layouts = new Map();
  }

  addDisplay(id, width, height) {
    this.displays.push({ id, width, height, scale: 1 });
  }

  setLayout(displayId, layout) {
    this.layouts.set(displayId, layout);
  }

  syncLayouts() {
    // Propagate primary layout to secondary displays with scaling
    const primary = this.layouts.get(this.displays[0]?.id);
    if (!primary) return;
    this.displays.slice(1).forEach(d => {
      const scaled = this._scaleLayout(primary, d.width / this.displays[0].width);
      this.layouts.set(d.id, scaled);
    });
  }

  _scaleLayout(layout, factor) {
    return layout.map(item => ({
      ...item,
      x: item.x * factor,
      y: item.y * factor,
      width: item.width * factor,
      height: item.height * factor
    }));
  }

  handleGesture(displayId, gesture) {
    // Propagate or adapt gesture across displays
    return {
      source: displayId,
      adapted: gesture,
      targets: this.displays.map(d => d.id).filter(id => id !== displayId)
    };
  }

  getDisplayInfo() {
    return this.displays.map(d => ({
      ...d,
      hasLayout: this.layouts.has(d.id)
    }));
  }
}

module.exports = MultiDisplayAdvancedEngine;
