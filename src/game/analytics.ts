import { CHARACTERS, CONTINGENCIES, dieFaceNumeric } from './data';
import {
  canHeatOverride,
  canPlayActionNormally,
  isActionBannedByShattered,
  isActionLockedByHeat,
} from './engine';
import { ActionType, DieFace, FighterState, MatchState } from './types';

export interface DieOddsResult {
  winPct: number;
  tiePct: number;
  lossPct: number;
  starPct: number;
  expectedDelta: number;
  playerDiceCount: number;
  enemyDiceCount: number;
}

export interface ActionSynergyHint {
  action: ActionType;
  level: 'lethal' | 'strong' | 'caution' | 'neutral';
  badge: string | null;
  headline: string;
  detail: string;
  outcomes: {
    onWin: string;
    onTie: string;
    onLoss: string;
  };
}

/**
 * Computes the exact discrete distribution of max(roll_1, ..., roll_k) for a 6-face Rigged Die.
 * Returns a map from numeric value (0..6) to exact probability (summing to 1).
 */
function buildMaxRollDistribution(die: DieFace[], diceCount: number): Map<number, number> {
  // Single die PMF
  const singlePmf = new Map<number, number>();
  for (const face of die) {
    const val = dieFaceNumeric(face);
    singlePmf.set(val, (singlePmf.get(val) ?? 0) + 1 / 6);
  }

  if (diceCount <= 1) return singlePmf;

  // Convolve max(A, B) iteratively for k dice (exact analytical distribution, k <= 3)
  let current = singlePmf;
  for (let d = 1; d < diceCount; d++) {
    const next = new Map<number, number>();
    for (const [v1, p1] of current.entries()) {
      for (const [v2, p2] of singlePmf.entries()) {
        const m = Math.max(v1, v2);
        next.set(m, (next.get(m) ?? 0) + p1 * p2);
      }
    }
    current = next;
  }
  return current;
}

/**
 * Computes exact analytical win/tie/loss percentages between Player and Enemy Rigged Dice,
 * accounting for Momentum (+1 die), Last Stand (+1 die), and Double Down tie-break awareness.
 */
export function computeExactDieOdds(
  player: FighterState,
  enemy: FighterState,
  playerSkillArmed = false
): DieOddsResult {
  const pSpec = CHARACTERS[player.characterId];
  const eSpec = CHARACTERS[enemy.characterId];

  const playerDiceCount =
    1 + (player.statuses.momentum ? 1 : 0) + (player.statuses.lastStand ? 1 : 0);
  const enemyDiceCount =
    1 + (enemy.statuses.momentum ? 1 : 0) + (enemy.statuses.lastStand ? 1 : 0);

  // Vex Fate Rig armed: forces [★] (val 0) vs Enemy 1
  if (playerSkillArmed && player.characterId === 'vex' && !player.uniqueSkillUsed) {
    return {
      winPct: 0,
      tiePct: 0,
      lossPct: 100,
      starPct: 100,
      expectedDelta: -1,
      playerDiceCount: 1,
      enemyDiceCount: 1,
    };
  }

  const pDist = buildMaxRollDistribution(pSpec.die, playerDiceCount);
  const eDist = buildMaxRollDistribution(eSpec.die, enemyDiceCount);

  let winProb = 0;
  let tieProb = 0;
  let lossProb = 0;
  let expectedDelta = 0;

  for (const [pv, pp] of pDist.entries()) {
    for (const [ev, ep] of eDist.entries()) {
      const joint = pp * ep;
      expectedDelta += (pv - ev) * joint;
      if (pv > ev) winProb += joint;
      else if (pv === ev) tieProb += joint;
      else lossProb += joint;
    }
  }

  // Exact probability that at least one die shows STAR (for Vex)
  const starFaces = pSpec.die.filter((f) => f === 'STAR').length;
  const starProb = starFaces > 0 ? 1 - Math.pow(1 - starFaces / 6, playerDiceCount) : 0;

  return {
    winPct: Math.round(winProb * 100),
    tiePct: Math.round(tieProb * 100),
    lossPct: Math.round(lossProb * 100),
    starPct: Math.round(starProb * 100),
    expectedDelta: Math.round(expectedDelta * 10) / 10,
    playerDiceCount,
    enemyDiceCount,
  };
}

