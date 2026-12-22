/**
 * ThemeSyncEngine - Cross-device theme synchronization and dynamic adaptation
 * for HarmonyOS NEXT simulator.
 * Handles color schemes, icon packs, and real-time preview updates.
 * 
 * @module ThemeSyncEngine
 * @version 1.0.0
 * @date 2026-12-21
 */

export class ThemeSyncEngine {
  constructor() {
    this.themes = new Map();
    this.currentTheme = null;
    this.listeners = [];
    this.syncQueue = [];
  }

  registerTheme(id, definition) {
    this.themes.set(id, {
      id,
      colors: definition.colors || {},
      icons: definition.icons || {},
      typography: definition.typography || {},
      spacing: definition.spacing || {},
      version: definition.version || 1
    });
  }

  applyTheme(id) {
    const theme = this.themes.get(id);
    if (!theme) return false;
    this.currentTheme = theme;
    this.notifyListeners('themeChanged', theme);
    return true;
  }

  getCurrentTheme() {
    return this.currentTheme;
  }

  onChange(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  notifyListeners(event, data) {
    this.listeners.forEach(l => l(event, data));
  }

  // Dynamic adaptation based on time or battery
  adaptForContext(context) {
    if (!this.currentTheme) return;
    const adapted = { ...this.currentTheme };
    if (context.timeOfDay === 'night') {
      adapted.colors = this.darkenColors(adapted.colors);
    }
    if (context.battery < 20) {
      adapted.colors.accent = '#888888'; // dim
    }
    this.notifyListeners('adapted', adapted);
    return adapted;
  }

  darkenColors(colors) {
    const darkened = {};
    for (const [k, v] of Object.entries(colors)) {
      darkened[k] = this.adjustBrightness(v, -0.3);
    }
    return darkened;
  }

  adjustBrightness(hex, amount) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, Math.max(0, (num >> 16) + amount * 255));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + amount * 255));
    const b = Math.min(255, Math.max(0, (num & 0x0000FF) + amount * 255));
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
  }

  syncToDevice(deviceId, themeId) {
    this.syncQueue.push({ deviceId, themeId, timestamp: Date.now() });
    // Simulate sync
    setTimeout(() => {
      this.notifyListeners('synced', { deviceId, themeId });
    }, 500);
  }

  getAvailableThemes() {
    return Array.from(this.themes.values()).map(t => ({ id: t.id, version: t.version }));
  }

  exportTheme(id) {
    return JSON.stringify(this.themes.get(id));
  }

  importTheme(json) {
    const theme = JSON.parse(json);
    this.registerTheme(theme.id, theme);
  }
}

export class AdvancedThemeEngine extends ThemeSyncEngine {
  constructor() {
    super();
    this.transitions = new Map();
  }

  setTransition(from, to, durationMs) {
    this.transitions.set(`${from}-${to}`, durationMs);
  }

  applyWithTransition(id) {
    const prev = this.currentTheme?.id;
    const success = this.applyTheme(id);
    if (success && prev) {
      const dur = this.transitions.get(`${prev}-${id}`) || 300;
      this.notifyListeners('transition', { from: prev, to: id, duration: dur });
    }
    return success;
  }

  generateVariant(baseId, adjustments) {
    const base = this.themes.get(baseId);
    if (!base) return null;
    const variant = JSON.parse(JSON.stringify(base));
    variant.id = `${baseId}-variant-${Date.now()}`;
    Object.assign(variant.colors, adjustments.colors || {});
    this.registerTheme(variant.id, variant);
    return variant;
  }
}

export const ThemePresets = {
  harmony: {
    colors: { primary: '#007DFF', background: '#F5F5F5', text: '#000000', accent: '#00C853' },
    typography: { fontFamily: 'HarmonyOS Sans', baseSize: 16 }
  },
  dark: {
    colors: { primary: '#1A73E8', background: '#121212', text: '#FFFFFF', accent: '#BB86FC' },
    typography: { fontFamily: 'HarmonyOS Sans', baseSize: 16 }
  },
  clearwater: {
    colors: { primary: '#00BCD4', background: '#E0F7FA', text: '#006064', accent: '#FF4081' }
  }
};

console.log('ThemeSyncEngine loaded - harmonyos-next daily addition 2026-12-21');
