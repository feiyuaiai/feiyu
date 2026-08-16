/* 策略引擎（移植自 Python engine.py） */
const POSITIONS = {
  '国王塔后':   [0.50, 0.92],
  '左公主塔后': [0.35, 0.85],
  '右公主塔后': [0.65, 0.85],
  '左桥头顶':   [0.35, 0.55],
  '右桥头顶':   [0.65, 0.55],
  '中场左':     [0.40, 0.68],
  '中场右':     [0.60, 0.68],
  '国王塔前':   [0.50, 0.78]
};

function choosePosition(cardName, gameState) {
  const card = getCard(cardName);
  let label;
  if (card.win) {
    label = Math.random() < 0.5 ? '左桥头顶' : '右桥头顶';
  } else if (card.type === 'spell') {
    label = '中场左';
  } else if (card.type === 'building') {
    label = '国王塔前';
  } else if (card.cost >= 5) {
    label = '国王塔后';
  } else {
    label = Math.random() < 0.5 ? '中场左' : '中场右';
  }
  return { pos: POSITIONS[label], label };
}

function scoreCard(cardName, gameState) {
  const card = getCard(cardName);
  let score = 0.5;
  const reasons = [];

  if (gameState.elixir >= 9 && card.cost <= 4) {
    score += 0.2;
    reasons.push('圣水充足，可先过牌');
  }
  if (card.win && gameState.elixir >= card.cost + 2) {
    score += 0.3;
    reasons.push('进攻核心，有费用支撑');
  }
  if (card.type === 'spell' && gameState.elixir >= card.cost) {
    score += 0.1;
    reasons.push('法术可灵活使用');
  }
  if (gameState.phase === 'double' && card.win) {
    score += 0.2;
    reasons.push('双倍圣水期施压');
  }
  if (card.cost <= gameState.elixir - 3) {
    score += 0.1;
    reasons.push('留出防守费用');
  }

  return {
    score: Math.min(score, 0.95),
    reason: reasons.length ? reasons.join('，') : '常规出牌'
  };
}

function recommend(gameState, deck) {
  const playable = [];
  for (const name of gameState.handCards) {
    if (!name || name === '未知') continue;
    const card = getCard(name);
    if (card.cost <= gameState.elixir) {
      playable.push(name);
    }
  }

  if (playable.length === 0) {
    return {
      cardName: '攒圣水',
      position: [0, 0],
      positionLabel: '',
      reason: '圣水不足，先攒费或观察对手',
      confidence: 0.3,
      alternative: null
    };
  }

  const scored = playable.map(name => {
    const { score, reason } = scoreCard(name, gameState);
    return { name, score, reason };
  }).sort((a, b) => b.score - a.score);

  const best = scored[0];
  const { pos, label } = choosePosition(best.name, gameState);

  let alt = null;
  let altReason = '';
  if (scored.length > 1) {
    alt = scored[1].name;
    altReason = scored[1].reason;
  }

  return {
    cardName: best.name,
    position: pos,
    positionLabel: label,
    reason: best.reason,
    confidence: best.score,
    alternative: alt,
    alternativeReason: altReason
  };
}
