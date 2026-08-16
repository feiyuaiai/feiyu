/* 设置面板：卡组编辑、模板上传 */
class SettingsUI {
  constructor(recognizer, onDeckChange, onRecalibrate) {
    this.recognizer = recognizer;
    this.onDeckChange = onDeckChange;
    this.onRecalibrate = onRecalibrate;
    this.config = Config.load();
    this.panel = document.getElementById('settings-panel');
    this.deckEditor = document.getElementById('deck-editor');
    this.deckList = document.getElementById('deck-list');
    this.templateList = document.getElementById('template-list');
    this.uploadInput = document.getElementById('template-upload');

    this._renderDeckEditor();
    this._renderDeckList();
    this._bindEvents();
  }

  _bindEvents() {
    document.getElementById('btn-close-settings').addEventListener('click', () => this.hide());
    document.getElementById('btn-recalibrate').addEventListener('click', () => {
      this.hide();
      this.onRecalibrate && this.onRecalibrate();
    });
    this.uploadInput.addEventListener('change', (e) => this._handleUpload(e));
  }

  _renderDeckEditor() {
    this.deckEditor.innerHTML = '';
    ALL_CARD_NAMES.forEach(name => {
      const card = getCard(name);
      const el = document.createElement('div');
      el.className = 'deck-card' + (this.config.deck.includes(name) ? ' selected' : '');
      el.innerHTML = `<span class="cost">${card.cost}</span><span class="name">${name}</span>`;
      el.addEventListener('click', () => this._toggleCard(name, el));
      this.deckEditor.appendChild(el);
    });
  }

  _toggleCard(name, el) {
    const idx = this.config.deck.indexOf(name);
    if (idx >= 0) {
      this.config.deck.splice(idx, 1);
      el.classList.remove('selected');
    } else if (this.config.deck.length < 8) {
      this.config.deck.push(name);
      el.classList.add('selected');
    } else {
      alert('卡组最多 8 张牌');
      return;
    }
    Config.update({ deck: this.config.deck });
    this._renderDeckList();
    this.onDeckChange && this.onDeckChange(this.config.deck);
  }

  _renderDeckList() {
    this.deckList.textContent = this.config.deck.length
      ? this.config.deck.join('、')
      : '未配置';
  }

  async _handleUpload(e) {
    const files = Array.from(e.target.files || []);
    for (const file of files) {
      const name = file.name.replace(/\.[^.]+$/, '');
      const dataUrl = await new Promise(r => {
        const reader = new FileReader();
        reader.onload = () => r(reader.result);
        reader.readAsDataURL(file);
      });
      await this.recognizer.addTemplate(name, dataUrl);
      this._addTemplateThumb(name, dataUrl);
    }
    alert(`已加载 ${files.length} 个卡牌模板`);
  }

  _addTemplateThumb(name, dataUrl) {
    const img = document.createElement('img');
    img.src = dataUrl;
    img.className = 'template-item';
    img.title = name;
    this.templateList.appendChild(img);
  }

  show() {
    this.panel.classList.remove('hidden');
  }

  hide() {
    this.panel.classList.add('hidden');
  }
}
