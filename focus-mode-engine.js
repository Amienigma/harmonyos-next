/**
 * FocusModeEngine - Manages focus sessions, Do Not Disturb, and app prioritization for HarmonyOS NEXT simulator
 */
class FocusModeEngine {
  constructor() {
    this.active = false;
    this.sessionStart = null;
    this.allowedApps = new Set();
    this.duration = 25 * 60 * 1000; // pomodoro default
    this.history = [];
  }

  start(allowed = [], minutes = 25) {
    this.active = true;
    this.sessionStart = Date.now();
    this.duration = minutes * 60 * 1000;
    this.allowedApps = new Set(allowed);
    this.history.push({ start: this.sessionStart, allowed: [...allowed], planned: this.duration });
    return { status: 'started', endsAt: this.sessionStart + this.duration };
  }

  stop() {
    if (!this.active) return { status: 'idle' };
    const duration = Date.now() - this.sessionStart;
    this.active = false;
    this.history[this.history.length - 1].actual = duration;
    return { status: 'stopped', duration };
  }

  isAppAllowed(packageName) {
    if (!this.active) return true;
    if (Date.now() > this.sessionStart + this.duration) {
      this.stop();
      return true;
    }
    return this.allowedApps.has(packageName) || this.allowedApps.size === 0;
  }

  getRemaining() {
    if (!this.active) return 0;
    return Math.max(0, this.sessionStart + this.duration - Date.now());
  }

  addAllowed(app) {
    this.allowedApps.add(app);
  }

  getStats() {
    const total = this.history.reduce((sum, h) => sum + (h.actual || 0), 0);
    return {
      sessions: this.history.length,
      totalFocusMs: total,
      averageSession: this.history.length ? total / this.history.length : 0
    };
  }
}

module.exports = { FocusModeEngine };
