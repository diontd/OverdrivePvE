import { CHARACTERS, CONTINGENCIES, dieFaceNumeric } from './data';
import {
  ActionType,
  BlindCallDecision,
  CharacterId,
  ContingencyId,
  DamageTier,
  DiceRollResult,
  DieFace,
  Difficulty,
  FighterState,
  MatchState,
  RoundResolutionSummary,
} from './types';

export type RngFn = () => number;

export function createFighterState(
  characterId: CharacterId,
  contingency: ContingencyId
): FighterState {
  const spec = CHARACTERS[characterId];
  return {
    characterId,
    hp: spec.maxHp,
    maxHp: spec.maxHp,
    od: spec.maxOd,
    maxOd: spec.maxOd,
    immune: spec.maxImmune,
    maxImmune: spec.maxImmune,
    chips: spec.startChips,
    contingency,
    contingencyUsed: false,
    contingencyRevealed: false,
    statuses: {
      momentum: false,
      exposed: false,
      shattered: false,
      lastStand: false,
    },
    heat: {
      lastAction: null,
      streak: 0,
    },
    uniqueSkillUsed: false,
    desperateOdGranted: false,
  };
}

export function createInitialMatchState(params: {
  playerChar: CharacterId;
  enemyChar: CharacterId;
  playerContingency: ContingencyId;
  enemyContingency: ContingencyId;
  difficulty: Difficulty;
  now?: number;
}): MatchState {
  return {
    round: 1,
    phase: 'PHASE_1_SELECT',
    difficulty: params.difficulty,
    overheatMatch: false,
    player: createFighterState(params.playerChar, params.playerContingency),
    enemy: createFighterState(params.enemyChar, params.enemyContingency),
    playerHistory: [],
    enemyHistory: [],
    selectedPlayerAction: null,
    selectedEnemyAction: null,
    playerSkillArmed: false,
    enemySkillArmed: false,
    playerRoll: null,
    enemyRoll: null,
    doubleDownWinner: null,
    rerollState: {
      loserSide: null,
      currentDecider: null,
      playerDecided: false,
      enemyDecided: false,
      playerRerollsThisRound: 0,
      enemyRerollsThisRound: 0,
    },
    pendingStarChoiceForPlayer: false,
    blindCall: {
      playerOverdrive: false,
      playerImmune: false,
      enemyOverdrive: false,
      enemyImmune: false,
    },
    lastResolution: null,
    winner: null,
    logs: [],
    stats: {
      startedAt: params.now ?? Date.now(),
      endedAt: null,
      roundsPlayed: 0,
      playerTotalDamage: 0,
      enemyTotalDamage: 0,
      playerChipsSpent: 0,
      playerChipsStolen: 0,
      playerBlindCallsMade: 0,
      playerBlindCallsSuccessful: 0,
    },
  };
}

export function isActionLockedByHeat(fighter: FighterState, action: ActionType): boolean {
  return fighter.heat.lastAction === action && fighter.heat.streak >= 2;
}

export function isActionBannedByShattered(fighter: FighterState, action: ActionType): boolean {
  return fighter.statuses.shattered && action === 'GUARD';
}

export function canHeatOverride(fighter: FighterState, action: ActionType): boolean {
  if (isActionBannedByShattered(fighter, action)) return false;
  if (!isActionLockedByHeat(fighter, action)) return false;
  if (fighter.statuses.shattered) return false;
  return fighter.chips >= 2;
}

export function canPlayActionNormally(fighter: FighterState, action: ActionType): boolean {
  if (isActionBannedByShattered(fighter, action)) return false;
  if (isActionLockedByHeat(fighter, action)) return false;
  return true;
}

export function canScanContingency(actor: FighterState, target: FighterState): boolean {
  if (actor.statuses.shattered) return false;
  if (actor.chips < 1) return false;
  if (target.contingencyUsed || target.contingencyRevealed) return false;
  return true;
}

export function canUseActiveSkill(fighter: FighterState): boolean {
  const spec = CHARACTERS[fighter.characterId];
  if (spec.skillType !== 'ACTIVE') return false;
  return !fighter.uniqueSkillUsed;
}

export function canReroll(fighter: FighterState, rerollsUsedThisRound: number): boolean {
  if (fighter.statuses.shattered) return false;
  if (fighter.chips < 1) return false;
  if (rerollsUsedThisRound >= 2) return false;
  return true;
}

export function updateActionHeat(
  heat: FighterState['heat'],
  action: ActionType
): FighterState['heat'] {
  if (heat.lastAction === action) {
    return {
      lastAction: action,
      streak: Math.min(2, heat.streak + 1),
    };
  }
  return {
    lastAction: action,
    streak: 1,
  };
}

