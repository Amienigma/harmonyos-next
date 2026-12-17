/**
 * GestureRecognitionAdvancedEngine
 * Advanced gesture detection for HarmonyOS NEXT simulator,
 * including multi-touch, swipe patterns, and simulated air gestures.
 */

class GestureRecognitionAdvancedEngine {
  constructor() {
    this.listeners = new Map();
    this.activeGestures = [];
    this.gestureHistory = [];
    this.thresholds = {
      swipeMinDistance: 50,
      swipeMaxTime: 500,
      pinchThreshold: 0.1,
      holdTime: 800
    };
  }

  on(event, callback) {
    if (!this.listeners.has(event)) this.listeners.set(event, []);
    this.listeners.get(event).push(callback);
  }

  emit(event, data) {
    (this.listeners.get(event) || []).forEach(cb => cb(data));
  }

  processTouchStart(touches) {
    this.activeGestures = touches.map(t => ({
      id: t.identifier,
      startX: t.clientX,
      startY: t.clientY,
      startTime: Date.now(),
      currentX: t.clientX,
      currentY: t.clientY
    }));
  }

  processTouchMove(touches) {
    touches.forEach(t => {
      const g = this.activeGestures.find(g => g.id === t.identifier);
      if (g) {
        g.currentX = t.clientX;
        g.currentY = t.clientY;
      }
    });
    this.detectOngoing();
  }

  processTouchEnd(touches) {
    touches.forEach(t => {
      const g = this.activeGestures.find(g => g.id === t.identifier);
      if (g) {
        const dx = g.currentX - g.startX;
        const dy = g.currentY - g.startY;
        const dist = Math.sqrt(dx*dx + dy*dy);
        const time = Date.now() - g.startTime;

        if (dist > this.thresholds.swipeMinDistance && time < this.thresholds.swipeMaxTime) {
          const direction = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
          this.emit('swipe', { direction, dist, time });
          this.gestureHistory.push({ type: 'swipe', direction, timestamp: Date.now() });
        } else if (time > this.thresholds.holdTime && dist < 20) {
          this.emit('hold', { duration: time });
        }
      }
    });
    this.activeGestures = this.activeGestures.filter(g => !touches.some(t => t.identifier === g.id));
  }

  detectOngoing() {
    if (this.activeGestures.length === 2) {
      // Pinch detection simplified
      const [a, b] = this.activeGestures;
      const startDist = Math.hypot(a.startX - b.startX, a.startY - b.startY);
      const currDist = Math.hypot(a.currentX - b.currentX, a.currentY - b.currentY);
      const scale = currDist / startDist;
      if (Math.abs(scale - 1) > this.thresholds.pinchThreshold) {
        this.emit('pinch', { scale, isZoomIn: scale > 1 });
      }
    }
  }

  // Simulated air gesture (e.g. from camera or accelerometer)
  processAirGesture(motionData) {
    if (motionData.acceleration && Math.abs(motionData.acceleration.x) > 5) {
      this.emit('air-swipe', { direction: motionData.acceleration.x > 0 ? 'right' : 'left' });
    }
  }

  getRecentGestures(limit = 10) {
    return this.gestureHistory.slice(-limit);
  }

  reset() {
    this.activeGestures = [];
    this.gestureHistory = [];
  }
}

module.exports = GestureRecognitionAdvancedEngine;
