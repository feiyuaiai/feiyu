/* 主控：初始化模块、主循环、状态串联 */
(function () {
  const config = Config.load();

  const video = document.getElementById('video');
  const canvasPreview = document.getElementById('canvas-preview');
  const canvasOverlay = document.getElementById('canvas-overlay');

  const onboarding = document.getElementById('onboarding');
  const main = document.getElementById('main');
  const loading = document.getElementById('loading');
  const loadingText = document.getElementById('loading-text');
  const btnStart = document.getElementById('btn-start');
  const btnSettings = document.getElementById('btn-settings');
  const btnSpeech = document.getElementById('btn-speech');

  const elixirValue = document.getElementById('elixir-value');
  const statusDot = document.getElementById('status-dot');
  const statusText = document.getElementById('status-text');

  const recCard = document.getElementById('recommendation-card');
  const recName = document.getElementById('rec-name');
  const recPosition = document.getElementById('rec-position');
  const recReason = document.getElementById('rec-reason');
  const recAlt = document.getElementById('rec-alt');
  const recRing = document.getElementById('rec-ring');
  const recConfText = document.getElementById('rec-confidence-text');

  const calHint = document.getElementById('calibration-hint');
  const calText = document.getElementById('calibration-text');
  const calPoints = calHint.querySelectorAll('.cal-point');
  const btnCalConfirm = document.getElementById('btn-cal-confirm');
  const btnCalCancel = document.getElementById('btn-cal-cancel');

  let camera, calibration, recognizer, overlay, speech, settings;
  let warpedMat = null;
  let lastRecognize = 0;
  let lastRecCard = '';

  const frameCanvas = document.createElement('canvas');
  const frameCtx = frameCanvas.getContext('2d', { willReadFrequently: true });

  function readFrameMat() {
    const w = video.videoWidth;
    const h = video.videoHeight;
    if (!w || !h) return null;
    frameCanvas.width = w;
    frameCanvas.height = h;
    frameCtx.drawImage(video, 0, 0, w, h);
    return cv.imread(frameCanvas);
  }

  function showLoading(text) {
    loadingText.textContent = text || '加载中...';
    loading.classList.remove('hidden');
  }
  function hideLoading() { loading.classList.add('hidden'); }

  function setStatus(active, text) {
    statusDot.classList.toggle('active', active);
    statusText.textContent = text;
  }

  async function init() {
    showLoading('正在启动摄像头...');
    camera = new CameraManager(video);
    const ok = await camera.start();
    if (!ok) {
      hideLoading();
      alert('无法访问摄像头，请在 Safari 设置中允许摄像头权限');
      return;
    }

    overlay = new OverlayRenderer(canvasPreview, canvasOverlay);
    overlay.resize();
    overlay.start();
    window.addEventListener('resize', () => overlay.resize());

    calibration = new Calibration();
    const saved = Config.load().calibration;
    if (saved) calibration.load(saved);

    recognizer = new CardRecognizer(Config.load());
    const tplCount = await recognizer.loadTemplatesFromStorage();

    speech = new SpeechManager();

    settings = new SettingsUI(recognizer,
      (deck) => { config.deck = deck; },
      () => startCalibration()
    );

    btnSettings.addEventListener('click', () => settings.show());
    btnSpeech.addEventListener('click', () => {
      const on = speech.toggle();
      btnSpeech.classList.toggle('active', on);
      if (on) speech.speak('语音播报已开启');
    });

    canvasOverlay.addEventListener('click', onOverlayClick);

    if (tplCount === 0) {
      setStatus(false, '请上传卡牌模板');
    } else {
      setStatus(true, '就绪');
    }

    hideLoading();
    onboarding.classList.add('hidden');
    main.classList.remove('hidden');
    recCard.classList.remove('hidden');

    requestAnimationFrame(loop);
  }

  function onOverlayClick(e) {
    if (!calibration.active) return;
    const rect = canvasOverlay.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const dpr = window.devicePixelRatio || 1;
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const scale = Math.max(rect.width / vw, rect.height / vh);
    const dispW = vw * scale;
    const dispH = vh * scale;
    const offX = (rect.width - dispW) / 2;
    const offY = (rect.height - dispH) / 2;
    const vx = (x - offX) / scale;
    const vy = (y - offY) / scale;

    calibration.addPoint(vx, vy);
    updateCalibrationUI();
  }

  function startCalibration() {
    calibration.start();
    calHint.classList.remove('hidden');
    updateCalibrationUI();
  }

  function updateCalibrationUI() {
    const labels = ['请点击游戏画面左上角', '请点击游戏画面右上角',
      '请点击游戏画面右下角', '请点击游戏画面左下角'];
    const idx = calibration.currentPoint;
    if (idx === -1) {
      calText.textContent = '四点已选，点击确认完成校准';
    } else {
      calText.textContent = labels[idx] || '继续点击';
    }
    calPoints.forEach((el, i) => {
      el.classList.toggle('active', i === idx);
      el.classList.toggle('done', calibration.corners[i] !== null);
    });
  }

  btnCalConfirm.addEventListener('click', () => {
    if (!calibration.isComplete()) {
      alert('请先点击四个角');
      return;
    }
    calibration.computeMatrix();
    calibration.save();
    calibration.active = false;
    calHint.classList.add('hidden');
    setStatus(true, '已校准');
  });

  btnCalCancel.addEventListener('click', () => {
    calibration.cancel();
    calHint.classList.add('hidden');
  });

  function loop(timestamp) {
    if (!camera || video.readyState < 2) {
      requestAnimationFrame(loop);
      return;
    }

    if (!warpedMat) warpedMat = new cv.Mat();
    const frame = readFrameMat();
    if (!frame) { requestAnimationFrame(loop); return; }

    if (calibration.matrix) {
      calibration.warp(frame, warpedMat);
      overlay.drawPreview(warpedMat);
    } else {
      cv.imshow(canvasPreview, frame);
    }

    if (calibration.active) {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvasOverlay.getBoundingClientRect();
      const scale = Math.max(rect.width / video.videoWidth, rect.height / video.videoHeight);
      const dispW = video.videoWidth * scale;
      const dispH = video.videoHeight * scale;
      const offX = (rect.width - dispW) / 2;
      const offY = (rect.height - dispH) / 2;
      const scaled = calibration.corners.map(c => c ? {
        x: c.x * scale + offX,
        y: c.y * scale + offY
      } : null);
      overlay.drawCalibration(scaled, calibration.currentPoint);
    }

    if (calibration.matrix && recognizer.ready && timestamp - lastRecognize > 400) {
      lastRecognize = timestamp;
      const hand = recognizer.recognize(warpedMat);
      const elixir = recognizer.detectElixir(warpedMat);

      elixirValue.textContent = elixir;

      const state = {
        handCards: hand.handCards,
        elixir,
        phase: 'normal'
      };
      const rec = recommend(state, config.deck);

      updateRecommendationUI(rec);
      overlay.drawAR(rec);

      if (rec.cardName !== lastRecCard && rec.cardName !== '攒圣水') {
        lastRecCard = rec.cardName;
        speech.speak(`建议出${rec.cardName}，放在${rec.positionLabel}`);
      }
    }

    frame.delete();
    requestAnimationFrame(loop);
  }

  function updateRecommendationUI(rec) {
    recName.textContent = rec.cardName;
    recPosition.textContent = rec.positionLabel || '观察中';
    recReason.textContent = rec.reason;
    recAlt.textContent = rec.alternative ? `备选：${rec.alternative}` : '';

    const pct = Math.round(rec.confidence * 100);
    recConfText.textContent = pct + '%';
    const circumference = 100;
    recRing.setAttribute('stroke-dasharray', `${pct},${circumference}`);
  }

  btnStart.addEventListener('click', async () => {
    if (typeof cv === 'undefined' || !cv.Mat) {
      showLoading('正在加载识别引擎...');
      const waitForCV = setInterval(() => {
        if (cv && cv.Mat) {
          clearInterval(waitForCV);
          init();
        }
      }, 200);
    } else {
      init();
    }
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
