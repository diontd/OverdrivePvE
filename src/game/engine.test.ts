import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceToNextRound,
  canHeatOverride,
  canPlayActionNormally,
  createInitialMatchState,
  isActionLockedByHeat,
  resolveFullRound,
  rollRiggedDie,
} from './engine';
import { decideEnemyBlindCall, decideEnemyPhase1 } from './ai';
import { ActionType, DieFace, MatchState } from './types';

function setupRound(
  state: MatchState,
  pAct: ActionType,
  eAct: ActionType,
  pFace: DieFace,
  eFace: DieFace
): MatchState {
  return {
    ...state,
    selectedPlayerAction: pAct,
    selectedEnemyAction: eAct,
    playerRoll: rollRiggedDie(state.player, () => 0, pFace),
    enemyRoll: rollRiggedDie(state.enemy, () => 0, eFace),
  };
}

test('RPS Matrix: Attack vs Trick (Win -> Tier 2 Heavy Hit + Kael Bloodlust, Tie -> Tier 1, Loss -> Evaded + Exposed)', () => {
  const base = createInitialMatchState({
    playerChar: 'kael',
    enemyChar: 'mira',
    playerContingency: 'double_down',
    enemyContingency: 'mirror_trap',
    difficulty: 'standard',
  });

  // Win: 5 > 3 => Tier 2 (-2 HP) + Kael Bloodlust (+1 Chip)
  const rWin = resolveFullRound({
    state: setupRound(base, 'ATTACK', 'TRICK', 5, 3),
    blindCall: { playerOverdrive: false, playerImmune: false, enemyOverdrive: false, enemyImmune: false },
  });
  assert.equal(rWin.summary.enemyDamageTaken, 2);
  assert.equal(rWin.summary.enemyDamageTier, 2);
  assert.equal(rWin.nextState.player.chips, 4); // 3 + 1 Bloodlust

  // Tie: 4 == 4 (without Double Down) => Tier 1 (-1 HP)
  const noDD = { ...base, player: { ...base.player, contingencyUsed: true } };
  const rTie = resolveFullRound({
    state: setupRound(noDD, 'ATTACK', 'TRICK', 4, 4),
    blindCall: { playerOverdrive: false, playerImmune: false, enemyOverdrive: false, enemyImmune: false },
  });
  assert.equal(rTie.summary.enemyDamageTaken, 1);

  // Loss: 1 < 5 => 0 damage, enemy steals 1 chip, player Exposed
  const rLoss = resolveFullRound({
    state: setupRound(base, 'ATTACK', 'TRICK', 1, 5),
    blindCall: { playerOverdrive: false, playerImmune: false, enemyOverdrive: false, enemyImmune: false },
  });
  assert.equal(rLoss.summary.enemyDamageTaken, 0);
  assert.equal(rLoss.nextState.player.chips, 2);
  assert.equal(rLoss.nextState.enemy.chips, 5);
  assert.equal(rLoss.nextState.player.statuses.exposed, true);
});

test('RPS Matrix: Trick vs Guard (Win -> Shield Crush Shattered + Steal 2 Chips; False Flag negates Shattered)', () => {
  const base = createInitialMatchState({
    playerChar: 'vex',
    enemyChar: 'mira',
    playerContingency: 'double_down',
    enemyContingency: 'mirror_trap',
    difficulty: 'standard',
  });

  const rCrush = resolveFullRound({
    state: setupRound(base, 'TRICK', 'GUARD', 6, 4),
    blindCall: { playerOverdrive: false, playerImmune: false, enemyOverdrive: false, enemyImmune: false },
  });
  assert.equal(rCrush.nextState.enemy.statuses.shattered, true);
  assert.equal(rCrush.nextState.player.chips, 7); // 5 + 2 stolen
  assert.equal(rCrush.nextState.enemy.chips, 2); // 4 - 2 stolen

  // False Flag contingency blocks Shattered and grants Momentum
  const withFalseFlag = createInitialMatchState({
    playerChar: 'vex',
    enemyChar: 'mira',
    playerContingency: 'double_down',
    enemyContingency: 'false_flag',
    difficulty: 'standard',
  });
  const rFF = resolveFullRound({
    state: setupRound(withFalseFlag, 'TRICK', 'GUARD', 6, 4),
    blindCall: { playerOverdrive: false, playerImmune: false, enemyOverdrive: false, enemyImmune: false },
  });
  assert.equal(rFF.nextState.enemy.statuses.shattered, false);
  assert.equal(rFF.nextState.enemy.statuses.momentum, true);
  assert.equal(rFF.nextState.enemy.contingencyUsed, true);
  assert.equal(rFF.summary.falseFlagTriggeredBy, 'enemy');
});