export function rollRiggedDie(
  fighter: FighterState,
  rng: RngFn = Math.random,
  forcedFace?: DieFace
): DiceRollResult {
  const spec = CHARACTERS[fighter.characterId];
  if (forcedFace !== undefined) {
    return {
      faces: [forcedFace],
      chosenFace: forcedFace,
      numericValue: dieFaceNumeric(forcedFace),
      starTriggered: forcedFace === 'STAR',
    };
  }

  const diceCount =
    1 + (fighter.statuses.momentum ? 1 : 0) + (fighter.statuses.lastStand ? 1 : 0);

  const faces: DieFace[] = [];
  for (let i = 0; i < diceCount; i++) {
    const idx = Math.min(5, Math.floor(rng() * 6));
    faces.push(spec.die[idx]);
  }

  let chosenFace: DieFace = faces[0];
  let bestVal = dieFaceNumeric(faces[0]);

  for (let i = 1; i < faces.length; i++) {
    const val = dieFaceNumeric(faces[i]);
    if (val > bestVal) {
      bestVal = val;
      chosenFace = faces[i];
    }
  }

  // If every face rolled STAR, star is triggered; also if STAR appeared alongside a low face (<= 2), prefer STAR trigger bonus
  const hasStar = faces.includes('STAR');
  const starTriggered = chosenFace === 'STAR' || (hasStar && bestVal <= 2);

  return {
    faces,
    chosenFace,
    numericValue: bestVal,
    starTriggered,
  };
}

export function computeLoserSide(
  playerVal: number,
  enemyVal: number
): 'player' | 'enemy' | null {
  if (playerVal < enemyVal) return 'player';
  if (enemyVal < playerVal) return 'enemy';
  return null;
}

export function evaluateBlindCallNeeded(
  playerAction: ActionType,
  enemyAction: ActionType
): boolean {
  return playerAction === 'ATTACK' || enemyAction === 'ATTACK';
}

export function getBlindCallOptions(state: MatchState) {
  const pAct = state.selectedPlayerAction;
  const eAct = state.selectedEnemyAction;
  const playerCanOverdrive = pAct === 'ATTACK' && state.player.od > 0;
  const playerCanImmune =
    eAct === 'ATTACK' && state.player.immune > 0 && !state.player.statuses.shattered;
  const enemyCanOverdrive = eAct === 'ATTACK' && state.enemy.od > 0;
  const enemyCanImmune =
    pAct === 'ATTACK' && state.enemy.immune > 0 && !state.enemy.statuses.shattered;

  return {
    playerCanOverdrive,
    playerCanImmune,
    enemyCanOverdrive,
    enemyCanImmune,
    anyPlayerDecision: playerCanOverdrive || playerCanImmune,
  };
}

export function isOverheatCondition(round: number, playerOd: number, enemyOd: number): boolean {
  return round >= 8 || (playerOd <= 0 && enemyOd <= 0);
}

export function tierToDamage(tier: DamageTier, targetCurrentHp: number): number {
  switch (tier) {
    case 0:
      return 0;
    case 1:
      return 1;
    case 2:
      return 2;
    case 3:
      return 3;
    case 4:
      return Math.max(4, targetCurrentHp);
  }
}

export function escalateTier(tier: DamageTier, steps = 1): DamageTier {
  if (tier === 0) return 0;
  return Math.min(4, tier + steps) as DamageTier;
}

interface AttackResolutionResult {
  tier: DamageTier;
  negatedByImmune: boolean;
  overdriveApplied: boolean;
}

function applyAttackModifiers(params: {
  baseTier: DamageTier;
  attackerUsedOverdrive: boolean;
  overdriveMirrored: boolean;
  defenderUsedImmune: boolean;
  defenderWasExposed: boolean;
  defenderWasShattered: boolean;
  overheatMatch: boolean;
}): AttackResolutionResult {
  const {
    baseTier,
    attackerUsedOverdrive,
    overdriveMirrored,
    defenderUsedImmune,
    defenderWasExposed,
    defenderWasShattered,
    overheatMatch,
  } = params;

  if (baseTier === 0) {
    return { tier: 0, negatedByImmune: false, overdriveApplied: false };
  }

  if (defenderUsedImmune) {
    return { tier: 0, negatedByImmune: true, overdriveApplied: false };
  }

  const effectiveOverdrive = attackerUsedOverdrive && !overdriveMirrored;
  let tier: DamageTier = baseTier;

  if (effectiveOverdrive) {
    if (defenderWasExposed || defenderWasShattered) {
      tier = 4; // Catastrophe Instant KO!
    } else {
      tier = Math.max(3, tier) as DamageTier;
    }
  } else if (defenderWasExposed) {
    tier = escalateTier(tier, 1);
  }

  if (overheatMatch && tier >= 1 && tier < 4) {
    tier = escalateTier(tier, 1);
  }

  return {
    tier,
    negatedByImmune: false,
    overdriveApplied: effectiveOverdrive,
  };
}

