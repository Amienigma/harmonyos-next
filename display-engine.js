/**
 * DisplayEngine for HarmonyOS NEXT Simulator
 * Manages screen properties, brightness, color temperature, refresh rate,
 * and display modes for the phone/tablet simulator.
 *
 * Features:
 * - Brightness and auto-brightness simulation
 * - Color temperature adjustment
 * - Refresh rate control
 * - Dark mode and eye comfort modes
 * - Resolution and DPI handling
 * - Power consumption estimation
 */
class DisplayEngine {
  constructor() {
    this.brightness = 0.8;
    this.autoBrightness = true;
    this.colorTemperature = 6500; // Kelvin
    this.refreshRate = 120;
    this.darkMode = false;
    this.eyeComfort = false;
    this.resolution = { width: 1080, height: 2400 };
    this.dpi = 480;
    this.listeners = [];
  }

  setBrightness(level) {
    this.brightness = Math.max(0, Math.min(1, level));
    this.notify('brightness', this.brightness);
  }

  setAutoBrightness(enabled) {
    this.autoBrightness = !!enabled;
    this.notify('autoBrightness', this.autoBrightness);
  }

  setColorTemperature(kelvin) {
    this.colorTemperature = Math.max(2000, Math.min(10000, kelvin));
    this.notify('colorTemperature', this.colorTemperature);
  }

  setRefreshRate(hz) {
    this.refreshRate = [60, 90, 120].includes(hz) ? hz : 60;
    this.notify('refreshRate', this.refreshRate);
  }

  setDarkMode(enabled) {
    this.darkMode = !!enabled;
    this.notify('darkMode', this.darkMode);
  }

  setEyeComfort(enabled) {
    this.eyeComfort = !!enabled;
    if (enabled) this.setColorTemperature(3500);
    this.notify('eyeComfort', this.eyeComfort);
  }

  setResolution(width, height) {
    this.resolution = { width, height };
    this.notify('resolution', this.resolution);
  }

  getState() {
    return {
      brightness: this.brightness,
      autoBrightness: this.autoBrightness,
      colorTemperature: this.colorTemperature,
      refreshRate: this.refreshRate,
      darkMode: this.darkMode,
      eyeComfort: this.eyeComfort,
      resolution: this.resolution,
      dpi: this.dpi
    };
  }

  estimatePowerUsage() {
    const base = 1.2; // watts
    const brightnessFactor = this.brightness * 1.5;
    const refreshFactor = (this.refreshRate - 60) / 60 * 0.3;
    return base + brightnessFactor + refreshFactor;
  }

  applyPreset(name) {
    const presets = {
      outdoor: { brightness: 1.0, colorTemperature: 6500 },
      night: { brightness: 0.3, colorTemperature: 3000, eyeComfort: true },
      reading: { brightness: 0.5, colorTemperature: 4000, darkMode: true },
      gaming: { brightness: 0.9, refreshRate: 120 }
    };
    const p = presets[name];
    if (p) {
      if (p.brightness !== undefined) this.setBrightness(p.brightness);
      if (p.colorTemperature !== undefined) this.setColorTemperature(p.colorTemperature);
      if (p.eyeComfort !== undefined) this.setEyeComfort(p.eyeComfort);
      if (p.darkMode !== undefined) this.setDarkMode(p.darkMode);
      if (p.refreshRate !== undefined) this.setRefreshRate(p.refreshRate);
    }
  }

  on(event, callback) {
    this.listeners.push({ event, callback });
  }

  notify(event, data) {
    this.listeners.filter(l => l.event === event).forEach(l => l.callback(data));
  }

  calibrate() {
    // Placeholder calibration
    return {
      status: 'calibrated',
      gamma: 2.2,
      whitePoint: this.colorTemperature
    };
  }

  getMetrics() {
    return {
      powerEstimate: this.estimatePowerUsage(),
      currentMode: this.darkMode ? 'dark' : 'light',
      effectiveDPI: this.dpi
    };
  }

  reset() {
    this.brightness = 0.8;
    this.autoBrightness = true;
    this.colorTemperature = 6500;
    this.refreshRate = 120;
    this.darkMode = false;
    this.eyeComfort = false;
    this.notify('reset', this.getState());
  }

  // Extended
  simulateAmbientLight(lux) {
    if (this.autoBrightness) {
      const brightness = Math.min(1, lux / 1000);
      this.setBrightness(brightness);
    }
  }

  exportConfig() {
    return JSON.stringify(this.getState());
  }

  importConfig(json) {
    const state = JSON.parse(json);
    Object.assign(this, state);
    this.notify('import', state);
  }
}

module.exports = DisplayEngine;
