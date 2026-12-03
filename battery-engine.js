/**
 * BatteryEngine for HarmonyOS NEXT Simulator
 * Simulates battery drain, charging, and power management.
 * 2026-12-02 daily code addition.
 */

class BatteryEngine {
  constructor() {
    this.level = 100;
    this.charging = false;
    this.drainRate = 0.1; // per minute
  }

  update(minutes) {
    if (this.charging) {
      this.level = Math.min(100, this.level + minutes * 2);
    } else {
      this.level = Math.max(0, this.level - minutes * this.drainRate);
    }
  }

  setCharging(isCharging) {
    this.charging = isCharging;
  }

  getLevel() {
    return Math.round(this.level);
  }

  setDrainRate(rate) {
    this.drainRate = Math.max(0, rate);
  }

  getStatus() {
    return {
      level: this.getLevel(),
      charging: this.charging,
      estimatedTime: this.level / this.drainRate
    };
  }

  reset() {
    this.level = 100;
    this.charging = false;
  }
}

module.exports = { BatteryEngine };