test('RPS Matrix: Guard vs Attack (Perfect Guard grants +2 Chips & Momentum; Pierced deals -1 HP)', () => {
  const base = createInitialMatchState({
    playerChar: 'mira',
    enemyChar: 'kael',
    playerContingency: 'mirror_trap',
    enemyContingency: 'double_down',
    difficulty: 'standard',
  });

  const rPerfect = resolveFullRound({
    state: setupRound(base, 'GUARD', 'ATTACK', 5, 1),
    blindCall: { playerOverdrive: false, playerImmune: false, enemyOverdrive: false, enemyImmune: false },
  });
  assert.equal(rPerfect.summary.playerDamageTaken, 0);
  assert.equal(rPerfect.nextState.player.chips, 6); // 4 + 2
  assert.equal(rPerfect.nextState.player.statuses.momentum, true);

  const rPierced = resolveFullRound({
    state: setupRound(base, 'GUARD', 'ATTACK', 3, 6),
    blindCall: { playerOverdrive: false, playerImmune: false, enemyOverdrive: false, enemyImmune: false },
  });
  assert.equal(rPierced.summary.playerDamageTaken, 1);
  assert.equal(rPierced.nextState.player.chips, 4); // no harvest
});

test('Blind Call: Overdrive Catastrophe vs Exposed, Immune Full Negate, and Mirror Trap reflection', () => {
  const base = createInitialMatchState({
    playerChar: 'kael',
    enemyChar: 'mira',
    playerContingency: 'double_down',
    enemyContingency: 'false_flag',
    difficulty: 'standard',
  });

  // Overdrive against Exposed => Tier 4 Catastrophe (instant KO!)
  const exposedEnemy = {
    ...base,
    enemy: { ...base.enemy, statuses: { ...base.enemy.statuses, exposed: true } },
  };
  const rCat = resolveFullRound({
    state: setupRound(exposedEnemy, 'ATTACK', 'GUARD', 6, 4),
    blindCall: { playerOverdrive: true, playerImmune: false, enemyOverdrive: false, enemyImmune: false },
  });
  assert.equal(rCat.summary.enemyDamageTier, 4);
  assert.equal(rCat.nextState.enemy.hp, 0);
  assert.equal(rCat.nextState.winner, 'player');

  // Immune negates Overdrive completely (0 HP)
  const rNegate = resolveFullRound({
    state: setupRound(exposedEnemy, 'ATTACK', 'GUARD', 6, 4),
    blindCall: { playerOverdrive: true, playerImmune: false, enemyOverdrive: false, enemyImmune: true },
  });
  assert.equal(rNegate.summary.enemyDamageTaken, 0);
  assert.equal(rNegate.nextState.enemy.hp, 10);

  // Mirror Trap cancels Overdrive & reflects -2 HP to Kael, while base hit still resolves
  const withMirror = createInitialMatchState({
    playerChar: 'kael',
    enemyChar: 'mira',
    playerContingency: 'double_down',
    enemyContingency: 'mirror_trap',
    difficulty: 'standard',
  });
  const rMirror = resolveFullRound({
    state: setupRound(withMirror, 'ATTACK', 'ATTACK', 6, 4),
    blindCall: { playerOverdrive: true, playerImmune: false, enemyOverdrive: false, enemyImmune: false },
  });
  assert.equal(rMirror.summary.mirrorTrapTriggeredBy, 'enemy');
  assert.equal(rMirror.summary.playerDamageTaken, 2); // -2 pure reflect
  assert.equal(rMirror.summary.enemyDamageTaken, 1); // base Counter Slash Tier 1 still hits
  assert.equal(rMirror.nextState.enemy.contingencyUsed, true);
});

test('Double Down wins Tie and inflicts Exposed', () => {
  const base = createInitialMatchState({
    playerChar: 'kael',
    enemyChar: 'mira',
    playerContingency: 'double_down',
    enemyContingency: 'mirror_trap',
    difficulty: 'standard',
  });

  const rDD = resolveFullRound({
    state: setupRound(base, 'TRICK', 'GUARD', 5, 5),
    blindCall: { playerOverdrive: false, playerImmune: false, enemyOverdrive: false, enemyImmune: false },
  });
  assert.equal(rDD.summary.doubleDownTriggeredBy, 'player');
  assert.equal(rDD.nextState.enemy.statuses.shattered, true);
  assert.equal(rDD.nextState.enemy.statuses.exposed, true);
  assert.equal(rDD.nextState.player.contingencyUsed, true);
});

