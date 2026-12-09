export type ActionType = 'ATTACK' | 'GUARD' | 'TRICK';

export type CharacterId = 'kael' | 'mira' | 'vex';

export type ContingencyId = 'mirror_trap' | 'false_flag' | 'double_down';

export type Difficulty = 'standard' | 'brutal';

export type DieFace = 1 | 2 | 3 | 4 | 5 | 6 | 'STAR';

export type ScreenView = 'title' | 'setup' | 'arena';

export type TurnPhase =
  | 'PHASE_1_SELECT'
  | 'PHASE_2_DICE'
  | 'PHASE_3_BLIND_CALL'
  | 'PHASE_4_RESOLVE'
  | 'MATCH_OVER';

export type FighterPose =
  | 'idle'
  | 'windup'
  | 'attack'
  | 'guard'
  | 'trick'
  | 'hit'
  | 'ko';

export type DamageTier = 0 | 1 | 2 | 3 | 4;

export interface CharacterSpec {
  id: CharacterId;
  name: string;
  title: string;
  role: string;
  maxHp: number;
  maxOd: number;
  maxImmune: number;
  startChips: number;
  maxChipsSoft: number;
  die: [DieFace, DieFace, DieFace, DieFace, DieFace, DieFace];
  avgValue: string;
  accentColor: string;
  secondaryColor: string;
  skillName: string;
  skillType: 'PASSIVE' | 'ACTIVE';
  skillSummary: string;
  tacticalNote: string;
}

export interface ContingencySpec {
  id: ContingencyId;
  name: string;
  triggerLabel: string;
  effectSummary: string;
  accentColor: string;
}

export interface FighterStatuses {
  momentum: boolean; // +1 die on next Phase 2 roll
  exposed: boolean; // +1 tier damage taken, Overdrive -> Catastrophe
  shattered: boolean; // Cannot Guard, cannot spend Chips, cannot use Immune
  lastStand: boolean; // Permanent once HP <= 2 (+1 die permanently, +1 OD if 0)
}

export interface ActionHeatState {
  lastAction: ActionType | null;
  streak: number; // 1 = HEAT 1/2, 2 = LOCKED on next turn
}

export interface FighterState {
  characterId: CharacterId;
  hp: number;
  maxHp: number;
  od: number;
  maxOd: number;
  immune: number;
  maxImmune: number;
  chips: number;
  contingency: ContingencyId;
  contingencyUsed: boolean;
  contingencyRevealed: boolean;
  statuses: FighterStatuses;
  heat: ActionHeatState;
  uniqueSkillUsed: boolean; // For Mira (Aegis Surge) and Vex (Fate Rig)
  desperateOdGranted: boolean;
}

export interface DiceRollResult {
  faces: DieFace[];
  chosenFace: DieFace;
  numericValue: number;
  starTriggered: boolean;
  starChoice?: 'STEAL_CHIP' | 'INFLICT_EXPOSED';
}

export interface RerollTurnState {
  loserSide: 'player' | 'enemy' | null;
  currentDecider: 'player' | 'enemy' | null;
  playerDecided: boolean;
  enemyDecided: boolean;
  playerRerollsThisRound: number;
  enemyRerollsThisRound: number;
}

export interface BlindCallDecision {
  playerOverdrive: boolean;
  playerImmune: boolean;
  enemyOverdrive: boolean;
  enemyImmune: boolean;
}

export interface FloatingPopup {
  id: string;
  target: 'player' | 'enemy' | 'center';
  text: string;
  subtext?: string;
  tone: 'damage' | 'critical' | 'guard' | 'chip' | 'status' | 'trap' | 'heal';
}

export interface RoundResolutionSummary {
  round: number;
  playerAction: ActionType;
  enemyAction: ActionType;
  playerDie: DiceRollResult;
  enemyDie: DiceRollResult;
  delta: number;
  outcomeTitle: string;
  outcomeDetail: string;
  playerDamageTaken: number;
  enemyDamageTaken: number;
  playerDamageTier: DamageTier;
  enemyDamageTier: DamageTier;
  bannerText: string | null;
  bannerTone: 'attack' | 'guard' | 'trick' | 'warning' | 'overdrive';
  shakeLevel: 'none' | 'normal' | 'heavy' | 'critical';
  events: string[];
  mirrorTrapTriggeredBy: 'player' | 'enemy' | null;
  falseFlagTriggeredBy: 'player' | 'enemy' | null;
  doubleDownTriggeredBy: 'player' | 'enemy' | null;
}

export interface CombatLogEntry {
  id: string;
  round: number;
  title: string;
  detail: string;
  tone: 'attack' | 'guard' | 'trick' | 'trap' | 'neutral';
}

export interface MatchStats {
  startedAt: number;
  endedAt: number | null;
  roundsPlayed: number;
  playerTotalDamage: number;
  enemyTotalDamage: number;
  playerChipsSpent: number;
  playerChipsStolen: number;
  playerBlindCallsMade: number;
  playerBlindCallsSuccessful: number;
}

export interface GameSettings {
  soundEnabled: boolean;
  blindCallTimerEnabled: boolean;
  difficulty: Difficulty;
  cinematicPace: 'dramatic' | 'fast';
}

export interface PlayerRecord {
  wins: number;
  losses: number;
  bestRoundsWin: number | null;
}

export interface MatchState {
  round: number;
  phase: TurnPhase;
  difficulty: Difficulty;
  overheatMatch: boolean;
  player: FighterState;
  enemy: FighterState;
  playerHistory: ActionType[]; // Used by Brutal AI Markov tracker
  enemyHistory: ActionType[];
  selectedPlayerAction: ActionType | null;
  selectedEnemyAction: ActionType | null;
  playerSkillArmed: boolean; // Mira Aegis Surge or Vex Fate Rig armed this round
  enemySkillArmed: boolean;
  playerRoll: DiceRollResult | null;
  enemyRoll: DiceRollResult | null;
  doubleDownWinner: 'player' | 'enemy' | null;
  rerollState: RerollTurnState;
  pendingStarChoiceForPlayer: boolean;
  blindCall: BlindCallDecision;
  lastResolution: RoundResolutionSummary | null;
  winner: 'player' | 'enemy' | 'draw' | null;
  logs: CombatLogEntry[];
  stats: MatchStats;
}
