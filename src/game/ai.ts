import {
  canHeatOverride,
  canPlayActionNormally,
  canReroll,
  canScanContingency,
  canUseActiveSkill,
  isActionLockedByHeat,
  RngFn,
} from './engine';
import { ActionType, CharacterId, ContingencyId, MatchState } from './types';

interface ActionWeights {
  ATTACK: number;
  GUARD: number;
  TRICK: number;
}

const BASE_PERSONALITY: Record<CharacterId, ActionWeights> = {
  kael: { ATTACK: 60, GUARD: 15, TRICK: 25 },
  mira: { ATTACK: 30, GUARD: 55, TRICK: 15 },
  vex: { ATTACK: 30, GUARD: 20, TRICK: 50 },
};

const ACTIONS: ActionType[] = ['ATTACK', 'GUARD', 'TRICK'];

function pickWeighted(weights: ActionWeights, rng: RngFn): ActionType {
  const total = Math.max(0, weights.ATTACK) + Math.max(0, weights.GUARD) + Math.max(0, weights.TRICK);
  if (total <= 0) return 'ATTACK';
  const roll = rng() * total;
  if (roll < weights.ATTACK) return 'ATTACK';
  if (roll < weights.ATTACK + weights.GUARD) return 'GUARD';
  return 'TRICK';
}

export function chooseEnemyContingency(
  enemyChar: CharacterId,
  rng: RngFn = Math.random
): ContingencyId {
  if (enemyChar === 'mira') return rng() < 0.7 ? 'mirror_trap' : 'false_flag';
  if (enemyChar === 'kael') return rng() < 0.6 ? 'double_down' : 'mirror_trap';
  return rng() < 0.5 ? 'false_flag' : 'double_down';
}

/**
 * Predicts the player's next action using a 3-round simple transition matrix (Brutal AI).
 */
function predictPlayerActionMarkov(history: ActionType[]): ActionType | null {
  if (history.length < 2) return null;
  const recent = history.slice(-4);
  const last = recent[recent.length - 1];
  const counts: Record<ActionType, number> = { ATTACK: 0, GUARD: 0, TRICK: 0 };

  for (let i = 0; i < recent.length - 1; i++) {
    if (recent[i] === last) {
      counts[recent[i + 1]] += 1;
    }
  }

  let best: ActionType | null = null;
  let maxCount = 0;
  for (const act of ACTIONS) {
    if (counts[act] > maxCount) {
      maxCount = counts[act];
      best = act;
    }
  }
  return best;
}

export interface EnemyPhase1Decision {
  action: ActionType;
  useHeatOverride: boolean;
  shouldScan: boolean;
  activateUniqueSkill: boolean;
}

