/**
 * High-precision Game Loop utilizing requestAnimationFrame.
 * Computes delta time (dt) in seconds for frame-rate-independent physics.
 */
export class GameLoop {
  /**
   * @param {function(number): void} update Callback receiving delta time in seconds
   * @param {function(): void} render Callback for rendering current state
   * @param {number} [maxDeltaTime=0.1] Safety cap to reduce (though not guarantee prevention of) collision tunneling
   */
  constructor(update, render, maxDeltaTime = 0.1) {
    this.update = update;
    this.render = render;
    this.maxDeltaTime = maxDeltaTime;
    this.lastTime = 0;
    this.isRunning = false;
    this.rafId = null;

    this.tick = this.tick.bind(this);
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
  }

  stop() {
    if (!this.isRunning) return;
    this.isRunning = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  tick(currentTime) {
    if (!this.isRunning) return;

    // Delta time in seconds
    let dt = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    // Note: Capping dt prevents massive jumps when tab loses focus, reducing tunneling risk,
    // but does not mathematically guarantee prevention of tunneling for high-speed small objects.
    if (dt > this.maxDeltaTime) {
      dt = this.maxDeltaTime;
    }

    this.update(dt);
    this.render();

    this.rafId = requestAnimationFrame(this.tick);
  }
}
