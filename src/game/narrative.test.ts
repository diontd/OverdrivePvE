import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialMatchState, resolveFullRound } from './engine';
import {
  buildAnimeCutInPayload,
  buildOpeningPrologue,
  CHARACTER_STAKES,
  createInitialSeenNarrativeFlags,
  evaluatePostClashNarrativeBeat,
  getCameraFocusForSide,
} from './narrative';

test('every playable character has complete stake profile, cut-in image, and battle cries', () => {
  for (const id of ['kael', 'mira', 'vex'] as const) {
    const profile = CHARACTER_STAKES[id];
    assert.ok(profile.cutInImage.startsWith('/src/assets/images/anime_cutin_'));
    assert.ok(profile.stakeTitle.length > 3);
    assert.ok(profile.lastStandVow.length > 10);
    assert.ok(profile.actionCries.ATTACK.length > 3);
    assert.ok(profile.actionCries.OVERDRIVE.length > 3);
  }
});

test('buildOpeningPrologue crafts matchup-specific stakes and 2 dialogue beats', () => {
  const prologue = buildOpeningPrologue('kael', 'mira', 'double_down');
  assert.equal(prologue.kind, 'prologue');
  assert.equal(prologue.lines.length, 2);
  assert.ok(prologue.stakeReminder.includes('Sumpah Lembah Abu'));
  assert.ok(prologue.lines[0].narration.includes('Double Down'));
  assert.ok(prologue.lines[1].dialogue?.includes('Lembah Abu'));
});

test('buildAnimeCutInPayload spotlights Overdrive actor with overdrive tone and cry', () => {
  const state = createInitialMatchState({
    playerChar: 'kael',
    enemyChar: 'mira',
    playerContingency: 'double_down',
    enemyContingency: 'false_flag',
    difficulty: 'standard',
  });

  state.selectedPlayerAction = 'ATTACK';
  state.selectedEnemyAction = 'TRICK';
  state.playerRoll = { faces: [6], chosenFace: 6, numericValue: 6, starTriggered: false };
  state.enemyRoll = { faces: [3], chosenFace: 3, numericValue: 3, starTriggered: false };

  const blindCall = {
    playerOverdrive: true,
    playerImmune: false,
    enemyOverdrive: false,
    enemyImmune: false,
  };
  const { summary } = resolveFullRound({ state, blindCall });
  const cutIn = buildAnimeCutInPayload(state, summary, blindCall);

  assert.equal(cutIn.side, 'player');
  assert.equal(cutIn.characterId, 'kael');
  assert.equal(cutIn.tone, 'overdrive');
  assert.equal(cutIn.cryText, CHARACTER_STAKES.kael.actionCries.OVERDRIVE);
});

test('evaluatePostClashNarrativeBeat triggers Last Stand vow when player drops to <= 2 HP', () => {
  const prev = createInitialMatchState({
    playerChar: 'kael',
    enemyChar: 'mira',
    playerContingency: 'double_down',
    enemyContingency: 'false_flag',
    difficulty: 'standard',
  });
  prev.player.hp = 3;
  prev.selectedPlayerAction = 'TRICK';
  prev.selectedEnemyAction = 'ATTACK';
  prev.playerRoll = { faces: [1], chosenFace: 1, numericValue: 1, starTriggered: false };
  prev.enemyRoll = { faces: [5], chosenFace: 5, numericValue: 5, starTriggered: false };

  const { nextState, summary } = resolveFullRound({
    state: prev,
    blindCall: {
      playerOverdrive: false,
      playerImmune: false,
      enemyOverdrive: false,
      enemyImmune: false,
    },
  });

  assert.equal(nextState.player.statuses.lastStand, true);
  const { beat, nextFlags } = evaluatePostClashNarrativeBeat(
    prev,
    nextState,
    summary,
    createInitialSeenNarrativeFlags()
  );

  assert.ok(beat !== null);
  assert.equal(beat?.kind, 'last_stand');
  assert.equal(beat?.focusSide, 'player');
  assert.equal(nextFlags.playerLastStandAnnounced, true);
});

test('evaluatePostClashNarrativeBeat triggers Match Climax epilogue on KO', () => {
  const prev = createInitialMatchState({
    playerChar: 'kael',
    enemyChar: 'vex',
    playerContingency: 'double_down',
    enemyContingency: 'false_flag',
    difficulty: 'standard',
  });
  prev.enemy.hp = 2;
  prev.selectedPlayerAction = 'ATTACK';
  prev.selectedEnemyAction = 'TRICK';
  prev.playerRoll = { faces: [6], chosenFace: 6, numericValue: 6, starTriggered: false };
  prev.enemyRoll = { faces: [2], chosenFace: 2, numericValue: 2, starTriggered: false };

  const { nextState, summary } = resolveFullRound({
    state: prev,
    blindCall: {
      playerOverdrive: false,
      playerImmune: false,
      enemyOverdrive: false,
      enemyImmune: false,
    },
  });

  assert.equal(nextState.winner, 'player');
  const { beat } = evaluatePostClashNarrativeBeat(
    prev,
    nextState,
    summary,
    createInitialSeenNarrativeFlags()
  );
  assert.equal(beat?.kind, 'match_climax');
  assert.ok(beat?.title.includes('Sumpah Lembah Abu'));
});

test('getCameraFocusForSide returns mirrored zoom framing for player and enemy', () => {
  const pFocus = getCameraFocusForSide('player');
  const eFocus = getCameraFocusForSide('enemy');
  assert.ok(pFocus.zoom > 1.15);
  assert.equal(pFocus.panX, -eFocus.panX);
  assert.equal(pFocus.tiltDeg, -eFocus.tiltDeg);
});
