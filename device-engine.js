/**
 * DeviceEngine - Simulates device hardware features like battery, sensors,
 * connectivity, and system stats for HarmonyOS NEXT simulator.
 */
class DeviceEngine {
  constructor() {
    this.battery = { level: 85, charging: false, temperature: 32 };
    this.network = { type: 'wifi', strength: 80, connected: true };
    this.sensors = {
      accelerometer: { x: 0, y: 0, z: 9.8 },
      gyroscope: { x: 0, y: 0, z: 0 },
      light: 500
    };
    this.cpu = { usage: 25, cores: 8 };
    this.memory = { total: 8192, used: 3200 };
    this.listeners = [];
  }

  updateBattery(level, charging) {
    this.battery.level = Math.max(0, Math.min(100, level));
    this.battery.charging = charging;
    this.notify('battery');
  }

  simulateBatteryDrain(rate = 0.1) {
    if (!this.battery.charging) {
      this.battery.level = Math.max(0, this.battery.level - rate);
      this.notify('battery');
    }
  }

  setNetwork(type, strength) {
    this.network.type = type;
    this.network.strength = strength;
    this.network.connected = strength > 0;
    this.notify('network');
  }

  updateSensor(type, data) {
    if (this.sensors[type]) {
      Object.assign(this.sensors[type], data);
      this.notify('sensor', { type, data });
    }
  }

  getSystemStats() {
    return {
      battery: this.battery,
      network: this.network,
      cpu: this.cpu,
      memory: this.memory,
      sensors: this.sensors,
      timestamp: Date.now()
    };
  }

  addListener(callback) {
    this.listeners.push(callback);
  }

  removeListener(callback) {
    this.listeners = this.listeners.filter(l => l !== callback);
  }

  notify(event, data) {
    this.listeners.forEach(l => l(event, data || this.getSystemStats()));
  }

  reset() {
    this.battery = { level: 100, charging: true, temperature: 30 };
    this.network = { type: 'wifi', strength: 100, connected: true };
    this.notify('reset');
  }
}

export default DeviceEngine;
