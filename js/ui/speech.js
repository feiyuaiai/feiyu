/* 语音播报封装 */
class SpeechManager {
  constructor() {
    this.enabled = false;
    this.lastSpoken = '';
    this.synth = window.speechSynthesis;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) this.synth.cancel();
    return this.enabled;
  }

  speak(text) {
    if (!this.enabled || !text || text === this.lastSpoken) return;
    this.lastSpoken = text;
    try {
      this.synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN';
      u.rate = 1.2;
      u.volume = 1;
      this.synth.speak(u);
    } catch (e) {
      console.warn('speech error', e);
    }
  }

  reset() {
    this.lastSpoken = '';
  }
}
