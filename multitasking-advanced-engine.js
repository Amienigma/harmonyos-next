/**
 * MultitaskingAdvancedEngine - Advanced multitasking simulation for HarmonyOS NEXT
 * Window management, split screen, freeform, gesture handling.
 */
class MultitaskingAdvancedEngine {
  constructor() {
    this.windows = [];
    this.layout = 'single';
    this.activeWindow = null;
    this.history = [];
  }

  createWindow(appId, bounds) {
    const window = {
      id: 'win_' + Date.now() + '_' + Math.random().toString(36).slice(2),
      appId,
      bounds: bounds || { x: 0, y: 0, width: 360, height: 640 },
      state: 'normal',
      zIndex: this.windows.length
    };
    this.windows.push(window);
    this.activeWindow = window.id;
    this.history.push({ action: 'create', windowId: window.id });
    return window;
  }

  splitScreen(win1Id, win2Id, orientation = 'vertical') {
    const w1 = this.windows.find(w => w.id === win1Id);
    const w2 = this.windows.find(w => w.id === win2Id);
    if (!w1 || !w2) return false;
    if (orientation === 'vertical') {
      w1.bounds = { x: 0, y: 0, width: 180, height: 640 };
      w2.bounds = { x: 180, y: 0, width: 180, height: 640 };
    } else {
      w1.bounds = { x: 0, y: 0, width: 360, height: 320 };
      w2.bounds = { x: 0, y: 320, width: 360, height: 320 };
    }
    this.layout = 'split';
    return true;
  }

  freeform(windowId, bounds) {
    const w = this.windows.find(w => w.id === windowId);
    if (w) {
      w.bounds = bounds;
      w.state = 'freeform';
      this.layout = 'freeform';
    }
    return w;
  }

  focusWindow(windowId) {
    const w = this.windows.find(w => w.id === windowId);
    if (w) {
      w.zIndex = Math.max(...this.windows.map(win => win.zIndex)) + 1;
      this.activeWindow = windowId;
      this.history.push({ action: 'focus', windowId });
    }
    return w;
  }

  closeWindow(windowId) {
    this.windows = this.windows.filter(w => w.id !== windowId);
    if (this.activeWindow === windowId) {
      this.activeWindow = this.windows.length ? this.windows[this.windows.length - 1].id : null;
    }
    this.history.push({ action: 'close', windowId });
  }

  getLayout() {
    return {
      layout: this.layout,
      windows: this.windows.map(w => ({ id: w.id, appId: w.appId, bounds: w.bounds, state: w.state })),
      active: this.activeWindow
    };
  }

  // Advanced features
  snapToEdge(windowId, edge) {
    const w = this.windows.find(w => w.id === windowId);
    if (!w) return;
    const screen = { width: 360, height: 640 };
    switch (edge) {
      case 'left': w.bounds = { x: 0, y: 0, width: 180, height: 640 }; break;
      case 'right': w.bounds = { x: 180, y: 0, width: 180, height: 640 }; break;
      case 'top': w.bounds = { x: 0, y: 0, width: 360, height: 320 }; break;
      case 'bottom': w.bounds = { x: 0, y: 320, width: 360, height: 320 }; break;
    }
    w.state = 'snapped';
  }

  minimize(windowId) {
    const w = this.windows.find(w => w.id === windowId);
    if (w) w.state = 'minimized';
  }

  restore(windowId) {
    const w = this.windows.find(w => w.id === windowId);
    if (w) w.state = 'normal';
  }

  getRecentApps() {
    const apps = new Set(this.history.filter(h => h.action === 'focus').map(h => {
      const win = this.windows.find(w => w.id === h.windowId);
      return win ? win.appId : null;
    }).filter(Boolean));
    return Array.from(apps).slice(-5);
  }
}

// Utilities
function calculateOverlap(b1, b2) {
  const xOverlap = Math.max(0, Math.min(b1.x + b1.width, b2.x + b2.width) - Math.max(b1.x, b2.x));
  const yOverlap = Math.max(0, Math.min(b1.y + b1.height, b2.y + b2.height) - Math.max(b1.y, b2.y));
  return xOverlap * yOverlap;
}

class GestureHandler {
  constructor(engine) {
    this.engine = engine;
  }

  onSwipe(direction, windowId) {
    if (direction === 'up') this.engine.minimize(windowId);
    if (direction === 'down') this.engine.restore(windowId);
  }

  onPinch(scale, windowId) {
    const w = this.engine.windows.find(w => w.id === windowId);
    if (w) {
      w.bounds.width *= scale;
      w.bounds.height *= scale;
    }
  }
}

// Export
module.exports = {
  MultitaskingAdvancedEngine,
  calculateOverlap,
  GestureHandler
};

// Additional substantial code
class WindowManager {
  constructor() {
    this.engine = new MultitaskingAdvancedEngine();
  }

  arrangeGrid(appIds) {
    const cols = Math.ceil(Math.sqrt(appIds.length));
    appIds.forEach((appId, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      this.engine.createWindow(appId, {
        x: col * 120,
        y: row * 160,
        width: 100,
        height: 140
      });
    });
  }
}

function serializeLayout(engine) {
  return JSON.stringify(engine.getLayout());
}

function deserializeLayout(engine, json) {
  const layout = JSON.parse(json);
  engine.windows = layout.windows;
  engine.layout = layout.layout;
  engine.activeWindow = layout.active;
}

class TaskSwitcher {
  constructor(engine) {
    this.engine = engine;
  }

  cycleNext() {
    const ids = this.engine.windows.map(w => w.id);
    const current = ids.indexOf(this.engine.activeWindow);
    const next = ids[(current + 1) % ids.length];
    this.engine.focusWindow(next);
  }
}

module.exports.WindowManager = WindowManager;
module.exports.TaskSwitcher = TaskSwitcher;

// More
class SplitScreenManager {
  constructor(engine) {
    this.engine = engine;
  }

  enable(orientation) {
    if (this.engine.windows.length >= 2) {
      this.engine.splitScreen(this.engine.windows[0].id, this.engine.windows[1].id, orientation);
    }
  }
}

function detectConflicts(windows) {
  const conflicts = [];
  for (let i = 0; i < windows.length; i++) {
    for (let j = i + 1; j < windows.length; j++) {
      if (calculateOverlap(windows[i].bounds, windows[j].bounds) > 0) {
        conflicts.push([windows[i].id, windows[j].id]);
      }
    }
  }
  return conflicts;
}

class LayoutAnimator {
  animateTransition(from, to, duration = 300) {
    // Animation stub
    return { from, to, duration };
  }
}

module.exports.SplitScreenManager = SplitScreenManager;
module.exports.LayoutAnimator = LayoutAnimator;
