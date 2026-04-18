/**
 * Frame rate monitor for development diagnostics.
 * Not used in production rendering import only when profiling.
 */

class PerformanceMonitor {
  private frameCount = 0;
  private lastTime = 0;
  private fps = 0;
  private frameTime = 0;

  update(timestamp: number) {
    this.frameCount++;
    if (timestamp - this.lastTime >= 1000) {
      this.fps = this.frameCount;
      this.frameCount = 0;
      this.lastTime = timestamp;
    }
  }

  getFPS(): number {
    return this.fps;
  }

  getFrameTime(): number {
    return this.frameTime;
  }

  measureFrameTime(callback: () => void) {
    const start = performance.now();
    callback();
    this.frameTime = performance.now() - start;
  }

  logStats() {
    if (process.env.NODE_ENV === "development") {
      console.log(
        `FPS: ${this.fps} | Frame Time: ${this.frameTime.toFixed(2)}ms`,
      );
    }
  }
}

export const performanceMonitor = new PerformanceMonitor();
