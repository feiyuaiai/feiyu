/* 摄像头管理 */
class CameraManager {
  constructor(videoEl) {
    this.video = videoEl;
    this.stream = null;
    this.facing = 'environment';
  }

  async start() {
    if (this.stream) return;
    const constraints = {
      video: {
        facingMode: this.facing,
        width: { ideal: 1280 },
        height: { ideal: 720 }
      },
      audio: false
    };
    try {
      this.stream = await navigator.mediaDevices.getUserMedia(constraints);
      this.video.srcObject = this.stream;
      await new Promise((resolve) => {
        this.video.onloadedmetadata = () => {
          this.video.play();
          resolve();
        };
      });
      return true;
    } catch (err) {
      console.error('摄像头启动失败:', err);
      return false;
    }
  }

  stop() {
    if (this.stream) {
      this.stream.getTracks().forEach(t => t.stop());
      this.stream = null;
    }
  }

  getVideoSize() {
    return { w: this.video.videoWidth, h: this.video.videoHeight };
  }
}