export interface ResolveRoundInput {
  state: MatchState;
  blindCall: BlindCallDecision;
}

export function resolveFullRound({ state, blindCall }: ResolveRoundInput): {
  nextState: MatchState;
  summary: RoundResolutionSummary;
} {
  const pAct = state.selectedPlayerAction!;
  const eAct = state.selectedEnemyAction!;
  const pRoll = state.playerRoll!;
  const eRoll = state.enemyRoll!;

  // Clone mutable fighters
  const p: FighterState = {
    ...state.player,
    statuses: { ...state.player.statuses },
    heat: { ...state.player.heat },
  };
  const e: FighterState = {
    ...state.enemy,
    statuses: { ...state.enemy.statuses },
    heat: { ...state.enemy.heat },
  };

  const events: string[] = [];
  let mirrorTrapTriggeredBy: 'player' | 'enemy' | null = null;
  let falseFlagTriggeredBy: 'player' | 'enemy' | null = null;
  let doubleDownTriggeredBy: 'player' | 'enemy' | null = null;

  // Snapshot incoming statuses BEFORE clearing old ones
  const pWasExposed = p.statuses.exposed;
  const eWasExposed = e.statuses.exposed;
  const pWasShattered = p.statuses.shattered;
  const eWasShattered = e.statuses.shattered;

  // Clear expired round-scoped buffs/debuffs (re-applied below if inflicted this round)
  p.statuses.momentum = false;
  e.statuses.momentum = false;
  p.statuses.exposed = false;
  e.statuses.exposed = false;
  p.statuses.shattered = false;
  e.statuses.shattered = false;

  // Spend Blind Call resources
  const pOdCalled = blindCall.playerOverdrive && pAct === 'ATTACK' && p.od > 0;
  const eOdCalled = blindCall.enemyOverdrive && eAct === 'ATTACK' && e.od > 0;
  const pImmuneCalled =
    blindCall.playerImmune && eAct === 'ATTACK' && p.immune > 0 && !pWasShattered;
  const eImmuneCalled =
    blindCall.enemyImmune && pAct === 'ATTACK' && e.immune > 0 && !eWasShattered;

  if (pOdCalled) p.od -= 1;
  if (eOdCalled) e.od -= 1;
  if (pImmuneCalled) p.immune -= 1;
  if (eImmuneCalled) e.immune -= 1;

  // Check Mirror Trap Contingency
  let pOdMirrored = false;
  let eOdMirrored = false;
  let mirrorReflectToPlayer = 0;
  let mirrorReflectToEnemy = 0;

  if (pOdCalled && !e.contingencyUsed && e.contingency === 'mirror_trap') {
    e.contingencyUsed = true;
    e.contingencyRevealed = true;
    pOdMirrored = true;
    mirrorReflectToPlayer = 2;
    mirrorTrapTriggeredBy = 'enemy';
    events.push(`${CHARACTERS[e.characterId].name} memicu MIRROR TRAP! Overdrive dibatalkan & memantulkan -2 HP!`);
  }

  if (eOdCalled && !p.contingencyUsed && p.contingency === 'mirror_trap') {
    p.contingencyUsed = true;
    p.contingencyRevealed = true;
    eOdMirrored = true;
    mirrorReflectToEnemy = 2;
    mirrorTrapTriggeredBy = 'player';
    events.push(`${CHARACTERS[p.characterId].name} memicu MIRROR TRAP! Overdrive musuh dibatalkan & memantulkan -2 HP!`);
  }

  // Evaluate Vex [★] star side effects
  let chipsStolenByPlayer = 0;
  if (pRoll.starTriggered) {
    const choice = pRoll.starChoice ?? (e.chips > 0 ? 'STEAL_CHIP' : 'INFLICT_EXPOSED');
    if (choice === 'STEAL_CHIP' && e.chips > 0) {
      e.chips -= 1;
      p.chips += 1;
      chipsStolenByPlayer += 1;
      events.push(`Sisi [★] aktif! Mencuri 1 Tactical Chip dari ${CHARACTERS[e.characterId].name}.`);
    } else {
      e.statuses.exposed = true;
      events.push(`Sisi [★] aktif! ${CHARACTERS[e.characterId].name} langsung terkena EXPOSED!`);
    }
  }
  if (eRoll.starTriggered) {
    const choice = eRoll.starChoice ?? (p.chips > 0 ? 'STEAL_CHIP' : 'INFLICT_EXPOSED');
    if (choice === 'STEAL_CHIP' && p.chips > 0) {
      p.chips -= 1;
      e.chips += 1;
      events.push(`Sisi [★] musuh aktif! Mencuri 1 Tactical Chip milikmu.`);
    } else {
      p.statuses.exposed = true;
      events.push(`Sisi [★] musuh aktif! Kamu langsung terkena EXPOSED!`);
    }
  }

  // Determine dice comparison & Double Down contingency on Tie
  let pVal = pRoll.numericValue;
  let eVal = eRoll.numericValue;
  const delta = Math.abs(pVal - eVal);
  let diceComparison: 'player' | 'enemy' | 'tie' =
    pVal > eVal ? 'player' : eVal > pVal ? 'enemy' : 'tie';

  if (diceComparison === 'tie') {
    const pHasDD = !p.contingencyUsed && p.contingency === 'double_down';
    const eHasDD = !e.contingencyUsed && e.contingency === 'double_down';

    if (pHasDD && !eHasDD) {
      p.contingencyUsed = true;
      p.contingencyRevealed = true;
      diceComparison = 'player';
      e.statuses.exposed = true;
      doubleDownTriggeredBy = 'player';
      events.push(`DOUBLE DOWN aktif saat seri! Kamu menang adu dadu & musuh EXPOSED!`);
    } else if (eHasDD && !pHasDD) {
      e.contingencyUsed = true;
      e.contingencyRevealed = true;
      diceComparison = 'enemy';
      p.statuses.exposed = true;
      doubleDownTriggeredBy = 'enemy';
      events.push(`DOUBLE DOWN musuh aktif saat seri! Musuh menang adu dadu & kamu EXPOSED!`);
    } else if (pHasDD && eHasDD) {
      p.contingencyUsed = true;
      p.contingencyRevealed = true;
      e.contingencyUsed = true;
      e.contingencyRevealed = true;
      events.push(`Kedua DOUBLE DOWN saling menetralkan di hasil seri!`);
    }
  }

  // Check Overheat Match status (before applying damage)
  const overheatActive = isOverheatCondition(state.round, p.od, e.od);

  // Base RPS 14-row Matrix Resolution
  let basePlayerHitTier: DamageTier = 0; // damage Player deals to Enemy
  let baseEnemyHitTier: DamageTier = 0; // damage Enemy deals to Player
  let outcomeTitle = 'Clash';
  let outcomeDetail = '';
  let bannerText: string | null = null;
  let bannerTone: RoundResolutionSummary['bannerTone'] = 'attack';

  let applyShatteredToPlayer = false;
  let applyShatteredToEnemy = false;

  const stealChips = (from: FighterState, to: FighterState, amount: number): number => {
    const actual = Math.min(from.chips, amount);
    from.chips -= actual;
    to.chips += actual;
    return actual;
  };

  // --- TABLE 4.1: ALL 14 CONDITIONS ---
  if (pAct === 'ATTACK' && eAct === 'TRICK') {
    if (diceComparison === 'player') {
      basePlayerHitTier = 2;
      outcomeTitle = 'Heavy Hit';
      outcomeDetail = 'Attack mematahkan Trick lawan secara telak.';
      bannerText = 'HEAVY HIT!';
      bannerTone = 'attack';
    } else if (diceComparison === 'tie') {
      basePlayerHitTier = 1;
      outcomeTitle = 'Normal Hit';
      outcomeDetail = 'Dadu seri, inisiatif Attack tetap menembus Trick.';
      bannerText = 'ATTACK HIT!';
      bannerTone = 'attack';
    } else {
      const stolen = stealChips(p, e, 1);
      p.statuses.exposed = true;
      outcomeTitle = 'Trick Evaded';
      outcomeDetail = `Serangan meleset! Musuh mencuri ${stolen} Chip dan menebar EXPOSED.`;
      bannerText = 'EVADED · EXPOSED!';
      bannerTone = 'trick';
    }
  } else if (pAct === 'TRICK' && eAct === 'ATTACK') {
    if (diceComparison === 'enemy') {
      baseEnemyHitTier = 2;
      outcomeTitle = 'Heavy Hit';
      outcomeDetail = 'Attack musuh menghancurkan Trick milikmu secara telak.';
      bannerText = 'HEAVY HIT!';
      bannerTone = 'attack';
    } else if (diceComparison === 'tie') {
      baseEnemyHitTier = 1;
      outcomeTitle = 'Normal Hit';
      outcomeDetail = 'Dadu seri, inisiatif Attack musuh tetap masuk.';
      bannerText = 'PIERCED!';
      bannerTone = 'attack';
    } else {
      const stolen = stealChips(e, p, 1);
      chipsStolenByPlayer += stolen;
      e.statuses.exposed = true;
      outcomeTitle = 'Trick Evaded';
      outcomeDetail = `Kamu menghindar! Mencuri ${stolen} Chip dan membuat musuh EXPOSED.`;
      bannerText = 'TRICK EVADED!';
      bannerTone = 'trick';
    }
  } else if (pAct === 'TRICK' && eAct === 'GUARD') {
    if (diceComparison === 'player') {
      applyShatteredToEnemy = true;
      const stolen = stealChips(e, p, 2);
      chipsStolenByPlayer += stolen;
      outcomeTitle = 'Shield Crush';
      outcomeDetail = `Perisai musuh hancur (SHATTERED)! Kamu merampok ${stolen} Chip.`;
      bannerText = 'SHATTERED!';
      bannerTone = 'trick';
    } else if (diceComparison === 'tie') {
      const stolen = stealChips(e, p, 1);
      chipsStolenByPlayer += stolen;
      outcomeTitle = 'Guard Sapped';
      outcomeDetail = `Pertahanan musuh goyah. Kamu mencuri ${stolen} Chip.`;
      bannerText = 'GUARD SAPPED!';
      bannerTone = 'trick';
    } else {
      e.chips += 1;
      outcomeTitle = 'Iron Deflection';
      outcomeDetail = 'Trik digagalkan! Musuh memanen +1 Tactical Chip.';
      bannerText = 'IRON DEFLECTION!';
      bannerTone = 'guard';
    }
  } else if (pAct === 'GUARD' && eAct === 'TRICK') {
    if (diceComparison === 'enemy') {
      applyShatteredToPlayer = true;
      const stolen = stealChips(p, e, 2);
      outcomeTitle = 'Shield Crush';
      outcomeDetail = `Perisaimu hancur (SHATTERED)! Musuh merampok ${stolen} Chip.`;
      bannerText = 'SHATTERED!';
      bannerTone = 'trick';
    } else if (diceComparison === 'tie') {
      const stolen = stealChips(p, e, 1);
      outcomeTitle = 'Guard Sapped';
      outcomeDetail = `Pertahananmu terkikis. Musuh mencuri ${stolen} Chip.`;
      bannerText = 'GUARD SAPPED!';
      bannerTone = 'trick';
    } else {
      p.chips += 1;
      outcomeTitle = 'Iron Deflection';
      outcomeDetail = 'Trick musuh gagal total! Kamu memanen +1 Tactical Chip.';
      bannerText = 'IRON DEFLECTION!';
      bannerTone = 'guard';
    }
  } else if (pAct === 'GUARD' && eAct === 'ATTACK') {
    if (diceComparison === 'player') {
      p.chips += 2;
      p.statuses.momentum = true;
      outcomeTitle = 'Perfect Guard';
      outcomeDetail = 'Serangan ditangkis sempurna! +2 Chip & status MOMENTUM (+1 Dadu).';
      bannerText = 'PERFECT GUARD!';
      bannerTone = 'guard';
    } else if (diceComparison === 'tie') {
      p.chips += 1;
      outcomeTitle = 'Standard Block';
      outcomeDetail = 'Serangan diredam total (0 Damage). Panen +1 Tactical Chip.';
      bannerText = 'BLOCKED!';
      bannerTone = 'guard';
    } else {
      baseEnemyHitTier = 1;
      outcomeTitle = 'Guard Pierced';
      outcomeDetail = 'Perisai tertembus angka dadu lebih tinggi! Terima Normal Hit.';
      bannerText = 'GUARD PIERCED!';
      bannerTone = 'attack';
    }
  } else if (pAct === 'ATTACK' && eAct === 'GUARD') {
    if (diceComparison === 'enemy') {
      e.chips += 2;
      e.statuses.momentum = true;
      outcomeTitle = 'Perfect Guard';
      outcomeDetail = 'Seranganmu terpelanting! Musuh panen +2 Chip & MOMENTUM.';
      bannerText = 'PERFECT GUARD!';
      bannerTone = 'guard';
    } else if (diceComparison === 'tie') {
      e.chips += 1;
      outcomeTitle = 'Standard Block';
      outcomeDetail = 'Serangan diredam total oleh musuh (+1 Chip ke musuh).';
      bannerText = 'BLOCKED!';
      bannerTone = 'guard';
    } else {
      basePlayerHitTier = 1;
      outcomeTitle = 'Guard Pierced';
      outcomeDetail = 'Seranganmu menembus perisai lawan! Normal Hit masuk.';
      bannerText = 'GUARD PIERCED!';
      bannerTone = 'attack';
    }
  } else if (pAct === 'ATTACK' && eAct === 'ATTACK') {
    if (diceComparison === 'player') {
      basePlayerHitTier = delta >= 3 ? 2 : 1;
      e.statuses.exposed = true;
      outcomeTitle = 'Counter Slash';
      outcomeDetail = `Menang adu Attack (Delta +${delta})! Musuh juga terkena EXPOSED.`;
      bannerText = delta >= 3 ? 'COUNTER SLASH!' : 'SLASH WIN!';
      bannerTone = 'attack';
    } else if (diceComparison === 'enemy') {
      baseEnemyHitTier = delta >= 3 ? 2 : 1;
      p.statuses.exposed = true;
      outcomeTitle = 'Counter Slash';
      outcomeDetail = `Kalah adu Attack (Delta -${delta})! Kamu terkena EXPOSED.`;
      bannerText = delta >= 3 ? 'COUNTER SLASH!' : 'SLASHED!';
      bannerTone = 'attack';
    } else {
      basePlayerHitTier = 1;
      baseEnemyHitTier = 1;
      outcomeTitle = 'Cross-Counter Parity';
      outcomeDetail = 'Benturan serentak! Kedua petarung saling melukai.';
      bannerText = 'CROSS-COUNTER!';
      bannerTone = 'warning';
    }
  } else if (pAct === 'TRICK' && eAct === 'TRICK') {
    if (diceComparison === 'player') {
      const stolen = stealChips(e, p, 1);
      chipsStolenByPlayer += stolen;
      e.statuses.exposed = true;
      outcomeTitle = 'Mind Supremacy';
      outcomeDetail = `Unggul adu Trick! Mencuri ${stolen} Chip & musuh EXPOSED.`;
      bannerText = 'MIND SUPREMACY!';
      bannerTone = 'trick';
    } else if (diceComparison === 'enemy') {
      const stolen = stealChips(p, e, 1);
      p.statuses.exposed = true;
      outcomeTitle = 'Mind Supremacy';
      outcomeDetail = `Kalah adu Trick! Musuh mencuri ${stolen} Chip & kamu EXPOSED.`;
      bannerText = 'OUTPLAYED!';
      bannerTone = 'trick';
    } else {
      outcomeTitle = 'Mutual Bluff';
      outcomeDetail = 'Gertakan seimbang. Tidak ada Chip atau status yang berpindah.';
      bannerText = 'MUTUAL BLUFF';
      bannerTone = 'warning';
    }
  } else {
    // GUARD vs GUARD
    outcomeTitle = 'Total Stalemate';
    outcomeDetail = 'Kedua pihak bertahan pasif. Tidak ada damage atau panen Chip.';
    bannerText = 'STALEMATE';
    bannerTone = 'guard';
  }

  // Evaluate False Flag Contingency on Shattered
  if (applyShatteredToPlayer) {
    if (!p.contingencyUsed && p.contingency === 'false_flag') {
      p.contingencyUsed = true;
      p.contingencyRevealed = true;
      p.statuses.momentum = true;
      falseFlagTriggeredBy = 'player';
      events.push(`FALSE FLAG aktif! Penalti Shattered dibatalkan & kamu rebut MOMENTUM!`);
      bannerText = 'FALSE FLAG!';
      bannerTone = 'trick';
    } else {
      p.statuses.shattered = true;
    }
  }
  if (applyShatteredToEnemy) {
    if (!e.contingencyUsed && e.contingency === 'false_flag') {
      e.contingencyUsed = true;
      e.contingencyRevealed = true;
      e.statuses.momentum = true;
      falseFlagTriggeredBy = 'enemy';
      events.push(`FALSE FLAG musuh aktif! Shattered dibatalkan & musuh rebut MOMENTUM!`);
      bannerText = 'FALSE FLAG!';
      bannerTone = 'trick';
    } else {
      e.statuses.shattered = true;
    }
  }

  // Apply Damage Modifiers (Overdrive, Immune, Exposed, Overheat)
  const playerAttackRes = applyAttackModifiers({
    baseTier: basePlayerHitTier,
    attackerUsedOverdrive: pOdCalled,
    overdriveMirrored: pOdMirrored,
    defenderUsedImmune: eImmuneCalled,
    defenderWasExposed: eWasExposed,
    defenderWasShattered: eWasShattered,
    overheatMatch: overheatActive,
  });

  const enemyAttackRes = applyAttackModifiers({
    baseTier: baseEnemyHitTier,
    attackerUsedOverdrive: eOdCalled,
    overdriveMirrored: eOdMirrored,
    defenderUsedImmune: pImmuneCalled,
    defenderWasExposed: pWasExposed,
    defenderWasShattered: pWasShattered,
    overheatMatch: overheatActive,
  });

  // Compute numerical HP reductions
  let enemyDamageTaken =
    tierToDamage(playerAttackRes.tier, e.hp) + mirrorReflectToEnemy;
  let playerDamageTaken =
    tierToDamage(enemyAttackRes.tier, p.hp) + mirrorReflectToPlayer;

  if (playerAttackRes.negatedByImmune) {
    events.push(`${CHARACTERS[e.characterId].name} mengaktifkan IMMUNE! Damage dibatalkan total (0 HP).`);
    bannerText = 'FULL NEGATE!';
    bannerTone = 'guard';
  }
  if (enemyAttackRes.negatedByImmune) {
    events.push(`${CHARACTERS[p.characterId].name} mengaktifkan IMMUNE! Damage dibatalkan total (0 HP).`);
    bannerText = 'FULL NEGATE!';
    bannerTone = 'guard';
  }

  if (playerAttackRes.tier === 4) {
    bannerText = 'CATASTROPHE!';
    bannerTone = 'overdrive';
    events.push(`OVERDRIVE CATASTROPHE menghantam target yang rentan!`);
  } else if (enemyAttackRes.tier === 4) {
    bannerText = 'CATASTROPHE!';
    bannerTone = 'overdrive';
    events.push(`Musuh melancarkan OVERDRIVE CATASTROPHE!`);
  } else if (playerAttackRes.overdriveApplied || enemyAttackRes.overdriveApplied) {
    bannerText = 'OVERDRIVE HIT!';
    bannerTone = 'overdrive';
  } else if (mirrorTrapTriggeredBy) {
    bannerText = 'MIRROR TRAP!';
    bannerTone = 'overdrive';
  }

  // Apply HP changes
  e.hp = Math.max(0, e.hp - enemyDamageTaken);
  p.hp = Math.max(0, p.hp - playerDamageTaken);

  // Kael Passive: Bloodlust (Tier 2+ hit grants +1 Tactical Chip)
  if (p.characterId === 'kael' && playerAttackRes.tier >= 2) {
    p.chips += 1;
    events.push(`Pasif BLOODLUST Kael aktif: +1 Tactical Chip!`);
  }
  if (e.characterId === 'kael' && enemyAttackRes.tier >= 2) {
    e.chips += 1;
    events.push(`Pasif BLOODLUST musuh aktif: +1 Tactical Chip!`);
  }

  // Update Action Heat counters
  p.heat = updateActionHeat(p.heat, pAct);
  e.heat = updateActionHeat(e.heat, eAct);

  // Check Last Stand (HP <= 2 and still alive)
  if (p.hp > 0 && p.hp <= 2 && !p.statuses.lastStand) {
    p.statuses.lastStand = true;
    if (p.od === 0 && !p.desperateOdGranted) {
      p.od = 1;
      p.desperateOdGranted = true;
      events.push(`LAST STAND AKTIF! +1 Dadu permanen & +1 Desperate Overdrive gratis!`);
    } else {
      events.push(`LAST STAND AKTIF! +1 Dadu permanen di setiap lemparan!`);
    }
    if (!bannerText || bannerTone !== 'overdrive') {
      bannerText = 'LAST STAND!';
      bannerTone = 'warning';
    }
  }
  if (e.hp > 0 && e.hp <= 2 && !e.statuses.lastStand) {
    e.statuses.lastStand = true;
    if (e.od === 0 && !e.desperateOdGranted) {
      e.od = 1;
      e.desperateOdGranted = true;
      events.push(`LAST STAND musuh aktif! +1 Dadu permanen & +1 Desperate Overdrive!`);
    } else {
      events.push(`LAST STAND musuh aktif! +1 Dadu permanen!`);
    }
  }

  // Determine Shake Level
  let shakeLevel: RoundResolutionSummary['shakeLevel'] = 'none';
  if (
    playerAttackRes.tier >= 3 ||
    enemyAttackRes.tier >= 3 ||
    mirrorTrapTriggeredBy !== null
  ) {
    shakeLevel = 'critical';
  } else if (
    playerAttackRes.tier === 2 ||
    enemyAttackRes.tier === 2 ||
    p.statuses.shattered ||
    e.statuses.shattered
  ) {
    shakeLevel = 'heavy';
  } else if (playerDamageTaken > 0 || enemyDamageTaken > 0) {
    shakeLevel = 'normal';
  }

  // Determine Winner
  let winner: MatchState['winner'] = null;
  if (p.hp <= 0 && e.hp <= 0) {
    winner = 'draw';
  } else if (e.hp <= 0) {
    winner = 'player';
  } else if (p.hp <= 0) {
    winner = 'enemy';
  }

  // Stats tracking
  const playerBlindCallMade = (pOdCalled ? 1 : 0) + (pImmuneCalled ? 1 : 0);
  const playerBlindCallSuccess =
    (pOdCalled && playerAttackRes.overdriveApplied && enemyDamageTaken > 0 ? 1 : 0) +
    (pImmuneCalled && enemyAttackRes.negatedByImmune ? 1 : 0);

  const summary: RoundResolutionSummary = {
    round: state.round,
    playerAction: pAct,
    enemyAction: eAct,
    playerDie: pRoll,
    enemyDie: eRoll,
    delta,
    outcomeTitle,
    outcomeDetail,
    playerDamageTaken,
    enemyDamageTaken,
    playerDamageTier: enemyAttackRes.tier,
    enemyDamageTier: playerAttackRes.tier,
    bannerText,
    bannerTone,
    shakeLevel,
    events,
    mirrorTrapTriggeredBy,
    falseFlagTriggeredBy,
    doubleDownTriggeredBy,
  };

  const logTone: 'attack' | 'guard' | 'trick' | 'trap' | 'neutral' =
    mirrorTrapTriggeredBy || falseFlagTriggeredBy || doubleDownTriggeredBy
      ? 'trap'
      : pAct === 'ATTACK'
      ? 'attack'
      : pAct === 'GUARD'
      ? 'guard'
      : 'trick';

  const nextOverheat = isOverheatCondition(state.round + 1, p.od, e.od);

  const nextState: MatchState = {
    ...state,
    phase: winner ? 'MATCH_OVER' : 'PHASE_4_RESOLVE',
    overheatMatch: overheatActive || nextOverheat,
    player: p,
    enemy: e,
    playerHistory: [...state.playerHistory, pAct],
    enemyHistory: [...state.enemyHistory, eAct],
    blindCall: {
      playerOverdrive: pOdCalled,
      playerImmune: pImmuneCalled,
      enemyOverdrive: eOdCalled,
      enemyImmune: eImmuneCalled,
    },
    lastResolution: summary,
    winner,
    logs: [
      {
        id: `r-${state.round}-${Date.now()}`,
        round: state.round,
        title: `R${state.round}: ${pAct} [${pRoll.chosenFace === 'STAR' ? '★' : pRoll.numericValue}] vs ${eAct} [${eRoll.chosenFace === 'STAR' ? '★' : eRoll.numericValue}] — ${outcomeTitle}`,
        detail: [outcomeDetail, ...events].join(' '),
        tone: logTone,
      },
      ...state.logs,
    ].slice(0, 16),
    stats: {
      ...state.stats,
      endedAt: winner ? Date.now() : null,
      roundsPlayed: state.round,
      playerTotalDamage: state.stats.playerTotalDamage + enemyDamageTaken,
      enemyTotalDamage: state.stats.enemyTotalDamage + playerDamageTaken,
      playerChipsStolen: state.stats.playerChipsStolen + chipsStolenByPlayer,
      playerBlindCallsMade: state.stats.playerBlindCallsMade + playerBlindCallMade,
      playerBlindCallsSuccessful:
        state.stats.playerBlindCallsSuccessful + playerBlindCallSuccess,
    },
  };

  return { nextState, summary };
}

export function advanceToNextRound(state: MatchState): MatchState {
  if (state.winner) {
    return { ...state, phase: 'MATCH_OVER' };
  }
  const nextRound = state.round + 1;
  return {
    ...state,
    round: nextRound,
    phase: 'PHASE_1_SELECT',
    overheatMatch: isOverheatCondition(nextRound, state.player.od, state.enemy.od),
    selectedPlayerAction: null,
    selectedEnemyAction: null,
    playerSkillArmed: false,
    enemySkillArmed: false,
    playerRoll: null,
    enemyRoll: null,
    doubleDownWinner: null,
    pendingStarChoiceForPlayer: false,
    rerollState: {
      loserSide: null,
      currentDecider: null,
      playerDecided: false,
      enemyDecided: false,
      playerRerollsThisRound: 0,
      enemyRerollsThisRound: 0,
    },
    blindCall: {
      playerOverdrive: false,
      playerImmune: false,
      enemyOverdrive: false,
      enemyImmune: false,
    },
  };
}

export function describeContingency(id: ContingencyId): string {
  return CONTINGENCIES[id].name;
}
