import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  HelpCircle,
  Pause,
  ScrollText,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  chooseEnemyContingency,
  decideEnemyBlindCall,
  decideEnemyPhase1,
  decideEnemyReroll,
} from './game/ai';
import { CHARACTERS, CONTINGENCIES } from './game/data';
import {
  advanceToNextRound,
  canHeatOverride,
  canPlayActionNormally,
  canReroll,
  canScanContingency,
  canUseActiveSkill,
  computeLoserSide,
  createInitialMatchState,
  evaluateBlindCallNeeded,
  getBlindCallOptions,
  isActionBannedByShattered,
  resolveFullRound,
  rollRiggedDie,
} from './game/engine';
import {
  AnimeCutInPayload,
  buildAnimeCutInPayload,
  buildOpeningPrologue,
  CHARACTER_STAKES,
  createInitialSeenNarrativeFlags,
  evaluatePostClashNarrativeBeat,
  getCameraFocusForSide,
  NarrativeBeat,
  SeenNarrativeFlags,
} from './game/narrative';
import { soundEngine } from './game/sound';
import {
  ActionType,
  CharacterId,
  ContingencyId,
  FighterPose,
  FloatingPopup,
  GameSettings,
  MatchState,
  PlayerRecord,
  RoundResolutionSummary,
  ScreenView,
} from './game/types';
import { ActionDeck } from './components/ActionDeck';
import { AnimeCutInBanner } from './components/AnimeCutInBanner';
import { ArenaWorldObjects } from './components/ArenaWorldObjects';
import {
  BattlefieldCanvas,
  BattlefieldCanvasHandle,
} from './components/BattlefieldCanvas';
import { BlindCallOverlay } from './components/BlindCallOverlay';
import { ClashVfxEvent, ClashVfxLayer } from './components/ClashVfxLayer';
import { DiceClashStage } from './components/DiceClashStage';
import { FighterInWorldUnit } from './components/FighterSprite';
import { MatchEndModal } from './components/MatchEndModal';
import { NarrativeBeatOverlay } from './components/NarrativeBeatOverlay';
import { PauseModal, SettingsModal } from './components/Overlays';
import { QuickGuideModal } from './components/QuickGuideModal';
import { RiggedDieStrip } from './components/RiggedDieStrip';
import { SetupScreen } from './components/SetupScreen';
import { TitleScreen } from './components/TitleScreen';

const STORAGE_SETTINGS_KEY = 'overdrive_v5_settings';
const STORAGE_RECORD_KEY = 'overdrive_v5_record';

function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        soundEnabled: parsed.soundEnabled ?? true,
        blindCallTimerEnabled: parsed.blindCallTimerEnabled ?? true,
        difficulty: parsed.difficulty === 'brutal' ? 'brutal' : 'standard',
        cinematicPace: parsed.cinematicPace === 'fast' ? 'fast' : 'dramatic',
      };
    }
  } catch {
    // Ignore storage read issues
  }
  return {
    soundEnabled: true,
    blindCallTimerEnabled: true,
    difficulty: 'standard',
    cinematicPace: 'dramatic',
  };
}

function loadRecord(): PlayerRecord {
  try {
    const raw = localStorage.getItem(STORAGE_RECORD_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        wins: Number(parsed.wins) || 0,
        losses: Number(parsed.losses) || 0,
        bestRoundsWin: parsed.bestRoundsWin ? Number(parsed.bestRoundsWin) : null,
      };
    }
  } catch {
    // Ignore storage read issues
  }
  return { wins: 0, losses: 0, bestRoundsWin: null };
}

