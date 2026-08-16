/* 四点透视校准 */
class Calibration {
  constructor() {
    this.corners = [null, null, null, null];
    this.active = false;
    this.currentPoint = 0;
    this.matrix = null;
    this.outputW = 540;
    this.outputH = 960;
  }

  start() {
    this.corners = [null, null, null, null];
    this.currentPoint = 0;
    this.active = true;
    this.matrix = null;
  }

  setCorner(index, x, y) {
    this.corners[index] = { x, y };
    this.currentPoint = this.corners.findIndex(c => c === null);
  }

  addPoint(x, y) {
    const idx = this.corners.findIndex(c => c === null);
    if (idx === -1) return false;
    this.corners[idx] = { x, y };
    this.currentPoint = this.corners.findIndex(c => c === null);
    if (this.currentPoint === -1) {
      this.computeMatrix();
    }
    return true;
  }

  isComplete() {
    return this.corners.every(c => c !== null);
  }

  computeMatrix() {
    if (!this.isComplete()) return null;
    const [tl, tr, br, bl] = this.corners;
    const src = cv.matFromArray(4, 1, cv.CV_32FC2, [
      tl.x, tl.y, tr.x, tr.y, br.x, br.y, bl.x, bl.y
    ]);
    const dst = cv.matFromArray(4, 1, cv.CV_32FC2, [
      0, 0, this.outputW, 0, this.outputW, this.outputH, 0, this.outputH
    ]);
    this.matrix = cv.getPerspectiveTransform(src, dst);
    src.delete();
    dst.delete();
    return this.matrix;
  }

  warp(srcMat, dstMat) {
    if (!this.matrix) return false;
    const dsize = new cv.Size(this.outputW, this.outputH);
    cv.warpPerspective(srcMat, dstMat, this.matrix, dsize, cv.INTER_LINEAR, cv.BORDER_CONSTANT);
    return true;
  }

  getROI(mat, region) {
    const { x, y, w, h } = region;
    const rx = Math.floor(x * mat.cols);
    const ry = Math.floor(y * mat.rows);
    const rw = Math.floor(w * mat.cols);
    const rh = Math.floor(h * mat.rows);
    return mat.roi(new cv.Rect(rx, ry, rw, rh));
  }

  save() {
    if (!this.isComplete()) return null;
    const data = {
      corners: this.corners,
      outputW: this.outputW,
      outputH: this.outputH
    };
    Config.update({ calibration: data });
    return data;
  }

  load(data) {
    if (!data || !data.corners) return false;
    this.corners = data.corners;
    this.outputW = data.outputW || 540;
    this.outputH = data.outputH || 960;
    this.currentPoint = -1;
    this.active = false;
    this.computeMatrix();
    return true;
  }

  cancel() {
    this.active = false;
    this.corners = [null, null, null, null];
    this.currentPoint = 0;
  }
}
