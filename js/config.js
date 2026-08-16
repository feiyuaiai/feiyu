/* 默认配置与 localStorage 管理 */
const Config = {
  KEY: 'cr_assistant_config',

  defaults: {
    deck: ['骑士', '弓箭手', '火球', '万箭齐发', '哥布林团伙', '亡灵', '加农炮', '巨人'],
    calibration: null,
    speechEnabled: false,
    regions: {
      handCards: { x: 0.30, y: 0.82, w: 0.40, h: 0.12 },
      nextCard:  { x: 0.72, y: 0.84, w: 0.08, h: 0.10 },
      elixirBar: { x: 0.30, y: 0.96, w: 0.40, h: 0.03 }
    }
  },

  load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (!raw) return { ...this.defaults };
      return { ...this.defaults, ...JSON.parse(raw) };
    } catch (e) {
      return { ...this.defaults };
    }
  },

  save(data) {
    localStorage.setItem(this.KEY, JSON.stringify(data));
  },

  update(patch) {
    const data = this.load();
    Object.assign(data, patch);
    this.save(data);
    return data;
  }
};