/**
 * Evaluates real-time tactical synergy, threat warnings, and RPS outcomes for a candidate action.
 */
export function evaluateActionSynergy(
  state: MatchState,
  action: ActionType
): ActionSynergyHint {
  const { player, enemy, playerSkillArmed, overheatMatch } = state;
  const enemyAttackLocked = isActionLockedByHeat(enemy, 'ATTACK');
  const enemyGuardLocked =
    isActionLockedByHeat(enemy, 'GUARD') || enemy.statuses.shattered;
  const enemyMirrorKnown =
    enemy.contingencyRevealed &&
    !enemy.contingencyUsed &&
    enemy.contingency === 'mirror_trap';

  const playerShatteredBan = isActionBannedByShattered(player, action);
  const playerHeatLocked = isActionLockedByHeat(player, action);
  const playerCanOverride = canHeatOverride(player, action);
  const playerHeatWarn = player.heat.lastAction === action && player.heat.streak === 1;

  // Base RPS outcome previews for quick tactical scanning
  const outcomes =
    action === 'ATTACK'
      ? {
          onWin: overheatMatch
            ? 'vs Trick -3 HP · vs Guard -2 HP'
            : 'vs Trick -2 HP · vs Guard -1 HP',
          onTie: 'vs Trick -1 HP · vs Attack -1/-1',
          onLoss: 'vs Trick: Miss + Exposed',
        }
      : action === 'GUARD'
      ? {
          onWin: 'vs Attack: 0 DMG · +2◆ +1 Dadu',
          onTie: 'vs Attack: 0 DMG · +1◆',
          onLoss: 'vs Trick: SHATTERED (-2◆)',
        }
      : {
          onWin: 'vs Guard: SHATTERED + Curi 2◆',
          onTie: 'vs Guard: Curi 1◆',
          onLoss: 'vs Attack: Terkena -2 HP',
        };

  if (playerShatteredBan) {
    return {
      action,
      level: 'caution',
      badge: 'BLOKIR',
      headline: 'GUARD lumpuh oleh status SHATTERED',
      detail: 'Pilih ATTACK atau TRICK untuk bertahan sampai ronde ini berakhir.',
      outcomes,
    };
  }

  if (playerHeatLocked && !playerCanOverride) {
    return {
      action,
      level: 'caution',
      badge: 'OVERHEAT',
      headline: `${action} terkunci (Heat 2/2)`,
      detail: 'Butuh 2◆ untuk Heat Override atau ganti aksi lain guna mendinginkan Heat.',
      outcomes,
    };
  }

  // --- ATTACK SYNERGIES ---
  if (action === 'ATTACK') {
    if ((enemy.statuses.exposed || enemy.statuses.shattered) && player.od > 0 && !enemyMirrorKnown) {
      return {
        action,
        level: 'lethal',
        badge: 'K.O.!',
        headline: 'SINERGI LETHAL: Lawan rentan terhadap Overdrive Catastrophe!',
        detail: enemy.statuses.shattered
          ? 'Lawan SHATTERED: tidak bisa Guard atau Immune. Overdrive = Instant K.O.!'
          : 'Lawan EXPOSED: Overdrive menembus langsung jadi Tier 4 Catastrophe!',
        outcomes,
      };
    }
    if (enemyMirrorKnown && player.od > 0) {
      return {
        action,
        level: 'caution',
        badge: 'TRAP!',
        headline: `Awas ${CONTINGENCIES.mirror_trap.name} terdeteksi di sisi lawan!`,
        detail: 'Serangan normal tetap aman, tetapi JANGAN aktifkan Overdrive Call di Fase 3.',
        outcomes,
      };
    }
    if (enemyGuardLocked) {
      return {
        action,
        level: 'strong',
        badge: 'CELAH',
        headline: 'Pertahanan lawan terbuka (GUARD terkunci)!',
        detail: 'Lawan mustahil memblokir dengan Guard. Peluang mendaratkan Heavy Hit sangat tinggi.',
        outcomes,
      };
    }
    if (player.characterId === 'kael' && (player.statuses.momentum || player.statuses.lastStand)) {
      return {
        action,
        level: 'strong',
        badge: 'BLOODLUST',
        headline: 'Sinergi +1 Dadu & Pasif Bloodlust Kael siap!',
        detail: 'Peluang angka 5–6 melonjak drastis; hit Tier 2+ memulihkan +1◆ gratis.',
        outcomes,
      };
    }
  }

  // --- GUARD SYNERGIES ---
  if (action === 'GUARD') {
    if (player.characterId === 'mira' && playerSkillArmed && !player.uniqueSkillUsed) {
      return {
        action,
        level: 'strong',
        badge: 'SURGE',
        headline: 'Sinergi AEGIS SURGE aktif bersama GUARD!',
        detail: 'Memilih GUARD ronde ini langsung memulihkan +1 HP dan memanen +2◆.',
        outcomes,
      };
    }
    if (enemyAttackLocked && enemy.chips < 2) {
      return {
        action,
        level: 'caution',
        badge: 'RISIKO',
        headline: 'ATTACK lawan terkunci — lawan berpotensi main TRICK!',
        detail: 'Waspadai Shield Crush (SHATTERED) jika nekat menahan dengan Guard.',
        outcomes,
      };
    }
    if (player.chips <= 1) {
      return {
        action,
        level: 'strong',
        badge: 'PANEN ◆',
        headline: 'Ekonomi Chip menipis — GUARD memanen +1 hingga +2◆',
        detail: 'Perfect Guard memberi +2◆ dan Momentum (+1 Dadu) untuk serangan balik ronde depan.',
        outcomes,
      };
    }
  }

  // --- TRICK SYNERGIES ---
  if (action === 'TRICK') {
    if (enemyAttackLocked && enemy.chips < 2) {
      return {
        action,
        level: 'strong',
        badge: 'COUNTER',
        headline: 'ATTACK lawan terkunci — TRICK unggul mendominasi tempo!',
        detail: 'Lawan tidak bisa menyerang tanpa Override. Curi Chip atau hancurkan Guard-nya.',
        outcomes,
      };
    }
    if (player.characterId === 'vex' && playerSkillArmed && !player.uniqueSkillUsed) {
      return {
        action,
        level: 'strong',
        badge: 'FATE RIG',
        headline: 'Sinergi FATE RIG memaksa [★] aktif & dadu musuh jadi 1!',
        detail: 'Kombo ideal untuk mencuri Chip sekaligus menebar EXPOSED sebelum Overdrive.',
        outcomes,
      };
    }
    if (enemy.characterId === 'mira' && !enemyGuardLocked && enemy.chips >= 2) {
      return {
        action,
        level: 'strong',
        badge: 'CRUSH',
        headline: 'Targetkan perisai Mira dengan Shield Crush!',
        detail: 'Menang dadu vs Guard melumpuhkan perisai + Immune lawan selama 1 ronde penuh.',
        outcomes,
      };
    }
  }

  if (playerHeatLocked && playerCanOverride) {
    return {
      action,
      level: 'caution',
      badge: '2◆ OVERRIDE',
      headline: `${action} terkunci Heat — Tap 2x untuk Heat Override (2◆)`,
      detail: 'Membakar 2 Tactical Chips membuka paksa aksi ini untuk mengejutkan bacaan AI.',
      outcomes,
    };
  }

  if (playerHeatWarn) {
    return {
      action,
      level: 'neutral',
      badge: 'HEAT 1/2',
      headline: `Peringatan Heat 1/2 pada ${action}`,
      detail: 'Memainkan kartu ini lagi akan menguncinya di ronde berikutnya.',
      outcomes,
    };
  }

  const legalCount = (['ATTACK', 'GUARD', 'TRICK'] as ActionType[]).filter((a) =>
    canPlayActionNormally(player, a)
  ).length;

  return {
    action,
    level: 'neutral',
    badge: null,
    headline:
      action === 'ATTACK'
        ? 'Agresi utama — menembus Trick & membuka Blind Call Overdrive'
        : action === 'GUARD'
        ? 'Pertahanan solid — meredam Attack & memanen Tactical Chips'
        : 'Sabotase taktis — memecah Guard (Shattered) & mencuri Chip',
    detail:
      legalCount < 3
        ? 'Gunakan kartu yang sedang dingin agar Action Heat tetap fleksibel.'
        : 'Arahkan kursor atau tekan 1 / 2 / 3 untuk mengeksekusi aksi ronde ini.',
    outcomes,
  };
}