test('Action Heat locks card after 2 consecutive uses and allows Heat Override with >= 2 Chips', () => {
  let state = createInitialMatchState({
    playerChar: 'kael',
    enemyChar: 'mira',
    playerContingency: 'double_down',
    enemyContingency: 'mirror_trap',
    difficulty: 'standard',
  });

  // Round 1: Attack
  state = resolveFullRound({
    state: setupRound(state, 'ATTACK', 'GUARD', 5, 4),
    blindCall: { playerOverdrive: false, playerImmune: false, enemyOverdrive: false, enemyImmune: false },
  }).nextState;
  state = advanceToNextRound(state);
  assert.equal(state.player.heat.streak, 1);
  assert.equal(isActionLockedByHeat(state.player, 'ATTACK'), false);

  // Round 2: Attack again -> streak 2 -> LOCKED on Round 3
  state = resolveFullRound({
    state: setupRound(state, 'ATTACK', 'GUARD', 5, 4),
    blindCall: { playerOverdrive: false, playerImmune: false, enemyOverdrive: false, enemyImmune: false },
  }).nextState;
  state = advanceToNextRound(state);
  assert.equal(isActionLockedByHeat(state.player, 'ATTACK'), true);
  assert.equal(canPlayActionNormally(state.player, 'ATTACK'), false);
  assert.equal(canHeatOverride(state.player, 'ATTACK'), true); // has 3 chips

  // With only 1 chip, cannot override
  const lowChipPlayer = { ...state.player, chips: 1 };
  assert.equal(canHeatOverride(lowChipPlayer, 'ATTACK'), false);
});

test('Last Stand activates at HP <= 2, adds +1 die and grants +1 Desperate Overdrive when OD is 0', () => {
  const base = createInitialMatchState({
    playerChar: 'kael',
    enemyChar: 'mira',
    playerContingency: 'double_down',
    enemyContingency: 'false_flag',
    difficulty: 'standard',
  });
  const lowHp = {
    ...base,
    player: { ...base.player, hp: 3, od: 0 },
  };
  // Player takes 1 damage -> drops to 2 HP -> Last Stand + Desperate Overdrive
  const res = resolveFullRound({
    state: setupRound(lowHp, 'GUARD', 'ATTACK', 1, 5),
    blindCall: { playerOverdrive: false, playerImmune: false, enemyOverdrive: false, enemyImmune: false },
  });
  assert.equal(res.nextState.player.hp, 2);
  assert.equal(res.nextState.player.statuses.lastStand, true);
  assert.equal(res.nextState.player.od, 1);

  // Rolling with Last Stand rolls 2 dice
  const roll = rollRiggedDie(res.nextState.player, () => 0.5);
  assert.equal(roll.faces.length, 2);
});

test('Overheat Match at Round 8+ escalates Tier 1 hit to Tier 2', () => {
  const base = createInitialMatchState({
    playerChar: 'kael',
    enemyChar: 'mira',
    playerContingency: 'double_down',
    enemyContingency: 'false_flag',
    difficulty: 'standard',
  });
  const round8 = { ...base, round: 8 };
  const res = resolveFullRound({
    state: setupRound(round8, 'ATTACK', 'GUARD', 6, 4),
    blindCall: { playerOverdrive: false, playerImmune: false, enemyOverdrive: false, enemyImmune: false },
  });
  assert.equal(res.summary.enemyDamageTier, 2);
  assert.equal(res.summary.enemyDamageTaken, 2);
});

test('AI Heat Awareness avoids Guard when player Attack is locked and player has < 2 chips', () => {
  const base = createInitialMatchState({
    playerChar: 'kael',
    enemyChar: 'mira',
    playerContingency: 'double_down',
    enemyContingency: 'mirror_trap',
    difficulty: 'brutal',
  });
  const lockedState: MatchState = {
    ...base,
    player: {
      ...base.player,
      chips: 1,
      heat: { lastAction: 'ATTACK', streak: 2 },
    },
  };
  for (let i = 0; i < 20; i++) {
    const decision = decideEnemyPhase1(lockedState, () => i / 20);
    assert.notEqual(decision.action, 'GUARD');
  }
});