export default function App() {
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [record, setRecord] = useState<PlayerRecord>(() => loadRecord());

  // Phase 0 Setup selections
  const [playerChar, setPlayerChar] = useState<CharacterId>('kael');
  const [enemyChar, setEnemyChar] = useState<CharacterId>('mira');
  const [playerContingency, setPlayerContingency] = useState<ContingencyId>('double_down');

  // Navigation & Modal states
  const [screen, setScreen] = useState<ScreenView>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'arena';
    }
    return 'title';
  });
  const [paused, setPaused] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showTacticalDrawer, setShowTacticalDrawer] = useState(false);

  // Pro UX Preview & Two-Step Heat Override State
  const [hoveredAction, setHoveredAction] = useState<ActionType | null>(null);
  const [armedOverride, setArmedOverride] = useState<ActionType | null>(null);

  // Active Match State
  const [match, setMatch] = useState<MatchState>(() =>
    createInitialMatchState({
      playerChar: 'kael',
      enemyChar: 'mira',
      playerContingency: 'double_down',
      enemyContingency: 'mirror_trap',
      difficulty: settings.difficulty,
    })
  );

  // Visual Choreography State (Poses, Flash, Popups, Banner, Camera Tilt)
  const [playerPose, setPlayerPose] = useState<FighterPose>('idle');
  const [enemyPose, setEnemyPose] = useState<FighterPose>('idle');
  const [playerHitFlash, setPlayerHitFlash] = useState(false);
  const [enemyHitFlash, setEnemyHitFlash] = useState(false);
  const [playerPopups, setPlayerPopups] = useState<FloatingPopup[]>([]);
  const [enemyPopups, setEnemyPopups] = useState<FloatingPopup[]>([]);
  const [banner, setBanner] = useState<{
    id: string;
    text: string;
    tone: RoundResolutionSummary['bannerTone'];
  } | null>(null);
  const [isRollingAnim, setIsRollingAnim] = useState(false);
  const [cameraTiltDeg, setCameraTiltDeg] = useState(0);
  const [cameraZoom, setCameraZoom] = useState(1);
  const [cameraPan, setCameraPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [clashVfx, setClashVfx] = useState<ClashVfxEvent | null>(null);

  // Dramatic Roleplay Director State (Narrative Beats, Anime Cut-In, Impact Flash)
  const [activeNarrative, setActiveNarrative] = useState<NarrativeBeat | null>(null);
  const [activeCutIn, setActiveCutIn] = useState<AnimeCutInPayload | null>(null);
  const [isCinematicBusy, setIsCinematicBusy] = useState(false);
  const [impactFlashColor, setImpactFlashColor] = useState<string | null>(null);
  const [showMatchEndModal, setShowMatchEndModal] = useState(false);

  const canvasRef = useRef<BattlefieldCanvasHandle | null>(null);
  const timersRef = useRef<number[]>([]);
  const seenNarrativeFlagsRef = useRef<SeenNarrativeFlags>(createInitialSeenNarrativeFlags());

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearScheduled = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  // Reset hover/override cleanly on round or phase transitions
  useEffect(() => {
    setHoveredAction(null);
    setArmedOverride(null);
  }, [match.round, match.phase]);

  // Sync audio enabled
  useEffect(() => {
    soundEngine.setEnabled(settings.soundEnabled);
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  // Sync document.body.dataset.state for testability & game shell hygiene
  useEffect(() => {
    let stateAttr = 'title';
    if (screen === 'title') stateAttr = 'title';
    else if (screen === 'setup') stateAttr = 'setup';
    else if (paused) stateAttr = 'paused';
    else if (match.phase === 'MATCH_OVER') stateAttr = 'gameover';
    else stateAttr = 'playing';
    document.body.dataset.state = stateAttr;
  }, [screen, paused, match.phase]);

  // Cleanup timers on unmount
  useEffect(() => clearScheduled, [clearScheduled]);

  const pushPopup = useCallback(
    (target: 'player' | 'enemy', text: string, tone: FloatingPopup['tone']) => {
      const id = `${target}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const entry: FloatingPopup = { id, target, text, tone };
      if (target === 'player') {
        setPlayerPopups((prev) => [...prev.slice(-3), entry]);
        schedule(() => {
          setPlayerPopups((prev) => prev.filter((p) => p.id !== id));
        }, 1200);
      } else {
        setEnemyPopups((prev) => [...prev.slice(-3), entry]);
        schedule(() => {
          setEnemyPopups((prev) => prev.filter((p) => p.id !== id));
        }, 1200);
      }
    },
    [schedule]
  );

  const showBanner = useCallback(
    (text: string, tone: RoundResolutionSummary['bannerTone'], duration = 1250) => {
      const id = `banner-${Date.now()}`;
      setBanner({ id, text, tone });
      schedule(() => {
        setBanner((cur) => (cur?.id === id ? null : cur));
      }, duration);
    },
    [schedule]
  );

  const startNewDuel = useCallback(
    (pChar = playerChar, eChar = enemyChar, pCont = playerContingency) => {
      clearScheduled();
      const enemyCont = chooseEnemyContingency(eChar);
      const fresh = createInitialMatchState({
        playerChar: pChar,
        enemyChar: eChar,
        playerContingency: pCont,
        enemyContingency: enemyCont,
        difficulty: settings.difficulty,
      });
      setMatch(fresh);
      setPlayerPose('idle');
      setEnemyPose('idle');
      setPlayerHitFlash(false);
      setEnemyHitFlash(false);
      setPlayerPopups([]);
      setEnemyPopups([]);
      setBanner(null);
      setIsRollingAnim(false);
      setHoveredAction(null);
      setArmedOverride(null);
      setCameraTiltDeg(0);
      setCameraZoom(1);
      setCameraPan({ x: 0, y: 0 });
      setActiveCutIn(null);
      setIsCinematicBusy(false);
      setImpactFlashColor(null);
      setShowMatchEndModal(false);
      seenNarrativeFlagsRef.current = createInitialSeenNarrativeFlags();
      setPaused(false);
      setShowGuide(false);
      setScreen('arena');

      if (settings.cinematicPace === 'dramatic') {
        setActiveNarrative(buildOpeningPrologue(pChar, eChar, pCont));
        soundEngine.playNarrativeBlip();
      } else {
        setActiveNarrative(null);
        soundEngine.playClick();
      }
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    },
    [
      clearScheduled,
      enemyChar,
      playerChar,
      playerContingency,
      settings.cinematicPace,
      settings.difficulty,
    ]
  );

  // Execute Phase 4 Resolution with Multi-Beat Drama:
  // Beat 1: Zoom In & Windup -> Beat 2: Anime Cut-In Banner -> Beat 3: Action Lunge, Impact Flash & Hitstop -> Beat 4: Roleplay Narrative Pause
  const executeResolution = useCallback(
    (
      currentState: MatchState,
      playerCall: { playerOverdrive: boolean; playerImmune: boolean }
    ) => {
      const aiCall = decideEnemyBlindCall(currentState);
      const blindCall = {
        playerOverdrive: playerCall.playerOverdrive,
        playerImmune: playerCall.playerImmune,
        enemyOverdrive: aiCall.enemyOverdrive,
        enemyImmune: aiCall.enemyImmune,
      };

      const { nextState, summary } = resolveFullRound({ state: currentState, blindCall });
      const pAct = summary.playerAction;
      const eAct = summary.enemyAction;

      const cutIn = buildAnimeCutInPayload(currentState, summary, blindCall);
      const focusCam = getCameraFocusForSide(cutIn.side);
      const isDramatic = settings.cinematicPace === 'dramatic';

      const zoomHoldMs = isDramatic ? 560 : 180;
      const cutInHoldMs = isDramatic ? 940 : 420;
      const lungeToImpactMs = isDramatic ? 200 : 140;
      const impactSettleMs = isDramatic ? 840 : 480;

      // BEAT 1 (0ms): Cinema Zoom-In onto spotlighted fighter + Windup Charge Aura
      setIsCinematicBusy(true);
      setCameraZoom(focusCam.zoom);
      setCameraTiltDeg(focusCam.tiltDeg);
      setCameraPan({ x: focusCam.panX, y: focusCam.panY });

      if (cutIn.side === 'player') {
        setPlayerPose('windup');
        setEnemyPose('idle');
      } else {
        setEnemyPose('windup');
        setPlayerPose('idle');
      }

      if (blindCall.playerOverdrive || blindCall.enemyOverdrive) {
        soundEngine.playOverdriveSiren();
        setClashVfx({ id: `vfx-od-${Date.now()}`, kind: 'overdrive' });
      } else {
        soundEngine.playDramaticCharge();
      }

      // BEAT 2 (zoomHoldMs): Diagonal Anime Character Cut-In Banner with Battle Cry
      schedule(() => {
        setActiveCutIn(cutIn);
        soundEngine.playAnimeCutIn();
      }, zoomHoldMs);

      // BEAT 3 (zoomHoldMs + cutInHoldMs): Dismiss Cut-In -> Launch Action Lunge -> Impact & Hitstop!
      const lungeStartMs = zoomHoldMs + cutInHoldMs;
      schedule(() => {
        setActiveCutIn(null);
        // Whip camera slightly toward target for visceral follow-through
        const counterFocus = getCameraFocusForSide(cutIn.side === 'player' ? 'enemy' : 'player');
        setCameraZoom(1.13);
        setCameraTiltDeg(counterFocus.tiltDeg * 0.65);
        setCameraPan({ x: counterFocus.panX * 0.4, y: counterFocus.panY * 0.4 });

        setPlayerPose(pAct === 'ATTACK' ? 'attack' : pAct === 'GUARD' ? 'guard' : 'trick');
        setEnemyPose(eAct === 'ATTACK' ? 'attack' : eAct === 'GUARD' ? 'guard' : 'trick');

        // Hit-stop impact frame after lunge anticipation
        schedule(() => {
          setMatch(nextState);

          const isCriticalHit =
            summary.enemyDamageTier >= 3 ||
            summary.playerDamageTier >= 3 ||
            blindCall.playerOverdrive ||
            blindCall.enemyOverdrive;
          const isHeavyImpact =
            summary.enemyDamageTaken > 0 ||
            summary.playerDamageTaken > 0 ||
            nextState.enemy.statuses.shattered ||
            nextState.player.statuses.shattered;

          if (isHeavyImpact) {
            setImpactFlashColor(
              isCriticalHit
                ? 'rgba(255, 230, 0, 0.55)'
                : nextState.enemy.statuses.shattered || nextState.player.statuses.shattered
                ? 'rgba(213, 0, 249, 0.45)'
                : 'rgba(255, 255, 255, 0.48)'
            );
            schedule(() => setImpactFlashColor(null), 260);
          }

          if (summary.enemyDamageTaken > 0) {
            setClashVfx({ id: `vfx-se-${Date.now()}`, kind: 'slash-enemy' });
          } else if (summary.playerDamageTaken > 0) {
            setClashVfx({ id: `vfx-sp-${Date.now()}`, kind: 'slash-player' });
          } else if (nextState.enemy.statuses.shattered) {
            setClashVfx({ id: `vfx-she-${Date.now()}`, kind: 'shatter-enemy' });
          } else if (nextState.player.statuses.shattered) {
            setClashVfx({ id: `vfx-shp-${Date.now()}`, kind: 'shatter-player' });
          } else if (eAct === 'GUARD' && pAct === 'ATTACK') {
            setClashVfx({ id: `vfx-ge-${Date.now()}`, kind: 'guard-enemy' });
          } else if (pAct === 'GUARD' && eAct === 'ATTACK') {
            setClashVfx({ id: `vfx-gp-${Date.now()}`, kind: 'guard-player' });
          }
          schedule(() => setClashVfx(null), 420);

          if (summary.bannerText) {
            showBanner(summary.bannerText, summary.bannerTone, 1650);
          }

          if (summary.shakeLevel !== 'none') {
            canvasRef.current?.triggerShake(summary.shakeLevel);
          } else if (isHeavyImpact) {
            canvasRef.current?.triggerShake('normal');
          }

          // Enemy hit reactions & popups
          if (summary.enemyDamageTaken > 0) {
            setEnemyHitFlash(true);
            setEnemyPose(nextState.enemy.hp <= 0 ? 'ko' : 'hit');
            soundEngine.playHeavyImpact(summary.enemyDamageTier >= 2);
            canvasRef.current?.spawnBurst({
              xNorm: 0.72,
              yNorm: 0.34,
              color: summary.enemyDamageTier >= 3 ? '#FFE600' : '#FF2A54',
              secondaryColor: '#FFFFFF',
              count: summary.enemyDamageTier >= 3 ? 34 : 20,
              kind: 'slash',
            });
            canvasRef.current?.triggerShockwave(
              0.72,
              0.36,
              summary.enemyDamageTier >= 3 ? '#FFE600' : '#FF2A54'
            );
            if (summary.enemyDamageTier >= 2) {
              schedule(() => {
                canvasRef.current?.triggerShockwave(0.72, 0.36, '#FFFFFF');
              }, 95);
            }
            pushPopup(
              'enemy',
              summary.enemyDamageTier === 4
                ? `K.O. -${summary.enemyDamageTaken}`
                : `-${summary.enemyDamageTaken} HP`,
              summary.enemyDamageTier >= 3 ? 'critical' : 'damage'
            );
            schedule(() => setEnemyHitFlash(false), 170);
          } else if (nextState.enemy.statuses.shattered) {
            soundEngine.playShatter();
            canvasRef.current?.spawnBurst({
              xNorm: 0.72,
              yNorm: 0.34,
              color: '#D500F9',
              secondaryColor: '#F8FAFC',
              count: 24,
              kind: 'shard',
            });
            canvasRef.current?.triggerShockwave(0.72, 0.36, '#D500F9');
            pushPopup('enemy', 'SHATTERED!', 'status');
          } else if (eAct === 'GUARD' && pAct === 'ATTACK') {
            soundEngine.playGuardBlock();
            canvasRef.current?.spawnBurst({
              xNorm: 0.72,
              yNorm: 0.34,
              color: '#00E5FF',
              count: 16,
              kind: 'shard',
            });
            canvasRef.current?.triggerShockwave(0.72, 0.36, '#00E5FF');
            pushPopup('enemy', 'BLOCKED!', 'guard');
          }

          // Player hit reactions & popups
          if (summary.playerDamageTaken > 0) {
            setPlayerHitFlash(true);
            setPlayerPose(nextState.player.hp <= 0 ? 'ko' : 'hit');
            soundEngine.playHeavyImpact(summary.playerDamageTier >= 2);
            canvasRef.current?.spawnBurst({
              xNorm: 0.28,
              yNorm: 0.6,
              color: summary.playerDamageTier >= 3 ? '#FFE600' : '#FF2A54',
              secondaryColor: '#FFFFFF',
              count: summary.playerDamageTier >= 3 ? 34 : 20,
              kind: 'slash',
            });
            canvasRef.current?.triggerShockwave(
              0.28,
              0.62,
              summary.playerDamageTier >= 3 ? '#FFE600' : '#FF2A54'
            );
            if (summary.playerDamageTier >= 2) {
              schedule(() => {
                canvasRef.current?.triggerShockwave(0.28, 0.62, '#FFFFFF');
              }, 95);
            }
            pushPopup(
              'player',
              summary.playerDamageTier === 4
                ? `K.O. -${summary.playerDamageTaken}`
                : `-${summary.playerDamageTaken} HP`,
              summary.playerDamageTier >= 3 ? 'critical' : 'damage'
            );
            schedule(() => setPlayerHitFlash(false), 170);
          } else if (nextState.player.statuses.shattered) {
            soundEngine.playShatter();
            canvasRef.current?.spawnBurst({
              xNorm: 0.28,
              yNorm: 0.6,
              color: '#D500F9',
              secondaryColor: '#F8FAFC',
              count: 24,
              kind: 'shard',
            });
            canvasRef.current?.triggerShockwave(0.28, 0.62, '#D500F9');
            pushPopup('player', 'SHATTERED!', 'status');
          } else if (pAct === 'GUARD' && eAct === 'ATTACK') {
            soundEngine.playGuardBlock();
            canvasRef.current?.spawnBurst({
              xNorm: 0.28,
              yNorm: 0.6,
              color: '#00E5FF',
              count: 16,
              kind: 'shard',
            });
            canvasRef.current?.triggerShockwave(0.28, 0.62, '#00E5FF');
            pushPopup('player', 'BLOCKED!', 'guard');
          }

          if (summary.mirrorTrapTriggeredBy) {
            pushPopup(
              summary.mirrorTrapTriggeredBy === 'enemy' ? 'player' : 'enemy',
              'MIRROR TRAP!',
              'trap'
            );
          }

          // Record Win / Loss on Match Over
          if (nextState.winner) {
            if (nextState.winner === 'player') {
              soundEngine.playVictory();
              setRecord((prev) => {
                const updated: PlayerRecord = {
                  wins: prev.wins + 1,
                  losses: prev.losses,
                  bestRoundsWin:
                    prev.bestRoundsWin === null
                      ? nextState.round
                      : Math.min(prev.bestRoundsWin, nextState.round),
                };
                try {
                  localStorage.setItem(STORAGE_RECORD_KEY, JSON.stringify(updated));
                } catch {
                  // ignore
                }
                return updated;
              });
            } else {
              soundEngine.playDefeat();
              setRecord((prev) => {
                const updated: PlayerRecord = {
                  wins: prev.wins,
                  losses: prev.losses + 1,
                  bestRoundsWin: prev.bestRoundsWin,
                };
                try {
                  localStorage.setItem(STORAGE_RECORD_KEY, JSON.stringify(updated));
                } catch {
                  // ignore
                }
                return updated;
              });
            }
          }

          // BEAT 4: Smoothly settle camera & trigger player-paced Roleplay Narrative Pause on pivotal events
          schedule(() => {
            setCameraTiltDeg(0);
            setCameraZoom(1);
            setCameraPan({ x: 0, y: 0 });
            setPlayerPose(nextState.player.hp <= 0 ? 'ko' : 'idle');
            setEnemyPose(nextState.enemy.hp <= 0 ? 'ko' : 'idle');
            setIsCinematicBusy(false);

            const { beat, nextFlags } = evaluatePostClashNarrativeBeat(
              currentState,
              nextState,
              summary,
              seenNarrativeFlagsRef.current
            );
            seenNarrativeFlagsRef.current = nextFlags;

            if (beat && (isDramatic || beat.kind === 'match_climax')) {
              setActiveNarrative(beat);
              soundEngine.playNarrativeBlip();
              if (nextState.winner !== null) {
                setShowMatchEndModal(false);
              }
            } else if (nextState.winner !== null) {
              setShowMatchEndModal(true);
            }
          }, impactSettleMs);
        }, lungeToImpactMs);
      }, lungeStartMs);
    },
    [pushPopup, schedule, settings.cinematicPace, showBanner]
  );

  // Move from Phase 2 Dice into Phase 3 Blind Call or directly to Phase 4
  const proceedFromDiceToBlindOrResolve = useCallback(
    (stateAfterDice: MatchState) => {
      const pAct = stateAfterDice.selectedPlayerAction!;
      const eAct = stateAfterDice.selectedEnemyAction!;
      const blindNeeded = evaluateBlindCallNeeded(pAct, eAct);

      if (!blindNeeded) {
        executeResolution(stateAfterDice, { playerOverdrive: false, playerImmune: false });
        return;
      }

      const opts = getBlindCallOptions(stateAfterDice);
      if (opts.anyPlayerDecision) {
        soundEngine.playOverdriveSiren();
        setMatch({ ...stateAfterDice, phase: 'PHASE_3_BLIND_CALL' });
      } else {
        executeResolution(stateAfterDice, { playerOverdrive: false, playerImmune: false });
      }
    },
    [executeResolution]
  );

  // Evaluate next decider in Loser-First Reroll Protocol
  const advanceRerollProtocol = useCallback(
    (currentState: MatchState) => {
      const pVal = currentState.playerRoll?.numericValue ?? 0;
      const eVal = currentState.enemyRoll?.numericValue ?? 0;
      const loser = computeLoserSide(pVal, eVal);

      const pCan = canReroll(currentState.player, currentState.rerollState.playerRerollsThisRound);
      const eCan = canReroll(currentState.enemy, currentState.rerollState.enemyRerollsThisRound);

      const { playerDecided, enemyDecided } = currentState.rerollState;

      let nextDecider: 'player' | 'enemy' | null = null;

      if (!playerDecided && !enemyDecided) {
        if (loser === 'player') {
          nextDecider = pCan ? 'player' : eCan ? 'enemy' : null;
        } else if (loser === 'enemy') {
          nextDecider = eCan ? 'enemy' : pCan ? 'player' : null;
        } else {
          // Tie: player decides first if able
          nextDecider = pCan ? 'player' : eCan ? 'enemy' : null;
        }
      } else if (playerDecided && !enemyDecided) {
        nextDecider = eCan ? 'enemy' : null;
      } else if (!playerDecided && enemyDecided) {
        nextDecider = pCan ? 'player' : null;
      }

      if (!nextDecider) {
        // Both sides done -> proceed to Phase 3 or Phase 4
        proceedFromDiceToBlindOrResolve(currentState);
        return;
      }

      const updated: MatchState = {
        ...currentState,
        rerollState: {
          ...currentState.rerollState,
          loserSide: loser,
          currentDecider: nextDecider,
        },
      };
      setMatch(updated);

      // If it's AI's turn to decide reroll, trigger heuristic decision after short beat
      if (nextDecider === 'enemy') {
        schedule(() => {
          const wantsReroll = decideEnemyReroll(updated);
          if (wantsReroll) {
            soundEngine.playChipSpend();
            soundEngine.playDiceRoll();
            canvasRef.current?.spawnBurst({
              xNorm: 0.72,
              yNorm: 0.34,
              color: '#B8FF00',
              count: 14,
              kind: 'chip',
            });
            pushPopup('enemy', 'REROLL -1◆', 'chip');
            setIsRollingAnim(true);

            schedule(() => {
              const newEnemyRoll = rollRiggedDie(updated.enemy);
              const afterAiReroll: MatchState = {
                ...updated,
                enemy: { ...updated.enemy, chips: updated.enemy.chips - 1 },
                enemyRoll: newEnemyRoll,
                rerollState: {
                  ...updated.rerollState,
                  enemyDecided: true,
                  enemyRerollsThisRound: updated.rerollState.enemyRerollsThisRound + 1,
                  // If enemy overtook player, allow player to respond if they haven't spent max rerolls
                  playerDecided:
                    newEnemyRoll.numericValue >= (updated.playerRoll?.numericValue ?? 0)
                      ? false
                      : updated.rerollState.playerDecided,
                },
              };
              setIsRollingAnim(false);
              advanceRerollProtocol(afterAiReroll);
            }, 380);
          } else {
            const passed: MatchState = {
              ...updated,
              rerollState: { ...updated.rerollState, enemyDecided: true },
            };
            advanceRerollProtocol(passed);
          }
        }, 520);
      }
    },
    [proceedFromDiceToBlindOrResolve, pushPopup, schedule]
  );

  // PHASE 1: Player Scans Enemy Contingency (1 Chip)
  const handleScanEnemy = useCallback(() => {
    if (match.phase !== 'PHASE_1_SELECT') return;
    if (!canScanContingency(match.player, match.enemy)) return;
    soundEngine.playChipSpend();
    canvasRef.current?.spawnBurst({
      xNorm: 0.7,
      yNorm: 0.25,
      color: '#B8FF00',
      count: 16,
      kind: 'chip',
    });
    const contName = CONTINGENCIES[match.enemy.contingency].name;
    pushPopup('enemy', `SCAN: ${contName}`, 'chip');
    showBanner(`TERDETEKSI: ${contName.toUpperCase()}!`, 'trick', 1200);

    setMatch((prev) => ({
      ...prev,
      player: { ...prev.player, chips: prev.player.chips - 1 },
      enemy: { ...prev.enemy, contingencyRevealed: true },
      stats: { ...prev.stats, playerChipsSpent: prev.stats.playerChipsSpent + 1 },
    }));
  }, [match.enemy, match.phase, match.player, pushPopup, showBanner]);

  // PHASE 1: Toggle Character Unique Active Skill (Mira Aegis Surge / Vex Fate Rig)
  const handleToggleUniqueSkill = useCallback(() => {
    if (match.phase !== 'PHASE_1_SELECT') return;
    if (!canUseActiveSkill(match.player)) return;
    soundEngine.playClick();
    setMatch((prev) => ({
      ...prev,
      playerSkillArmed: !prev.playerSkillArmed,
    }));
  }, [match.phase, match.player]);

  // PHASE 1 -> PHASE 2: Player locks in one of the 3 main actions
  const handleSelectAction = useCallback(
    (action: ActionType, isHeatOverride: boolean) => {
      if (match.phase !== 'PHASE_1_SELECT' || paused) return;

      const aiDecision = decideEnemyPhase1(match);
      soundEngine.playClick();

      // Clone fighters to apply Phase 1 costs & active skills
      const p = { ...match.player };
      const e = { ...match.enemy };
      let chipsSpentByPlayer = 0;

      if (isHeatOverride) {
        p.chips -= 2;
        chipsSpentByPlayer += 2;
        soundEngine.playChipSpend();
        showBanner('HEAT OVERRIDE!', 'warning', 950);
        pushPopup('player', 'OVERRIDE -2◆', 'chip');
        canvasRef.current?.spawnBurst({
          xNorm: 0.28,
          yNorm: 0.62,
          color: '#FFE600',
          secondaryColor: '#FF2A54',
          count: 18,
          kind: 'chip',
        });
      }

      if (aiDecision.shouldScan && canScanContingency(e, p)) {
        e.chips -= 1;
        p.contingencyRevealed = true;
        pushPopup('player', 'DI-SCAN MUSUH!', 'status');
      }
      if (aiDecision.useHeatOverride && e.chips >= 2) {
        e.chips -= 2;
        pushPopup('enemy', 'OVERRIDE -2◆', 'chip');
      }

      // Apply Mira Aegis Surge (if armed + chose Guard) or Vex Fate Rig
      let pFateRig = false;
      let eFateRig = false;

      if (match.playerSkillArmed && !p.uniqueSkillUsed) {
        if (p.characterId === 'mira' && action === 'GUARD') {
          p.uniqueSkillUsed = true;
          p.hp = Math.min(p.maxHp, p.hp + 1);
          p.chips += 2;
          pushPopup('player', '+1 HP · +2◆', 'heal');
          showBanner('AEGIS SURGE!', 'guard', 1000);
        } else if (p.characterId === 'vex') {
          p.uniqueSkillUsed = true;
          pFateRig = true;
          pushPopup('player', 'FATE RIG [★]!', 'status');
          showBanner('FATE RIG AKTIF!', 'trick', 1000);
        }
      }

      if (aiDecision.activateUniqueSkill && !e.uniqueSkillUsed) {
        if (e.characterId === 'mira' && aiDecision.action === 'GUARD') {
          e.uniqueSkillUsed = true;
          e.hp = Math.min(e.maxHp, e.hp + 1);
          e.chips += 2;
          pushPopup('enemy', 'AEGIS +1 HP', 'heal');
        } else if (e.characterId === 'vex') {
          e.uniqueSkillUsed = true;
          eFateRig = true;
          pushPopup('enemy', 'FATE RIG!', 'status');
        }
      }

      const enteringPhase2: MatchState = {
        ...match,
        phase: 'PHASE_2_DICE',
        player: p,
        enemy: e,
        selectedPlayerAction: action,
        selectedEnemyAction: aiDecision.action,
        playerSkillArmed: false,
        enemySkillArmed: false,
        stats: {
          ...match.stats,
          playerChipsSpent: match.stats.playerChipsSpent + chipsSpentByPlayer,
        },
      };

      setMatch(enteringPhase2);
      setIsRollingAnim(true);
      soundEngine.playDiceRoll();

      // Roll dice after crisp tumbling animation beat
      schedule(() => {
        const pRoll = rollRiggedDie(
          p,
          Math.random,
          pFateRig ? 'STAR' : eFateRig ? 1 : undefined
        );
        const eRoll = rollRiggedDie(
          e,
          Math.random,
          eFateRig ? 'STAR' : pFateRig ? 1 : undefined
        );

        const afterRoll: MatchState = {
          ...enteringPhase2,
          playerRoll: pRoll,
          enemyRoll: eRoll,
          pendingStarChoiceForPlayer: pRoll.starTriggered,
          rerollState: {
            loserSide: computeLoserSide(pRoll.numericValue, eRoll.numericValue),
            currentDecider: null,
            playerDecided: false,
            enemyDecided: false,
            playerRerollsThisRound: 0,
            enemyRerollsThisRound: 0,
          },
        };

        setIsRollingAnim(false);

        if (pRoll.starTriggered) {
          setMatch(afterRoll);
        } else {
          advanceRerollProtocol(afterRoll);
        }
      }, 420);
    },
    [advanceRerollProtocol, match, paused, pushPopup, schedule, showBanner]
  );

  // Vex Star Face choice handler
  const handleChooseStarEffect = useCallback(
    (choice: 'STEAL_CHIP' | 'INFLICT_EXPOSED') => {
      if (!match.playerRoll) return;
      soundEngine.playClick();
      const updated: MatchState = {
        ...match,
        pendingStarChoiceForPlayer: false,
        playerRoll: { ...match.playerRoll, starChoice: choice },
      };
      advanceRerollProtocol(updated);
    },
    [advanceRerollProtocol, match]
  );

  // PHASE 2: Player chooses Reroll (1 Chip)
  const handlePlayerReroll = useCallback(() => {
    if (match.phase !== 'PHASE_2_DICE' || isRollingAnim) return;
    if (!canReroll(match.player, match.rerollState.playerRerollsThisRound)) return;

    soundEngine.playChipSpend();
    soundEngine.playDiceRoll();
    canvasRef.current?.spawnBurst({
      xNorm: 0.28,
      yNorm: 0.6,
      color: '#B8FF00',
      count: 14,
      kind: 'chip',
    });
    pushPopup('player', 'REROLL -1◆', 'chip');
    setIsRollingAnim(true);

    schedule(() => {
      const newRoll = rollRiggedDie(match.player);
      const updated: MatchState = {
        ...match,
        player: { ...match.player, chips: match.player.chips - 1 },
        playerRoll: newRoll,
        pendingStarChoiceForPlayer: newRoll.starTriggered,
        rerollState: {
          ...match.rerollState,
          playerDecided: true,
          playerRerollsThisRound: match.rerollState.playerRerollsThisRound + 1,
          enemyDecided:
            newRoll.numericValue >= (match.enemyRoll?.numericValue ?? 0)
              ? false
              : match.rerollState.enemyDecided,
        },
        stats: {
          ...match.stats,
          playerChipsSpent: match.stats.playerChipsSpent + 1,
        },
      };
      setIsRollingAnim(false);
      if (newRoll.starTriggered) {
        setMatch(updated);
      } else {
        advanceRerollProtocol(updated);
      }
    }, 380);
  }, [advanceRerollProtocol, isRollingAnim, match, pushPopup, schedule]);

  // PHASE 2: Player passes Reroll
  const handlePlayerPassReroll = useCallback(() => {
    if (match.phase !== 'PHASE_2_DICE' || isRollingAnim) return;
    soundEngine.playClick();
    const passed: MatchState = {
      ...match,
      rerollState: {
        ...match.rerollState,
        playerDecided: true,
      },
    };
    advanceRerollProtocol(passed);
  }, [advanceRerollProtocol, isRollingAnim, match]);

  // PHASE 3: Player submits Blind Call decision
  const handleSubmitBlindCall = useCallback(
    (choice: { playerOverdrive: boolean; playerImmune: boolean }) => {
      soundEngine.playClick();
      executeResolution(match, choice);
    },
    [executeResolution, match]
  );

  // PHASE 4 -> Next Round
  const handleAdvanceNextRound = useCallback(() => {
    soundEngine.playClick();
    setMatch((prev) => advanceToNextRound(prev));
  }, []);

  // Full Pro Keyboard Shortcuts across Title & Arena Phases
  useEffect(() => {
    const triggerActionViaKey = (action: ActionType) => {
      if (isActionBannedByShattered(match.player, action)) return;
      if (canPlayActionNormally(match.player, action)) {
        setArmedOverride(null);
        handleSelectAction(action, false);
        return;
      }
      if (canHeatOverride(match.player, action)) {
        if (armedOverride === action) {
          setArmedOverride(null);
          handleSelectAction(action, true);
        } else {
          setArmedOverride(action);
          setHoveredAction(action);
          soundEngine.playClick();
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const key = e.key.toLowerCase();

      if (screen === 'title' && !showGuide && !showSettings) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setScreen('setup');
          soundEngine.playClick();
        }
        return;
      }

      if (key === 'm') {
        setSettings((s) => ({ ...s, soundEnabled: !s.soundEnabled }));
        return;
      }

      if (screen === 'arena') {
        if (e.key === 'Escape' || key === 'p') {
          if (showSettings) setShowSettings(false);
          else if (showGuide) setShowGuide(false);
          else if (showTacticalDrawer) setShowTacticalDrawer(false);
          else if (match.phase !== 'MATCH_OVER') setPaused((v) => !v);
          return;
        }

        if (paused || showGuide || showSettings || activeNarrative || isCinematicBusy) return;

        if (key === 'l' && match.phase !== 'PHASE_3_BLIND_CALL') {
          soundEngine.playClick();
          setShowTacticalDrawer((v) => !v);
          return;
        }

        if (match.phase === 'PHASE_1_SELECT') {
          if (e.key === '1') triggerActionViaKey('ATTACK');
          else if (e.key === '2') triggerActionViaKey('GUARD');
          else if (e.key === '3') triggerActionViaKey('TRICK');
          else if (key === 's') handleScanEnemy();
          else if (key === 'q') handleToggleUniqueSkill();
        } else if (match.phase === 'PHASE_2_DICE' && !isRollingAnim) {
          if (match.pendingStarChoiceForPlayer) {
            if (e.key === '1' && match.enemy.chips > 0) {
              handleChooseStarEffect('STEAL_CHIP');
            } else if (e.key === '2') {
              handleChooseStarEffect('INFLICT_EXPOSED');
            }
          } else if (match.rerollState.currentDecider === 'player') {
            if (key === 'r') {
              handlePlayerReroll();
            } else if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault();
              handlePlayerPassReroll();
            }
          }
        } else if (match.phase === 'PHASE_4_RESOLVE' && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleAdvanceNextRound();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeNarrative,
    armedOverride,
    handleAdvanceNextRound,
    handleChooseStarEffect,
    handlePlayerPassReroll,
    handlePlayerReroll,
    handleScanEnemy,
    handleSelectAction,
    handleToggleUniqueSkill,
    isCinematicBusy,
    isRollingAnim,
    match.enemy.chips,
    match.pendingStarChoiceForPlayer,
    match.phase,
    match.player,
    match.rerollState.currentDecider,
    paused,
    screen,
    showGuide,
    showSettings,
    showTacticalDrawer,
  ]);

  const enemyContSpec = CONTINGENCIES[match.enemy.contingency];

  // Compute live visual consequence previews projected onto fighters & stone arena when hovering an action!
  const inspectedAction = screen === 'arena' && match.phase === 'PHASE_1_SELECT' ? (hoveredAction ?? armedOverride) : null;
  const enemyExposedOrShattered = match.enemy.statuses.exposed || match.enemy.statuses.shattered;
  const baseAttackDmg = 2 + (enemyExposedOrShattered ? 1 : 0) + (match.overheatMatch ? 1 : 0);
  const lethalWithOd = match.player.od > 0 && (enemyExposedOrShattered || baseAttackDmg + 1 >= match.enemy.hp);
  const previewEnemyDamage =
    inspectedAction === 'ATTACK'
      ? lethalWithOd
        ? match.enemy.hp
        : Math.min(match.enemy.hp, baseAttackDmg)
      : 0;
  const previewEnemyFatal =
    inspectedAction === 'ATTACK' && (previewEnemyDamage >= match.enemy.hp || lethalWithOd);
  const previewEnemyMirrorWarn =
    inspectedAction === 'ATTACK' &&
    match.enemy.contingencyRevealed &&
    !match.enemy.contingencyUsed &&
    match.enemy.contingency === 'mirror_trap';
  const previewTrickSteal = Math.min(2, match.enemy.chips);

  return (
    <main className="relative w-screen h-dvh overflow-hidden bg-[#F4ECDC] select-none">
      {/* Lightweight CSS 3D Perspective + 2.5D Canvas Sunlit Watercolor Crystal Sanctuary */}
      <BattlefieldCanvas
        ref={canvasRef}
        overheatMatch={screen === 'arena' && match.overheatMatch}
        cameraTiltDeg={cameraTiltDeg}
        cameraZoom={cameraZoom}
        cameraPanX={cameraPan.x}
        cameraPanY={cameraPan.y}
      />

      {/* Wordless Visual Consequence Arcs & Hand-Inked Wax Trap Seals */}
      {(screen === 'arena' || screen === 'title') && (
        <ArenaWorldObjects
          hoveredAction={inspectedAction}
          overheatMatch={screen === 'arena' && match.overheatMatch}
          playerContingency={match.player.contingency}
          playerContingencyUsed={match.player.contingencyUsed}
          enemyContingency={match.enemy.contingency}
          enemyContingencyRevealed={match.enemy.contingencyRevealed}
          enemyContingencyUsed={match.enemy.contingencyUsed}
          isClashActive={
            screen === 'arena' &&
            (match.phase === 'PHASE_2_DICE' || match.phase === 'PHASE_4_RESOLVE')
          }
          showTrapTablets={screen === 'arena'}
          isTitleScreen={screen === 'title'}
          canScanEnemy={
            screen === 'arena' &&
            match.phase === 'PHASE_1_SELECT' &&
            !paused &&
            canScanContingency(match.player, match.enemy)
          }
          onScanEnemy={handleScanEnemy}
          previewDamage={previewEnemyDamage || 2}
          previewFatal={previewEnemyFatal}
        />
      )}

      {/* Critical Low-HP Last Stand Peripheral Watercolor Edge Glow */}
      {screen === 'arena' && match.player.statuses.lastStand && match.phase !== 'MATCH_OVER' && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[8] transition-opacity duration-500"
          style={{
            boxShadow: 'inset 0 0 85px rgba(212, 91, 71, 0.36)',
          }}
        />
      )}

      {/* Visceral Full-Screen Impact Hitstop Flash Frame */}
      {impactFlashColor && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-35 animate-impact-flash"
          style={{
            background: `radial-gradient(circle at 50% 48%, ${impactFlashColor} 0%, rgba(0,0,0,0) 76%)`,
          }}
        />
      )}

      {/* Dynamic Espresso-Sepia Cinema Letterbox Bars during Zoom-In -> Anime Cut-In -> Attack Lunge */}
      <AnimatePresence>
        {screen === 'arena' && isCinematicBusy && !activeNarrative && (
          <>
            <motion.div
              key="cine-top"
              aria-hidden="true"
              initial={{ y: '-100%' }}
              animate={{ y: 0 }}
              exit={{ y: '-100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none fixed inset-x-0 top-0 h-8 sm:h-10 bg-[#231A15] border-b border-[#C9902E]/40 z-30"
            />
            <motion.div
              key="cine-bot"
              aria-hidden="true"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none fixed inset-x-0 bottom-0 h-8 sm:h-10 bg-[#231A15] border-t border-[#C9902E]/40 z-30"
            />
          </>
        )}
      </AnimatePresence>

      {/* SCREEN 1: TITLE SCREEN */}
      {screen === 'title' && (
        <TitleScreen
          record={record}
          onPlay={() => {
            soundEngine.playClick();
            setScreen('setup');
          }}
          onQuickPlay={() => startNewDuel()}
          onOpenGuide={() => {
            soundEngine.playClick();
            setShowGuide(true);
          }}
          onOpenSettings={() => {
            soundEngine.playClick();
            setShowSettings(true);
          }}
        />
      )}

      {/* SCREEN 2: PHASE 0 CHARACTER & CONTINGENCY SETUP */}
      {screen === 'setup' && (
        <SetupScreen
          playerChar={playerChar}
          enemyChar={enemyChar}
          playerContingency={playerContingency}
          difficulty={settings.difficulty}
          onChangePlayerChar={(id) => {
            soundEngine.playClick();
            setPlayerChar(id);
          }}
          onChangeEnemyChar={(id) => {
            soundEngine.playClick();
            setEnemyChar(id);
          }}
          onChangeContingency={(id) => {
            soundEngine.playClick();
            setPlayerContingency(id);
          }}
          onChangeDifficulty={(d) => {
            soundEngine.playClick();
            setSettings((s) => ({ ...s, difficulty: d }));
          }}
          onBack={() => {
            soundEngine.playClick();
            setScreen('title');
          }}
          onStartDuel={() => startNewDuel(playerChar, enemyChar, playerContingency)}
        />
      )}

      {/* SCREEN 3: ACTIVE SUNLIT WATERCOLOR STORYBOOK ARENA */}
      {screen === 'arena' && (
        <div className="relative z-10 flex flex-col justify-between h-full w-full pointer-events-none">
          {/* BAND 1: LIGHT PARCHMENT & FLOATING PASTEL CRYSTAL TOP BAR */}
          <div
            className={`flex items-start justify-between gap-2 px-3 pt-2.5 pb-1 sm:px-5 sm:pt-3 pointer-events-none transition-opacity duration-300 ${
              isCinematicBusy || activeNarrative ? 'opacity-0' : 'opacity-100'
            }`}
          >
            {/* Top-Left: Round, Enemy Die & Contingency Seal */}
            <div className="pointer-events-auto flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 parchment-card-soft rounded-2xl px-3 py-1.5 sm:px-3.5 min-w-0 flex-1 max-w-[244px] sm:max-w-none sm:flex-initial">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-display font-extrabold text-xs sm:text-sm text-[#2C211B] tracking-[0.04em] whitespace-nowrap">
                  Ronde {match.round}
                </span>
                {match.overheatMatch && (
                  <>
                    <span className="text-[#4A3A31]/30">·</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#B53D2E] whitespace-nowrap">
                      🔥 Overheat +1
                    </span>
                  </>
                )}
              </div>

              <span className="hidden sm:inline text-[#4A3A31]/25">|</span>

              <div className="flex items-center gap-2 flex-wrap">
                <RiggedDieStrip
                  characterId={match.enemy.characterId}
                  activeFace={match.enemyRoll?.chosenFace ?? null}
                  label={CHARACTERS[match.enemy.characterId].name.toUpperCase()}
                  compact
                />
                <span className="text-[10px] sm:text-[11px] font-medium text-[#5A463B] whitespace-nowrap">
                  Segel:{' '}
                  {match.enemy.contingencyUsed ? (
                    <span className="line-through text-[#9A8B7E]">Hangus</span>
                  ) : match.enemy.contingencyRevealed ? (
                    <span className="text-[#B53D2E] font-bold">{enemyContSpec.name}</span>
                  ) : (
                    <span className="text-[#663596] font-bold">Tertutup</span>
                  )}
                </span>
              </div>
            </div>

            {/* Top-Center: Floating Pastel Crystal Progress Cluster (Homage to Reference Video!) */}
            <div
              className="hidden lg:flex items-center gap-2.5 px-4 py-1.5 parchment-card-soft rounded-full"
              aria-label="Alur Fase Ronde & Kristal"
            >
              {/* 4 pastel faceted phase crystals */}
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: 'PHASE_1_SELECT', label: 'PILIH', color: '#E88A78' },
                    { id: 'PHASE_2_DICE', label: 'DADU', color: '#E5B24C' },
                    { id: 'PHASE_3_BLIND_CALL', label: 'BLIND', color: '#78B6DB' },
                    { id: 'PHASE_4_RESOLVE', label: 'HASIL', color: '#B484DE' },
                  ] as const
                ).map((step, idx) => {
                  const isActive = match.phase === step.id;
                  return (
                    <div key={step.id} className="flex items-center gap-1.5">
                      {idx > 0 && <span className="text-[#4A3A31]/25 text-xs">·</span>}
                      <span
                        className={`inline-flex items-center gap-1 font-display text-[10px] tracking-[0.1em] whitespace-nowrap transition-all ${
                          isActive ? 'text-[#2C211B] font-extrabold scale-105' : 'text-[#856F60] font-semibold'
                        }`}
                      >
                        <svg width="11" height="14" viewBox="0 0 16 20" aria-hidden="true">
                          <polygon
                            points="8,1 14.5,6.5 12.2,17 8,19 3.8,17 1.5,6.5"
                            fill={isActive ? step.color : '#E8DBC2'}
                            stroke="#3B2D26"
                            strokeWidth="1.5"
                          />
                        </svg>
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Top-Right Compact Hand-Inked Parchment Utility Controls */}
            <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  soundEngine.playClick();
                  setShowTacticalDrawer((v) => !v);
                }}
                aria-label="Log Pertarungan dan Referensi RPS"
                title="Log & Referensi [L]"
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border-[1.5px] flex items-center justify-center cursor-pointer transition-colors seal-shadow ${
                  showTacticalDrawer
                    ? 'bg-[#D45B47] border-[#2C211B] text-[#FAF5E9]'
                    : 'bg-[#FAF5E9]/92 border-[#3B2D26]/65 text-[#2C211B] hover:bg-[#EFE3CC]'
                }`}
              >
                <ScrollText className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  soundEngine.playClick();
                  setShowGuide(true);
                }}
                aria-label="Panduan Cepat"
                title="Panduan"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border-[1.5px] border-[#3B2D26]/65 bg-[#FAF5E9]/92 hover:bg-[#EFE3CC] text-[#2C211B] flex items-center justify-center cursor-pointer seal-shadow"
              >
                <HelpCircle className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setSettings((s) => ({ ...s, soundEnabled: !s.soundEnabled }));
                }}
                aria-label={settings.soundEnabled ? 'Matikan Suara' : 'Aktifkan Suara'}
                title="Suara [M]"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border-[1.5px] border-[#3B2D26]/65 bg-[#FAF5E9]/92 hover:bg-[#EFE3CC] text-[#2C211B] flex items-center justify-center cursor-pointer seal-shadow"
              >
                {settings.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-[#226B4A]" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-4 h-4 text-[#856F60]" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  soundEngine.playClick();
                  setPaused(true);
                }}
                aria-label="Jeda Game"
                title="Jeda [P]"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border-[1.5px] border-[#3B2D26]/65 bg-[#FAF5E9]/92 hover:bg-[#EFE3CC] text-[#2C211B] flex items-center justify-center cursor-pointer seal-shadow"
              >
                <Pause className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* BAND 2: OPEN SUNLIT CRYSTAL CAVERN STAGE WITH FULL-BODY CUTOUT HEROES */}
          <div
            className="relative flex-1 w-full max-w-5xl mx-auto pointer-events-none transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
            style={{
              transform: `scale(${cameraZoom}) translate3d(${cameraPan.x}%, ${cameraPan.y}%, 0)`,
            }}
          >
            {/* Enemy AI Full-Body Watercolor Fighter positioned upper-right on the cavern stone */}
            <div className="absolute right-[2%] sm:right-[11%] md:right-[14%] top-[1%] sm:top-[6%] md:top-[8%] scale-[0.8] sm:scale-100 origin-top-right">
              <FighterInWorldUnit
                fighter={match.enemy}
                side="enemy"
                pose={enemyPose}
                hitFlash={enemyHitFlash}
                popups={enemyPopups}
                size={182}
                previewDamage={previewEnemyDamage}
                previewFatal={previewEnemyFatal}
                previewShatter={inspectedAction === 'TRICK'}
                previewChipDelta={inspectedAction === 'TRICK' && previewTrickSteal > 0 ? -previewTrickSteal : 0}
                previewMirrorWarn={previewEnemyMirrorWarn}
                hasHiddenTrap={!match.enemy.contingencyUsed && !match.enemy.contingencyRevealed}
              />
            </div>

            {/* Player Full-Body Watercolor Fighter positioned lower-left foreground on the cavern stone */}
            <div className="absolute left-[2%] sm:left-[11%] md:left-[14%] bottom-[2%] sm:bottom-[4%] scale-[0.82] sm:scale-100 origin-bottom-left">
              <FighterInWorldUnit
                fighter={match.player}
                side="player"
                pose={playerPose}
                hitFlash={playerHitFlash}
                popups={playerPopups}
                size={194}
                previewShield={inspectedAction === 'GUARD'}
                previewChipDelta={
                  inspectedAction === 'GUARD'
                    ? 2
                    : inspectedAction === 'TRICK' && previewTrickSteal > 0
                    ? previewTrickSteal
                    : 0
                }
                previewDieBonus={inspectedAction === 'GUARD'}
                previewOdCharge={inspectedAction === 'ATTACK' && match.player.od < match.player.maxOd}
              />
            </div>

            {/* Storybook Hand-Lettered Combat Callout Ribbon */}
            <AnimatePresence>
              {banner && (
                <motion.div
                  key={banner.id}
                  initial={{ opacity: 0, scale: 0.84, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 1.06, y: -14 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                  className="pointer-events-none absolute top-[5%] left-1/2 -translate-x-1/2 z-40"
                >
                  <div
                    className={`px-6 py-1.5 rounded-full border-[2px] border-[#2C211B] seal-shadow font-display font-extrabold text-base sm:text-xl tracking-[0.06em] whitespace-nowrap ${
                      banner.tone === 'overdrive'
                        ? 'bg-[#D45B47] text-[#FAF5E9]'
                        : banner.tone === 'guard'
                        ? 'bg-[#4A89B8] text-[#FAF5E9]'
                        : banner.tone === 'trick'
                        ? 'bg-[#8352B2] text-[#FAF5E9]'
                        : banner.tone === 'warning'
                        ? 'bg-[#E5B24C] text-[#2C211B]'
                        : 'bg-[#FAF5E9] text-[#2C211B]'
                    }`}
                  >
                    {banner.text}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Watercolor Ink Splash & Calligraphic Combat VFX Overlay */}
            <ClashVfxLayer vfx={clashVfx} />

            {/* Diegetic On-Ground Carved Ivory & Sepia 3D Dice Pit */}
            <div
              className={`absolute inset-0 flex items-center justify-center z-30 pointer-events-none px-3 transition-opacity duration-200 ${
                isCinematicBusy || activeNarrative ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <DiceClashStage match={match} isRollingAnim={isRollingAnim} />
            </div>
          </div>

          {/* BAND 3: CURVED HAND-CRAFTED PARCHMENT COMMAND DECK */}
          <div
            className={`transition-opacity duration-300 ${
              isCinematicBusy || activeNarrative
                ? 'opacity-0 pointer-events-none'
                : 'opacity-100'
            }`}
          >
            <ActionDeck
              match={match}
              disabled={
                match.phase !== 'PHASE_1_SELECT' ||
                paused ||
                isCinematicBusy ||
                Boolean(activeNarrative)
              }
              isRollingAnim={isRollingAnim}
              isCinematicBusy={isCinematicBusy || Boolean(activeNarrative)}
              hoveredAction={hoveredAction}
              armedOverride={armedOverride}
              onHoverAction={setHoveredAction}
              onArmOverride={setArmedOverride}
              onSelectAction={handleSelectAction}
              onScanEnemy={handleScanEnemy}
              onToggleUniqueSkill={handleToggleUniqueSkill}
              onPlayerReroll={handlePlayerReroll}
              onPlayerPassReroll={handlePlayerPassReroll}
              onChooseStarEffect={handleChooseStarEffect}
              onAdvanceAfterResolve={handleAdvanceNextRound}
            />
          </div>
        </div>
      )}

      {/* COLLAPSIBLE ON-DEMAND STORYBOOK TACTICAL LOG & RPS DRAWER */}
      <AnimatePresence>
        {screen === 'arena' && showTacticalDrawer && (
          <motion.aside
            initial={{ x: 320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 320, opacity: 0 }}
            transition={{ duration: 0.18 }}
            aria-label="Log Pertarungan dan Panduan RPS"
            className="fixed top-15 right-3 bottom-44 z-40 w-[min(90vw,310px)] parchment-card rounded-2xl p-4 text-[#2C211B] flex flex-col gap-3 pointer-events-auto"
          >
            <div className="flex items-center justify-between border-b border-[#4A3A31]/22 pb-2.5">
              <div className="flex items-center gap-2 font-display font-extrabold text-xs tracking-[0.08em] text-[#2C211B]">
                <BookOpen className="w-4 h-4 text-[#8A560F]" aria-hidden="true" />
                REFERENSI & LOG
              </div>
              <button
                type="button"
                onClick={() => setShowTacticalDrawer(false)}
                aria-label="Tutup Panel Referensi"
                className="p-1 rounded-full border border-[#4A3A31]/35 hover:bg-[#EFE3CC] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="text-[11px] bg-[#EFE3CC] border border-[#4A3A31]/25 rounded-xl p-2.5">
              <div className="font-display font-bold text-[#8A560F]">
                {CHARACTER_STAKES[match.player.characterId].stakeTitle}
              </div>
              <p className="text-[#3B2D26] mt-0.5 leading-snug">
                {CHARACTER_STAKES[match.player.characterId].stakeDescription}
              </p>
            </div>

            <div className="text-[11px] space-y-1 bg-[#FAF5E9] border border-[#4A3A31]/22 rounded-xl p-2.5">
              <div className="font-bold text-[#2C211B] mb-1">Segitiga Aksi</div>
              <div>
                <strong className="text-[#B53D2E]">[1] Attack &gt; Trick:</strong> -2 ♥ (Seri -1 ♥)
              </div>
              <div>
                <strong className="text-[#235D87]">[2] Guard &gt; Attack:</strong> 0 ♥ · +2◆ & +1 Dadu
              </div>
              <div>
                <strong className="text-[#663596]">[3] Trick &gt; Guard:</strong> Shattered & Curi 2◆
              </div>
              <div className="text-[#6E5B4E] pt-1 border-t border-[#4A3A31]/15">
                Pintasan: S Scan · Q Skill · R Reroll · O/I Blind Call
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {match.logs.length === 0 ? (
                <div className="text-xs text-[#6E5B4E] text-center py-6">
                  Belum ada catatan ronde.
                </div>
              ) : (
                match.logs.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-2.5 rounded-xl bg-[#FAF5E9] border border-[#4A3A31]/20 text-[11px]"
                  >
                    <div className="font-bold text-[#8A560F] leading-snug">
                      {entry.title}
                    </div>
                    <div className="text-[#3B2D26] mt-0.5 leading-snug">{entry.detail}</div>
                  </div>
                ))
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* DIAGONAL ANIME CHARACTER CUT-IN BANNER (Beat 2 right before Attack Lunge) */}
      {screen === 'arena' && <AnimeCutInBanner cutIn={activeCutIn} />}

      {/* PLAYER-PACED DRAMATIC ROLEPLAY NARRATIVE BEAT OVERLAY */}
      {screen === 'arena' && activeNarrative && !paused && (
        <NarrativeBeatOverlay
          beat={activeNarrative}
          onComplete={() => {
            const wasClimax = activeNarrative.kind === 'match_climax';
            setActiveNarrative(null);
            if (wasClimax && match.phase === 'MATCH_OVER') {
              setShowMatchEndModal(true);
            }
          }}
        />
      )}

      {/* PHASE 3 BLIND CALL DRAMA FOCUS OVERLAY */}
      {screen === 'arena' &&
        match.phase === 'PHASE_3_BLIND_CALL' &&
        !paused &&
        !isCinematicBusy &&
        !activeNarrative && (
          <BlindCallOverlay
            match={match}
            timerEnabled={settings.blindCallTimerEnabled}
            onSubmitBlindCall={handleSubmitBlindCall}
          />
        )}

      {/* VICTORY / DEFEAT MODAL (Reveals after emotional Match Climax epilogue is read) */}
      {screen === 'arena' &&
        match.phase === 'MATCH_OVER' &&
        showMatchEndModal &&
        !activeNarrative && (
          <MatchEndModal
            match={match}
            onRematch={() => startNewDuel()}
            onChangeOpponent={() => {
              soundEngine.playClick();
              setScreen('setup');
            }}
          />
        )}

      {/* PAUSE MODAL */}
      {screen === 'arena' && paused && match.phase !== 'MATCH_OVER' && (
        <PauseModal
          onResume={() => {
            soundEngine.playClick();
            setPaused(false);
          }}
          onRestart={() => startNewDuel()}
          onOpenSettings={() => {
            soundEngine.playClick();
            setShowSettings(true);
          }}
          onGoTitle={() => {
            soundEngine.playClick();
            setPaused(false);
            setScreen('title');
          }}
        />
      )}

      {/* 60S QUICK GUIDE MODAL */}
      {showGuide && (
        <QuickGuideModal
          onClose={() => {
            soundEngine.playClick();
            setShowGuide(false);
          }}
          onStartDuel={() => {
            setShowGuide(false);
            if (screen === 'title') setScreen('setup');
          }}
        />
      )}

      {/* SETTINGS MODAL */}
      {showSettings && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={(patch) => setSettings((s) => ({ ...s, ...patch }))}
          onClose={() => {
            soundEngine.playClick();
            setShowSettings(false);
          }}
        />
      )}
    </main>
  );
}
