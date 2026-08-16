/* OpenCV.js 卡牌识别与圣水检测 */
class CardRecognizer {
  constructor(config) {
    this.config = config;
    this.templates = new Map();
    this.threshold = 0.65;
    this.ready = false;
  }

  async loadTemplatesFromStorage() {
    return new Promise((resolve) => {
      if (!indexedDB.databases) { resolve(0); return; }
      const req = indexedDB.open('CR_Templates', 1);
      req.onupgradeneeded = (e) => {
        e.target.result.createObjectStore('templates', { keyPath: 'name' });
      };
      req.onsuccess = (e) => {
        const db = e.target.result;
        const tx = db.transaction('templates', 'readonly');
        const store = tx.objectStore('templates');
        const getAll = store.getAll();
        getAll.onsuccess = () => {
          const items = getAll.result || [];
          items.forEach(item => {
            const img = new Image();
            img.src = item.dataUrl;
            img.onload = () => {
              const mat = cv.imread(img);
              this.templates.set(item.name, mat);
            };
          });
          this.ready = true;
          resolve(items.length);
        };
        getAll.onerror = () => resolve(0);
      };
      req.onerror = () => resolve(0);
    });
  }

  async addTemplate(name, dataUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.src = dataUrl;
      img.onload = () => {
        const mat = cv.imread(img);
        this.templates.set(name, mat);
        const req = indexedDB.open('CR_Templates', 1);
        req.onupgradeneeded = (e) => {
          e.target.result.createObjectStore('templates', { keyPath: 'name' });
        };
        req.onsuccess = (e) => {
          const db = e.target.result;
          const tx = db.transaction('templates', 'readwrite');
          tx.objectStore('templates').put({ name, dataUrl });
          resolve();
        };
        req.onerror = () => reject(req.error);
      };
      img.onerror = reject;
    });
  }

  matchCard(cardMat) {
    let bestName = '未知';
    let bestScore = 0;

    for (const [name, template] of this.templates) {
      try {
        const tH = template.rows, tW = template.cols;
        const cH = cardMat.rows, cW = cardMat.cols;
        if (cH < tH || cW < tW) continue;

        const resized = new cv.Mat();
        cv.resize(cardMat, resized, new cv.Size(tW, tH));
        const result = new cv.Mat();
        cv.matchTemplate(resized, template, result, cv.TM_CCOEFF_NORMED);
        const mm = cv.minMaxLoc(result);
        const score = mm.maxVal;
        if (score > bestScore) {
          bestScore = score;
          bestName = name;
        }
        resized.delete();
        result.delete();
      } catch (e) {
        console.warn('match error', name, e);
      }
    }

    if (bestScore < this.threshold) return '未知';
    return bestName;
  }

  recognize(warpedMat) {
    const state = { handCards: ['未知', '未知', '未知', '未知'], nextCard: '未知' };
    if (!this.ready || this.templates.size === 0) return state;

    try {
      const r = this.config.regions.handCards;
      const handRoi = this._roi(warpedMat, r);
      const cardW = handRoi.cols / 4;
      for (let i = 0; i < 4; i++) {
        const rect = new cv.Rect(
          Math.floor(i * cardW), 0,
          Math.floor(cardW), handRoi.rows
        );
        const cardMat = handRoi.roi(rect);
        state.handCards[i] = this.matchCard(cardMat);
        cardMat.delete();
      }
      handRoi.delete();

      const nextRoi = this._roi(warpedMat, this.config.regions.nextCard);
      state.nextCard = this.matchCard(nextRoi);
      nextRoi.delete();
    } catch (e) {
      console.warn('recognize error', e);
    }

    return state;
  }

  detectElixir(warpedMat) {
    try {
      const r = this.config.regions.elixirBar;
      const bar = this._roi(warpedMat, r);
      const hsv = new cv.Mat();
      cv.cvtColor(bar, hsv, cv.COLOR_RGBA2RGB);
      cv.cvtColor(hsv, hsv, cv.COLOR_RGB2HSV);

      const low = new cv.Mat(hsv.rows, hsv.cols, hsv.type(), [120, 80, 80, 0]);
      const high = new cv.Mat(hsv.rows, hsv.cols, hsv.type(), [170, 255, 255, 255]);
      const mask = new cv.Mat();
      cv.inRange(hsv, low, high, mask);

      const cols = mask.cols;
      const segments = 10;
      const segW = cols / segments;
      let filled = 0;
      for (let i = 0; i < segments; i++) {
        const seg = mask.roi(new cv.Rect(
          Math.floor(i * segW), 0,
          Math.floor(segW), mask.rows
        ));
        const count = cv.countNonZero(seg);
        if (count > seg.size().width * seg.size().height * 0.3) {
          filled = i + 1;
        }
        seg.delete();
      }

      bar.delete(); hsv.delete(); low.delete(); high.delete(); mask.delete();
      return Math.min(filled, 10);
    } catch (e) {
      console.warn('elixir detect error', e);
      return 0;
    }
  }

  _roi(mat, r) {
    const x = Math.floor(r.x * mat.cols);
    const y = Math.floor(r.y * mat.rows);
    const w = Math.floor(r.w * mat.cols);
    const h = Math.floor(r.h * mat.rows);
    return mat.roi(new cv.Rect(x, y, w, h));
  }
}
