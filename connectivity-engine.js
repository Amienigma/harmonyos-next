/**
 * ConnectivityEngine - Network and connectivity management for HarmonyOS NEXT simulator
 * Handles WiFi, cellular, bluetooth simulation, signal strength, and offline modes.
 */

export class ConnectivityEngine {
  constructor() {
    this.wifi = { enabled: true, ssid: 'HarmonyNet', signal: 4, connected: true };
    this.cellular = { enabled: true, type: '5G', signal: 3, carrier: 'Harmony Mobile' };
    this.bluetooth = { enabled: false, devices: [], connected: false };
    this.airplaneMode = false;
    this.vpn = { enabled: false, server: null };
    this.listeners = [];
  }

  setWifi(enabled, ssid = null) {
    this.wifi.enabled = enabled;
    if (ssid) this.wifi.ssid = ssid;
    this.wifi.connected = enabled;
    this.notify('wifi', this.wifi);
    return this.wifi;
  }

  setWifiSignal(level) {
    this.wifi.signal = Math.max(0, Math.min(5, level));
    this.notify('wifi-signal', this.wifi.signal);
  }

  setCellular(enabled, type = '5G') {
    this.cellular.enabled = enabled;
    this.cellular.type = type;
    this.notify('cellular', this.cellular);
    return this.cellular;
  }

  setCellularSignal(level) {
    this.cellular.signal = Math.max(0, Math.min(5, level));
    this.notify('cellular-signal', this.cellular.signal);
  }

  toggleBluetooth() {
    this.bluetooth.enabled = !this.bluetooth.enabled;
    this.notify('bluetooth', this.bluetooth);
    return this.bluetooth.enabled;
  }

  pairBluetoothDevice(name, address) {
    if (!this.bluetooth.enabled) return null;
    const device = { name, address, paired: true, connected: false };
    this.bluetooth.devices.push(device);
    this.notify('bluetooth-device', device);
    return device;
  }

  connectBluetooth(address) {
    const device = this.bluetooth.devices.find(d => d.address === address);
    if (device) {
      device.connected = true;
      this.bluetooth.connected = true;
      this.notify('bluetooth-connect', device);
    }
    return device;
  }

  setAirplaneMode(enabled) {
    this.airplaneMode = enabled;
    if (enabled) {
      this.wifi.enabled = false;
      this.cellular.enabled = false;
      this.bluetooth.enabled = false;
    }
    this.notify('airplane', enabled);
  }

  setVPN(enabled, server = null) {
    this.vpn.enabled = enabled;
    this.vpn.server = server;
    this.notify('vpn', this.vpn);
  }

  getStatus() {
    return {
      wifi: { ...this.wifi },
      cellular: { ...this.cellular },
      bluetooth: { ...this.bluetooth },
      airplaneMode: this.airplaneMode,
      vpn: { ...this.vpn },
      online: !this.airplaneMode && (this.wifi.connected || this.cellular.enabled)
    };
  }

  onChange(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  notify(type, data) {
    for (const listener of this.listeners) {
      try {
        listener(type, data, this.getStatus());
      } catch (e) {
        console.error('Connectivity listener error', e);
      }
    }
  }

  simulateFluctuation() {
    if (this.wifi.enabled) {
      this.wifi.signal = Math.max(1, Math.min(5, this.wifi.signal + (Math.random() > 0.5 ? 1 : -1)));
    }
    if (this.cellular.enabled) {
      this.cellular.signal = Math.max(1, Math.min(5, this.cellular.signal + (Math.random() > 0.5 ? 1 : -1)));
    }
    this.notify('fluctuation', this.getStatus());
  }

  dataUsage = { wifi: 0, cellular: 0 };

  recordUsage(bytes, type = 'wifi') {
    if (type === 'wifi') this.dataUsage.wifi += bytes;
    else this.dataUsage.cellular += bytes;
  }

  getDataUsage() {
    return { ...this.dataUsage };
  }
}

export default ConnectivityEngine;
