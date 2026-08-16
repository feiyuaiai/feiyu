/* AR 叠加层渲染 */
class OverlayRenderer {
  constructor(previewCanvas, overlayCanvas) {
    this.preview = previewCanvas;
    this.overlay = overlayCanvas;
    this.pCtx = previewCanvas.getContext('2d');
    this.oCtx = overlayCanvas.getContext('2d');
    this.recommendation = null;
    this.pulseTime = 0;
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    [this.preview, this.overlay].forEach(c => {
      c.width = w * dpr;
      c.height = h * dpr;
      c.style.width = w + 'px';
      c.style.height = h + 'px';
    });
    this.pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.oCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  drawPreview(warpedMat) {
    if (!warpedMat) return;
    cv.imshow(this.preview, warpedMat);
  }

  drawCalibration(corners, activePoint) {
    const ctx = this.oCtx;
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    if (corners.filter(Boolean).length >= 2) {
      ctx.strokeStyle = 'rgba(0, 230, 118, 0.6)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      const valid = corners.filter(Boolean);
      valid.forEach((c, i) => {
        if (i === 0) ctx.moveTo(c.x, c.y);
        else ctx.lineTo(c.x, c.y);
      });
      if (valid.length === 4) ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);
    }

    corners.forEach((c, i) => {
      if (!c) return;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 12, 0, Math.PI * 2);
      ctx.fillStyle = i === activePoint ? '#FFD740' : '#00E676';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  }

  drawAR(recommendation) {
    this.recommendation = recommendation;
  }

  render(timestamp) {
    const ctx = this.oCtx;
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    if (!this.recommendation || !this.recommendation.positionLabel) {
      requestAnimationFrame(t => this.render(t));
      return;
    }

    const rec = this.recommendation;
    const [rx, ry] = rec.position;
    const cx = rx * w;
    const cy = ry * h;

    this.pulseTime = timestamp;
    const pulse = (Math.sin(timestamp / 300) + 1) / 2;
    const radius = 28 + pulse * 14;

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(0, 230, 118, ${0.15 + pulse * 0.15})`;
    ctx.fill();
    ctx.strokeStyle = '#00E676';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy); ctx.lineTo(cx + 18, cy);
    ctx.moveTo(cx, cy - 18); ctx.lineTo(cx, cy + 18);
    ctx.stroke();

    ctx.fillStyle = '#00E676';
    ctx.font = 'bold 13px -apple-system, PingFang SC';
    ctx.textAlign = 'center';
    ctx.fillText(rec.positionLabel, cx, cy + radius + 20);

    requestAnimationFrame(t => this.render(t));
  }

  start() {
    requestAnimationFrame(t => this.render(t));
  }
}
