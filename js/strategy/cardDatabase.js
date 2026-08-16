/* 卡牌数据库（移植自 Python card_database.py） */
const CARD_DATABASE = {
  '巨人':       { cost: 5, type: 'troop',    target: 'buildings', speed: 'slow',   win: true,  counters: [] },
  '骑士':       { cost: 3, type: 'troop',    target: 'ground',    speed: 'medium', win: false, counters: ['骷髅军团','哥布林团伙','亡灵'] },
  '弓箭手':     { cost: 3, type: 'troop',    target: 'both',      speed: 'medium', win: false, counters: ['亡灵','哥布林'] },
  '火球':       { cost: 4, type: 'spell',    target: 'both',      speed: 'instant',win: false, counters: ['野蛮人','法师','火枪手'] },
  '万箭齐发':   { cost: 3, type: 'spell',    target: 'both',      speed: 'instant',win: false, counters: ['亡灵大军','骷髅军团','哥布林飞桶'] },
  '哥布林团伙': { cost: 3, type: 'troop',    target: 'ground',    speed: 'fast',   win: false, counters: ['巨人','皮卡超人'] },
  '亡灵':       { cost: 3, type: 'troop',    target: 'both',      speed: 'medium', win: false, counters: ['巨人','野猪骑士'] },
  '加农炮':     { cost: 3, type: 'building', target: 'ground',    speed: 'static', win: false, counters: ['巨人','野猪骑士','皇家巨人'] },
  '野猪骑士':   { cost: 4, type: 'troop',    target: 'buildings', speed: 'fast',   win: true,  counters: [] },
  '迷你皮卡':   { cost: 4, type: 'troop',    target: 'ground',    speed: 'fast',   win: false, counters: ['巨人','石头人'] },
  '火枪手':     { cost: 4, type: 'troop',    target: 'both',      speed: 'medium', win: false, counters: [] },
  '法师':       { cost: 5, type: 'troop',    target: 'both',      speed: 'medium', win: false, counters: ['亡灵大军','骷髅军团'] },
  '骷髅军团':   { cost: 3, type: 'troop',    target: 'ground',    speed: 'fast',   win: false, counters: ['巨人','皮卡超人','迷你皮卡'] },
  '亡灵大军':   { cost: 5, type: 'troop',    target: 'both',      speed: 'medium', win: false, counters: [] },
  '野蛮人':     { cost: 5, type: 'troop',    target: 'ground',    speed: 'medium', win: false, counters: [] },
  '哥布林':     { cost: 2, type: 'troop',    target: 'ground',    speed: 'fast',   win: false, counters: [] },
  '长矛哥布林': { cost: 2, type: 'troop',    target: 'both',      speed: 'medium', win: false, counters: [] },
  '冰精灵':     { cost: 1, type: 'troop',    target: 'both',      speed: 'fast',   win: false, counters: [] },
  '火焰精灵':   { cost: 1, type: 'troop',    target: 'both',      speed: 'fast',   win: false, counters: [] },
  '电击法术':   { cost: 2, type: 'spell',    target: 'both',      speed: 'instant',win: false, counters: ['亡灵','哥布林'] },
  '火箭':       { cost: 6, type: 'spell',    target: 'both',      speed: 'instant',win: false, counters: [] },
  '毒药法术':   { cost: 4, type: 'spell',    target: 'both',      speed: 'instant',win: false, counters: [] },
  '特斯拉电磁塔':{cost: 4, type: 'building', target: 'both',      speed: 'static', win: false, counters: [] },
  '地狱塔':     { cost: 5, type: 'building', target: 'both',      speed: 'static', win: false, counters: [] },
  'X连弩':      { cost: 6, type: 'building', target: 'both',      speed: 'static', win: true,  counters: [] },
  '石头人':     { cost: 8, type: 'troop',    target: 'buildings', speed: 'slow',   win: true,  counters: [] },
  '天狗':       { cost: 7, type: 'troop',    target: 'buildings', speed: 'medium', win: true,  counters: [] },
  '皮卡超人':   { cost: 7, type: 'troop',    target: 'ground',    speed: 'slow',   win: false, counters: [] },
  '王子':       { cost: 5, type: 'troop',    target: 'ground',    speed: 'fast',   win: false, counters: [] },
  '黑暗王子':   { cost: 4, type: 'troop',    target: 'ground',    speed: 'fast',   win: false, counters: [] },
  '女巫':       { cost: 5, type: 'troop',    target: 'both',      speed: 'medium', win: false, counters: [] },
  '飞龙宝宝':   { cost: 4, type: 'troop',    target: 'both',      speed: 'medium', win: false, counters: [] },
  '瓦基丽武神': { cost: 4, type: 'troop',    target: 'ground',    speed: 'medium', win: false, counters: ['骷髅军团','野蛮人','哥布林团伙'] },
  '掘地矿工':   { cost: 3, type: 'troop',    target: 'both',      speed: 'fast',   win: true,  counters: [] },
  '哥布林飞桶': { cost: 3, type: 'spell',    target: 'ground',    speed: 'instant',win: false, counters: [] },
  '复仇滚木':   { cost: 2, type: 'spell',    target: 'ground',    speed: 'instant',win: false, counters: ['骷髅军团','哥布林团伙','公主'] }
};

function getCard(name) {
  return CARD_DATABASE[name] || { cost: 3, type: 'troop', target: 'both', speed: 'medium', win: false, counters: [] };
}

const ALL_CARD_NAMES = Object.keys(CARD_DATABASE);