export function decideEnemyPhase1(
  state: MatchState,
  rng: RngFn = Math.random
): EnemyPhase1Decision {
  const { enemy, player, difficulty } = state;

  // 1. Decide whether to Scan player's face-down contingency
  let shouldScan = false;
  if (canScanContingency(enemy, player)) {
    const scanChance =
      enemy.characterId === 'vex'
        ? 0.55
        : difficulty === 'brutal'
        ? 0.4
        : 0.2;
    if (state.round <= 3 && enemy.chips >= 2 && rng() < scanChance) {
      shouldScan = true;
    }
  }

  // 2. Start from personality weights
  const weights: ActionWeights = { ...BASE_PERSONALITY[enemy.characterId] };

  // 3. Heat Awareness Heuristics (PRD §5.2)
  const playerAttackLocked = isActionLockedByHeat(player, 'ATTACK');
  const playerGuardLocked =
    isActionLockedByHeat(player, 'GUARD') || player.statuses.shattered;

  if (playerAttackLocked) {
    // Player cannot attack unless they pay 2 chips for Heat Override
    if (player.chips >= 2) {
      // Inject 30% uncertainty for potential override
      weights.GUARD = Math.round(weights.GUARD * 0.35);
      weights.TRICK = 55;
      weights.ATTACK = 30;
    } else {
      weights.GUARD = 0;
      weights.TRICK = 70;
      weights.ATTACK = 30;
    }
  } else if (playerGuardLocked) {
    weights.ATTACK = 75;
    weights.TRICK = 15;
    weights.GUARD = 10;
  }

  // Exploit exposed player
  if (player.statuses.exposed) {
    weights.ATTACK += 45;
  }

  // Brutal mode: Markov transition counter-pick (0% error tolerance)
  if (difficulty === 'brutal') {
    const predicted = predictPlayerActionMarkov(state.playerHistory);
    if (predicted === 'ATTACK') weights.GUARD += 35;
    if (predicted === 'GUARD') weights.TRICK += 35;
    if (predicted === 'TRICK') weights.ATTACK += 35;
  } else {
    // Standard mode: 20% suboptimal noise so new players have room to read/counter
    if (rng() < 0.2) {
      weights.ATTACK += 15;
      weights.GUARD += 15;
      weights.TRICK += 15;
    }
  }

  // Filter out illegal actions (Shattered bans Guard; Heat locks without override)
  const effectiveChips = enemy.chips - (shouldScan ? 1 : 0);
  const legalWeights: ActionWeights = { ...weights };

  for (const act of ACTIONS) {
    if (!canPlayActionNormally(enemy, act)) {
      const canOverride =
        canHeatOverride({ ...enemy, chips: effectiveChips }, act) &&
        (difficulty === 'brutal' || player.statuses.exposed || player.hp <= 2);
      if (!canOverride) {
        legalWeights[act] = 0;
      } else {
        // Override costs 2 chips, discount weight slightly unless lethal opportunity
        legalWeights[act] = Math.round(legalWeights[act] * (player.statuses.exposed ? 0.9 : 0.35));
      }
    }
  }

  const chosen = pickWeighted(legalWeights, rng);
  const useHeatOverride = !canPlayActionNormally(enemy, chosen);

  // Decide unique active skill activation
  let activateUniqueSkill = false;
  if (canUseActiveSkill(enemy)) {
    if (
      enemy.characterId === 'mira' &&
      chosen === 'GUARD' &&
      (enemy.hp <= enemy.maxHp - 1 || enemy.chips <= 2)
    ) {
      activateUniqueSkill = true;
    } else if (
      enemy.characterId === 'vex' &&
      state.round >= 2 &&
      (chosen === 'TRICK' || chosen === 'ATTACK') &&
      rng() < (difficulty === 'brutal' ? 0.65 : 0.45)
    ) {
      activateUniqueSkill = true;
    }
  }

  return {
    action: chosen,
    useHeatOverride,
    shouldScan,
    activateUniqueSkill,
  };
}

export function decideEnemyReroll(
  state: MatchState,
  rng: RngFn = Math.random
): boolean {
  const { enemy, player, enemyRoll, playerRoll, selectedPlayerAction, selectedEnemyAction } =
    state;
  if (!enemyRoll || !playerRoll) return false;
  if (!canReroll(enemy, state.rerollState.enemyRerollsThisRound)) return false;

  const eVal = enemyRoll.numericValue;
  const pVal = playerRoll.numericValue;

  // Don't reroll if already winning comfortably
  if (eVal > pVal) return false;

  // Vex already triggered star and doesn't need raw face if playing Trick
  if (enemy.characterId === 'vex' && enemyRoll.starTriggered && selectedEnemyAction === 'TRICK') {
    return false;
  }

  // Kael aggressively rerolls 1s
  if (enemy.characterId === 'kael') {
    if (eVal <= 1) return true;
    if (eVal <= 4 && pVal >= 5 && enemy.chips >= 2) return rng() < 0.65;
    return false;
  }

  // Mira saves chips unless facing Tier 2+ threat (Exposed or Attack vs Trick)
  if (enemy.characterId === 'mira') {
    const heavyThreat =
      selectedPlayerAction === 'ATTACK' &&
      (enemy.statuses.exposed || selectedEnemyAction === 'TRICK' || pVal - eVal >= 3);
    if (heavyThreat && eVal <= 3) return true;
    if (selectedPlayerAction === 'TRICK' && selectedEnemyAction === 'GUARD' && eVal < pVal) {
      // Avoid getting Shattered!
      return enemy.chips >= 2 && rng() < 0.7;
    }
    return false;
  }

  // Vex chases high value or ★ when losing
  if (enemy.characterId === 'vex') {
    if (eVal <= 2 && enemy.chips >= 2) return rng() < 0.75;
    if (eVal < pVal && selectedEnemyAction === 'TRICK' && selectedPlayerAction === 'GUARD') {
      return enemy.chips >= 2 && rng() < 0.6;
    }
    return false;
  }

  return false;
}