test('AI Blind Call uses Overdrive aggressively against Shattered player unless Mirror Trap is revealed', () => {
  const base = createInitialMatchState({
    playerChar: 'kael',
    enemyChar: 'kael',
    playerContingency: 'mirror_trap',
    enemyContingency: 'false_flag',
    difficulty: 'brutal',
  });
  const shatteredState = setupRound(
    {
      ...base,
      player: { ...base.player, statuses: { ...base.player.statuses, shattered: true } },
    },
    'TRICK',
    'ATTACK',
    2,
    5
  );
  const call1 = decideEnemyBlindCall(shatteredState, () => 0.5);
  assert.equal(call1.enemyOverdrive, true);

  // If player's Mirror Trap is revealed, AI holds back Overdrive
  const revealedTrapState: MatchState = {
    ...shatteredState,
    player: { ...shatteredState.player, contingencyRevealed: true },
  };
  const call2 = decideEnemyBlindCall(revealedTrapState, () => 0.1);
  assert.equal(call2.enemyOverdrive, false);
});

import { computeExactDieOdds, evaluateActionSynergy } from './analytics';

test('Exact 6x6 Rigged Die Odds: Kael [1,1,5,5,6,6] vs Mira [3,3,4,4,4,5] and Momentum boost', () => {
  const base = createInitialMatchState({
    playerChar: 'kael',
    enemyChar: 'mira',
    playerContingency: 'double_down',
    enemyContingency: 'mirror_trap',
    difficulty: 'standard',
  });

  // Exact hand-verified outcomes out of 36 pairs:
  // Kael=1 (2 faces): loses vs all 6 Mira faces -> 12 losses
  // Kael=5 (2 faces): beats [3,3,4,4,4] (5 faces -> 10 wins), ties [5] (1 face -> 2 ties)
  // Kael=6 (2 faces): beats all 6 Mira faces -> 12 wins
  // Total: 22/36 wins (61%), 2/36 ties (6%), 12/36 losses (33%)
  const odds = computeExactDieOdds(base.player, base.enemy);
  assert.equal(odds.winPct, 61);
  assert.equal(odds.tiePct, 6);
  assert.equal(odds.lossPct, 33);
  assert.equal(odds.playerDiceCount, 1);

  // With Momentum (+1 die for Kael): win probability jumps substantially (> 80%)
  const boosted = {
    ...base.player,
    statuses: { ...base.player.statuses, momentum: true },
  };
  const boostedOdds = computeExactDieOdds(boosted, base.enemy);
  assert.equal(boostedOdds.playerDiceCount, 2);
  assert.ok(boostedOdds.winPct > 80, `Expected >80% win rate with Momentum, got ${boostedOdds.winPct}%`);
});

test('Real-time Card Synergy Evaluator detects Lethal Overdrive, Mirror Trap caution, and Heat-Lock counters', () => {
  const base = createInitialMatchState({
    playerChar: 'kael',
    enemyChar: 'mira',
    playerContingency: 'double_down',
    enemyContingency: 'mirror_trap',
    difficulty: 'standard',
  });

  // Enemy Exposed + hidden trap -> ATTACK marked lethal
  const exposedState: MatchState = {
    ...base,
    enemy: { ...base.enemy, statuses: { ...base.enemy.statuses, exposed: true } },
  };
  const atkLethal = evaluateActionSynergy(exposedState, 'ATTACK');
  assert.equal(atkLethal.level, 'lethal');
  assert.equal(atkLethal.badge, 'K.O.!');

  // Once enemy Mirror Trap is scanned, ATTACK warns caution instead of blind Overdrive
  const scannedTrapState: MatchState = {
    ...exposedState,
    enemy: { ...exposedState.enemy, contingencyRevealed: true },
  };
  const atkTrap = evaluateActionSynergy(scannedTrapState, 'ATTACK');
  assert.equal(atkTrap.level, 'caution');
  assert.equal(atkTrap.badge, 'TRAP!');

  // When enemy ATTACK is Heat-locked and chips < 2, TRICK becomes strong counter
  const enemyAtkLocked: MatchState = {
    ...base,
    enemy: {
      ...base.enemy,
      chips: 1,
      heat: { lastAction: 'ATTACK', streak: 2 },
    },
  };
  const trickSynergy = evaluateActionSynergy(enemyAtkLocked, 'TRICK');
  assert.equal(trickSynergy.level, 'strong');
  assert.equal(trickSynergy.badge, 'COUNTER');
});