export function decideEnemyBlindCall(
  state: MatchState,
  rng: RngFn = Math.random
): { enemyOverdrive: boolean; enemyImmune: boolean } {
  const { enemy, player, selectedPlayerAction, selectedEnemyAction, playerRoll, enemyRoll } =
    state;

  let enemyOverdrive = false;
  let enemyImmune = false;

  const knowsPlayerMirrorTrap =
    player.contingencyRevealed && !player.contingencyUsed && player.contingency === 'mirror_trap';

  // Offensive Overdrive Call (PRD §5.3)
  if (selectedEnemyAction === 'ATTACK' && enemy.od > 0 && !knowsPlayerMirrorTrap) {
    let odProb = 0.1;

    if (player.statuses.shattered) {
      odProb = 0.95;
    } else if (player.statuses.exposed) {
      odProb = 0.8;
    } else if (
      selectedPlayerAction === 'ATTACK' &&
      enemyRoll &&
      playerRoll &&
      enemyRoll.numericValue > playerRoll.numericValue
    ) {
      odProb = 0.5;
    } else if (
      selectedPlayerAction === 'GUARD' &&
      enemyRoll &&
      playerRoll &&
      enemyRoll.numericValue > playerRoll.numericValue
    ) {
      odProb = 0.35;
    } else if (
      selectedPlayerAction === 'TRICK' &&
      enemyRoll &&
      playerRoll &&
      enemyRoll.numericValue >= playerRoll.numericValue
    ) {
      odProb = 0.45;
    }

    // Personality adjustments
    if (enemy.characterId === 'kael' && player.statuses.exposed) {
      odProb = 0.95;
    } else if (enemy.characterId === 'mira' && player.hp > 3 && !player.statuses.exposed) {
      odProb *= 0.4;
    } else if (enemy.characterId === 'vex') {
      odProb = Math.max(odProb, 0.35);
    }

    // Don't waste Overdrive if attack clearly missed (lost roll vs Guard or Trick)
    const attackWillMiss =
      enemyRoll &&
      playerRoll &&
      ((selectedPlayerAction === 'GUARD' && enemyRoll.numericValue <= playerRoll.numericValue) ||
        (selectedPlayerAction === 'TRICK' && enemyRoll.numericValue < playerRoll.numericValue) ||
        (selectedPlayerAction === 'ATTACK' && enemyRoll.numericValue < playerRoll.numericValue));

    if (!attackWillMiss && rng() < odProb) {
      enemyOverdrive = true;
    }
  }

  // Defensive Immune Call (PRD §5.3)
  if (
    selectedPlayerAction === 'ATTACK' &&
    enemy.immune > 0 &&
    !enemy.statuses.shattered
  ) {
    // Check if player's attack actually threatens damage
    const playerAttackCanHit =
      !playerRoll ||
      !enemyRoll ||
      (selectedEnemyAction === 'GUARD' && playerRoll.numericValue > enemyRoll.numericValue) ||
      (selectedEnemyAction === 'TRICK' && playerRoll.numericValue >= enemyRoll.numericValue) ||
      (selectedEnemyAction === 'ATTACK' && playerRoll.numericValue >= enemyRoll.numericValue);

    if (playerAttackCanHit) {
      let imProb = 0.25;
      if (enemy.statuses.exposed || enemy.statuses.shattered) {
        imProb = 0.9;
      } else if (player.od > 0 && player.hp <= 2) {
        imProb = 0.75;
      } else if (enemy.hp <= 3 && player.od > 0) {
        imProb = 0.7;
      } else if (enemy.characterId === 'mira' && player.od > 0) {
        imProb = 0.45;
      }

      if (rng() < imProb) {
        enemyImmune = true;
      }
    }
  }

  return { enemyOverdrive, enemyImmune };
}
