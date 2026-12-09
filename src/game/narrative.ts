import { CHARACTERS, CONTINGENCIES } from './data';
import {
  ActionType,
  BlindCallDecision,
  CharacterId,
  ContingencyId,
  MatchState,
  RoundResolutionSummary,
} from './types';

export interface CharacterStakeProfile {
  characterId: CharacterId;
  cutInImage: string;
  stakeTitle: string;
  stakeShort: string;
  stakeDescription: string;
  empathyQuote: string;
  victoryEpilogue: string;
  defeatEpilogue: string;
  lastStandVow: string;
  actionCries: {
    ATTACK: string;
    GUARD: string;
    TRICK: string;
    OVERDRIVE: string;
    SHATTER: string;
    TRAP: string;
    UNIQUE: string;
  };
}

export const CHARACTER_STAKES: Record<CharacterId, CharacterStakeProfile> = {
  kael: {
    characterId: 'kael',
    cutInImage: '/src/assets/images/anime_cutin_kael_1796836933154.jpg',
    stakeTitle: 'Sumpah Lembah Abu',
    stakeShort: 'Penawar hidup bagi desa yang terbakar',
    stakeDescription:
      'Kael bertarung menebus pengasingannya: hanya pemenang Pengadilan Dadu yang berhak membawa pulang penawar wabah abu untuk adik dan klannya.',
    empathyQuote:
      '"Pedang ini sudah retak berkali-kali... tapi aku tidak boleh tumbang sebelum membawa pulang obat itu."',
    victoryEpilogue:
      'Dengan nafas tersengal, Kael mengangkat segel kemenangan ke langit. Jalan pulang menuju Lembah Abu akhirnya terbuka—adiknya selamat.',
    defeatEpilogue:
      'Pedang Kael terlepas dan menancap dingin di tanah lembah. Asap dari Lembah Abu kembali terbayang di matanya yang meredup—janji itu kandas.',
    lastStandVow:
      '"Belum! Lututku gemetar, darah mengaburkan pandanganku... tapi jika aku jatuh sekarang, Lembah Abu ikut mati bersamaku! BANGKIT!"',
    actionCries: {
      ATTACK: 'TEBASAN BARA — TAK ADA JALAN MUNDUR!',
      GUARD: 'BAJA SERIGALA — TAHAN SEGALANYA!',
      TRICK: 'TIPUAN TARING — BACA CELAHMU!',
      OVERDRIVE: 'OVERDRIVE: AMUKAN LEMBAH ABU!',
      SHATTER: 'HANCURKAN PERISAIMU SEKARANG!',
      TRAP: 'KAU MASUK KE PERANGKAPKU!',
      UNIQUE: 'NALURI DARAH — MEMBARA!',
    },
  },
  mira: {
    characterId: 'mira',
    cutInImage: '/src/assets/images/anime_cutin_mira_1796836934851.jpg',
    stakeTitle: 'Segel Benteng Utara',
    stakeShort: 'Perlindungan ratusan pengungsi lembah',
    stakeDescription:
      'Mira memikul perisai terakhir Benteng Utara. Jika ia kalah di sini, segel pelindung runtuh dan para pengungsi di balik tebing tak lagi punya rumah.',
    empathyQuote:
      '"Selama perisai ini masih di tanganku, tidak satu pun warga di balik tebing itu akan menangis malam ini."',
    victoryEpilogue:
      'Cahaya biru Aegis merambat ke batu-batu kuno, mengukuhkan kembali Segel Benteng Utara. Mira menunduk pelan—janji kepada pasukannya tertunaikan.',
    defeatEpilogue:
      'Retakan menjalar di inti kristal perisainya. Mira berlutut menahan beban tanggung jawab yang runtuh—gerbang utara kini terbuka tanpa penjaga.',
    lastStandVow:
      '"Perisaiku boleh retak, tulangku boleh remuk... tapi aku berjanji pada mereka yang menunggu di utara! AKU TIDAK AKAN MUNDUR SELHAHKAH PUN!"',
    actionCries: {
      ATTACK: 'HANTAMAN BASTION — RUNTUHLAH!',
      GUARD: 'AEGIS BESI — KAU TAKKAN MENEMBUSKU!',
      TRICK: 'CAHAYA ASTROLAB — BONGKAR SIASATMU!',
      OVERDRIVE: 'OVERDRIVE: SUMPAH PENJAGA UTARA!',
      SHATTER: 'RETAKKAN PERTAHANANMU!',
      TRAP: 'SEGEL KUNO TELAH MENUNGGUMU!',
      UNIQUE: 'AEGIS SURGE — BENTENG TAK TERGOYAHKAN!',
    },
  },
  vex: {
    characterId: 'vex',
    cutInImage: '/src/assets/images/anime_cutin_vex_1796836934055.jpg',
    stakeTitle: 'Kontrak Darah Sindikat',
    stakeShort: 'Kebebasan keluarganya dari rantai utang',
    stakeDescription:
      'Di balik senyum liciknya, Vex mempertaruhkan kebebasan terakhir keluarganya. Kalah berarti jiwanya disegel selamanya sebagai pion meja judi Sindikat.',
    empathyQuote:
      '"Semua orang mengira ini cuma permainan bagiku... padahal satu lemparan salah, dan aku takkan pernah melihat fajar lagi."',
    victoryEpilogue:
      'Dadu bintang [★] berputar pelan di ujung jari Vex sementara kontrak darah di tangannya terbakar menjadi abu ungu. Untuk pertama kalinya, ia benar-benar bebas.',
    defeatEpilogue:
      'Dadu bintangnya jatuh membisu di tanah berdebu. Senyum tipis Vex sirna—rantai Sindikat kembali mengikat pergelangannya dalam bayangan.',
    lastStandVow:
      '"Heh... tinggal dua napas lagi? Justru di ujung jurang inilah kartu terbaikku keluar. Aku takkan biarkan Sindikat mengambil apa pun dariku!"',
    actionCries: {
      ATTACK: 'TUSUKAN BAYANGAN — CEPAT DAN MATI!',
      GUARD: 'ELAKAN BELUDRU — KAU MENEBAS ANGIN!',
      TRICK: 'KARTU MATI — TAKDIRKU YANG BERBICARA!',
      OVERDRIVE: 'OVERDRIVE: TARUHAN NYAWA TERAKHIR!',
      SHATTER: 'PERISAIMU CUMA KACA TIPIS!',
      TRAP: 'KEJUTAN MANIS DARI SANG RUBAH!',
      UNIQUE: 'FATE RIG [★] — TAKDIR KUPUTAR BALIK!',
    },
  },
};

export interface AnimeCutInPayload {
  id: string;
  side: 'player' | 'enemy';
  characterId: CharacterId;
  characterName: string;
  actionTag: string;
  cryText: string;
  stakeLine: string;
  imageUrl: string;
  accentColor: string;
  secondaryColor: string;
  tone: 'attack' | 'guard' | 'trick' | 'overdrive' | 'trap';
}

export interface NarrativeLine {
  speakerName: string;
  characterId?: CharacterId;
  side?: 'player' | 'enemy' | 'narrator';
  narration: string;
  dialogue?: string;
}

export type NarrativeBeatKind =
  | 'prologue'
  | 'first_blood'
  | 'heavy_strike'
  | 'trap_twist'
  | 'shattered'
  | 'last_stand'
  | 'overheat'
  | 'match_climax';

export interface NarrativeBeat {
  id: string;
  kind: NarrativeBeatKind;
  chapterTag: string;
  title: string;
  stakeReminder: string;
  focusSide: 'player' | 'enemy' | 'both';
  accentColor: string;
  lines: NarrativeLine[];
}

export interface SeenNarrativeFlags {
  firstBlood: boolean;
  overheatAnnounced: boolean;
  playerLastStandAnnounced: boolean;
  enemyLastStandAnnounced: boolean;
  heavyStrikesShown: number;
}

export function createInitialSeenNarrativeFlags(): SeenNarrativeFlags {
  return {
    firstBlood: false,
    overheatAnnounced: false,
    playerLastStandAnnounced: false,
    enemyLastStandAnnounced: false,
    heavyStrikesShown: 0,
  };
}

/**
 * Tailored dramatic confrontation opening when a duel starts.
 * Establishes emotional empathy & high personal stakes immediately.
 */
export function buildOpeningPrologue(
  playerChar: CharacterId,
  enemyChar: CharacterId,
  playerContingency: ContingencyId
): NarrativeBeat {
  const pSpec = CHARACTERS[playerChar];
  const eSpec = CHARACTERS[enemyChar];
  const pStake = CHARACTER_STAKES[playerChar];
  const eStake = CHARACTER_STAKES[enemyChar];
  const cont = CONTINGENCIES[playerContingency];

  let rivalLine = eStake.empathyQuote;
  if (playerChar === 'kael' && enemyChar === 'mira') {
    rivalLine =
      '"Aku turut berduka atas Lembah Abu, Kael. Tapi jika segel ini kuserahkan, rakyatku yang akan binasa. Maafkan aku."';
  } else if (playerChar === 'kael' && enemyChar === 'vex') {
    rivalLine =
      '"Serigala malang dengan pedang retak... kalau kau ingin penawar itu, rebut dari ujung belatiku dulu!"';
  } else if (playerChar === 'mira' && enemyChar === 'kael') {
    rivalLine =
      '"Jangan halangi aku, Mira! Aku tahu kau melindungi mereka, tapi adikku tidak bisa menunggu sampai besok!"';
  } else if (playerChar === 'mira' && enemyChar === 'vex') {
    rivalLine =
      '"Paladin mulia dengan perisai berkilau... sayang sekali, di meja takdir ini kebaikan hati tak pernah cukup."';
  } else if (playerChar === 'vex' && enemyChar === 'mira') {
    rivalLine =
      '"Aku takkan membiarkan utang Sindikatmu meruntuhkan Benteng Utara, Vex. Taruh belatimu, atau hadapi perisaiku."';
  } else if (playerChar === 'vex' && enemyChar === 'kael') {
    rivalLine =
      '"Simpan senyum licikmu, Rubah. Nyawa klanku bukan taruhan untuk permainan dadumu!"';
  } else if (playerChar === enemyChar) {
    rivalLine =
      '"Bayangan dari dirimu sendiri berdiri di seberang lingkaran... hanya tekad yang lebih keras yang akan pulang hidup-hidup."';
  }

  return {
    id: `prologue-${playerChar}-${enemyChar}-${Date.now()}`,
    kind: 'prologue',
    chapterTag: 'PROLOG PERTARUHAN',
    title: `${pSpec.name} vs ${eSpec.name} · Lingkaran Pengadilan`,
    stakeReminder: `Pertaruhanmu: ${pStake.stakeTitle} — ${pStake.stakeShort}`,
    focusSide: 'both',
    accentColor: pSpec.accentColor,
    lines: [
      {
        speakerName: pSpec.name,
        characterId: playerChar,
        side: 'player',
        narration: `Angin lembah berhembus dingin saat ${pSpec.name} melangkah ke lingkaran batu, menyelipkan kartu segel ${cont.name} secara diam-diam. ${pStake.stakeDescription}`,
        dialogue: pStake.empathyQuote,
      },
      {
        speakerName: eSpec.name,
        characterId: enemyChar,
        side: 'enemy',
        narration: `Di seberang arena, ${eSpec.name} mengangkat senjatanya dengan tatapan tak tergoyahkan. Ia pun memikul beban ${eStake.stakeTitle} yang tak mungkin ia lepaskan.`,
        dialogue: rivalLine,
      },
    ],
  };
}

/**
 * Selects the dominant dramatic actor & anime cut-in banner content for a resolving clash.
 */
export function buildAnimeCutInPayload(
  stateBefore: MatchState,
  summary: RoundResolutionSummary,
  blindCall: BlindCallDecision
): AnimeCutInPayload {
  let side: 'player' | 'enemy' = 'player';
  let actionTag = summary.playerAction as string;
  let tone: AnimeCutInPayload['tone'] =
    summary.playerAction === 'ATTACK'
      ? 'attack'
      : summary.playerAction === 'GUARD'
      ? 'guard'
      : 'trick';

  // Priority 1: Overdrive Ignition
  if (blindCall.playerOverdrive) {
    side = 'player';
    actionTag = 'OVERDRIVE IGNITION';
    tone = 'overdrive';
  } else if (blindCall.enemyOverdrive) {
    side = 'enemy';
    actionTag = 'OVERDRIVE IGNITION';
    tone = 'overdrive';
  } else if (summary.mirrorTrapTriggeredBy) {
    // Priority 2: Contingency Trap Twist
    side = summary.mirrorTrapTriggeredBy;
    actionTag = 'MIRROR TRAP!';
    tone = 'trap';
  } else if (summary.falseFlagTriggeredBy) {
    side = summary.falseFlagTriggeredBy;
    actionTag = 'FALSE FLAG!';
    tone = 'trap';
  } else if (summary.enemyDamageTaken > summary.playerDamageTaken) {
    // Priority 3: Player lands decisive damage
    side = 'player';
    actionTag = summary.enemyDamageTier >= 3 ? 'CRITICAL STRIKE' : summary.playerAction;
    tone = summary.enemyDamageTier >= 3 ? 'overdrive' : 'attack';
  } else if (summary.playerDamageTaken > summary.enemyDamageTaken) {
    // Priority 4: Enemy lands decisive damage
    side = 'enemy';
    actionTag = summary.playerDamageTier >= 3 ? 'CRITICAL STRIKE' : summary.enemyAction;
    tone = summary.playerDamageTier >= 3 ? 'overdrive' : 'attack';
  } else if (summary.playerAction === 'TRICK' && summary.enemyAction === 'GUARD') {
    side = 'player';
    actionTag = 'GUARD SHATTER';
    tone = 'trick';
  } else if (summary.enemyAction === 'TRICK' && summary.playerAction === 'GUARD') {
    side = 'enemy';
    actionTag = 'GUARD SHATTER';
    tone = 'trick';
  } else if (summary.playerAction === 'GUARD' && summary.enemyAction === 'ATTACK') {
    side = 'player';
    actionTag = 'AEGIS COUNTER';
    tone = 'guard';
  } else if (summary.enemyAction === 'GUARD' && summary.playerAction === 'ATTACK') {
    side = 'enemy';
    actionTag = 'AEGIS COUNTER';
    tone = 'guard';
  } else {
    side = 'player';
    actionTag = summary.playerAction;
  }

  const charId =
    side === 'player' ? stateBefore.player.characterId : stateBefore.enemy.characterId;
  const spec = CHARACTERS[charId];
  const stake = CHARACTER_STAKES[charId];
  const act: ActionType = side === 'player' ? summary.playerAction : summary.enemyAction;

  let cryText = stake.actionCries[act];
  if (tone === 'overdrive') {
    cryText = stake.actionCries.OVERDRIVE;
  } else if (tone === 'trap') {
    cryText = stake.actionCries.TRAP;
  } else if (actionTag === 'GUARD SHATTER') {
    cryText = stake.actionCries.SHATTER;
  }

  return {
    id: `cutin-${summary.round}-${charId}-${Date.now()}`,
    side,
    characterId: charId,
    characterName: spec.name,
    actionTag,
    cryText,
    stakeLine: `${stake.stakeTitle} · ${side === 'player' ? 'KAMU' : 'LAWAN'}`,
    imageUrl: stake.cutInImage,
    accentColor:
      tone === 'overdrive'
        ? '#FFE600'
        : tone === 'guard'
        ? '#00E5FF'
        : tone === 'trick'
        ? '#D500F9'
        : '#FF2A54',
    secondaryColor: spec.secondaryColor,
    tone,
  };
}

/**
 * Computes dramatic camera pan/zoom parameters when zooming into the spotlighted actor.
 */
export function getCameraFocusForSide(side: 'player' | 'enemy' | 'center'): {
  zoom: number;
  tiltDeg: number;
  panX: number;
  panY: number;
} {
  if (side === 'player') {
    return { zoom: 1.24, tiltDeg: -3.2, panX: 11, panY: -7 };
  }
  if (side === 'enemy') {
    return { zoom: 1.24, tiltDeg: 3.2, panX: -11, panY: 7 };
  }
  return { zoom: 1, tiltDeg: 0, panX: 0, panY: 0 };
}

/**
 * Vivid 1-line roleplay prose describing every round's clash for Phase 4.
 */
export function buildRoundRoleplayCaption(
  nextState: MatchState,
  summary: RoundResolutionSummary
): string {
  const pName = CHARACTERS[nextState.player.characterId].name;
  const eName = CHARACTERS[nextState.enemy.characterId].name;

  if (summary.mirrorTrapTriggeredBy === 'player') {
    return `Segel Mirror Trap milik ${pName} meledak di udara, membalikkan amukan Overdrive ${eName} tepat ke dadanya sendiri!`;
  }
  if (summary.mirrorTrapTriggeredBy === 'enemy') {
    return `Jebakan Mirror Trap ${eName} menyala merah tua — serangan Overdrive ${pName} terpental balik dengan hantaman menyakitkan!`;
  }
  if (summary.falseFlagTriggeredBy) {
    const who = summary.falseFlagTriggeredBy === 'player' ? pName : eName;
    return `${who} tersenyum tipis di balik asap ungu; False Flag membatalkan Shattered dan langsung merebut Momentum!`;
  }
  if (summary.enemyDamageTaken >= 3) {
    return `Hantaman telak ${pName} menggetarkan tanah arena — ${eName} terhuyung berat menahan luka -${summary.enemyDamageTaken} HP!`;
  }
  if (summary.playerDamageTaken >= 3) {
    return `Bentrokan keras menghempaskan ${pName} ke belakang (-${summary.playerDamageTaken} HP); napas memburu namun tatapannya belum padam!`;
  }
  if (summary.enemyDamageTaken > 0) {
    return `${pName} menerobos celah ${eName} dan mendaratkan serangan bersih (-${summary.enemyDamageTaken} HP).`;
  }
  if (summary.playerDamageTaken > 0) {
    return `${eName} membaca gerakanmu dan menghujamkan balasan tajam (-${summary.playerDamageTaken} HP) ke arah ${pName}.`;
  }
  if (nextState.enemy.statuses.shattered) {
    return `Tipuan licin ${pName} meremukkan kuda-kuda ${eName} — pertahanannya hancur berkeping (SHATTERED)!`;
  }
  if (nextState.player.statuses.shattered) {
    return `${eName} mengecoh perisaimu hingga retak seketika — ${pName} kehilangan pijakan dan terkena SHATTERED!`;
  }
  if (summary.playerAction === 'GUARD' && summary.enemyAction === 'ATTACK') {
    return `${pName} menangkis serangan ${eName} dengan sempurna, memanen +2◆ Tactical Chips dan Momentum!`;
  }
  if (summary.enemyAction === 'GUARD' && summary.playerAction === 'ATTACK') {
    return `Serangan ${pName} membentur dinding pertahanan ${eName} tanpa bekas — percikan energi biru berpendar di arena.`;
  }
  return `Kedua petarung saling membaca napas di tengah lingkaran batu, menanti satu celah fatal berikutnya.`;
}

/**
 * Pure narrative director: determines if a round produced a pivotal roleplay moment
 * worthy of pausing for the player to read and feel the emotional stakes.
 */
export function evaluatePostClashNarrativeBeat(
  prevState: MatchState,
  nextState: MatchState,
  summary: RoundResolutionSummary,
  seenFlags: SeenNarrativeFlags
): { beat: NarrativeBeat | null; nextFlags: SeenNarrativeFlags } {
  const nextFlags: SeenNarrativeFlags = { ...seenFlags };
  const pId = nextState.player.characterId;
  const eId = nextState.enemy.characterId;
  const pSpec = CHARACTERS[pId];
  const eSpec = CHARACTERS[eId];
  const pStake = CHARACTER_STAKES[pId];
  const eStake = CHARACTER_STAKES[eId];

  // 1. Match Climax Epilogue (Highest Priority — emotional payoff of the stake!)
  if (nextState.winner !== null) {
    const isWin = nextState.winner === 'player';
    const isDraw = nextState.winner === 'draw';
    return {
      nextFlags,
      beat: {
        id: `climax-${nextState.round}-${Date.now()}`,
        kind: 'match_climax',
        chapterTag: isWin
          ? 'EPILOG KEMENANGAN'
          : isDraw
          ? 'EPILOG GUGUR BERSAMA'
          : 'EPILOG KEKALAHAN',
        title: isWin
          ? `${pStake.stakeTitle} Terselamatkan`
          : isDraw
          ? 'Dua Sumpah Terhenti di Lingkaran Batu'
          : `${pStake.stakeTitle} Runtuh`,
        stakeReminder: isWin
          ? `${pSpec.name} menuntaskan pertaruhannya di Ronde ${nextState.round}.`
          : `Beban ${pStake.stakeTitle} terasa begitu nyata...`,
        focusSide: isWin ? 'player' : isDraw ? 'both' : 'enemy',
        accentColor: isWin ? '#B8FF00' : isDraw ? '#FFE600' : '#FF2A54',
        lines: [
          {
            speakerName: isWin ? pSpec.name : eSpec.name,
            characterId: isWin ? pId : eId,
            side: isWin ? 'player' : 'enemy',
            narration: isWin
              ? pStake.victoryEpilogue
              : isDraw
              ? `${pSpec.name} dan ${eSpec.name} tumbang bersamaan di atas tanah yang retak. Tidak ada pemenang di lembah hari ini.`
              : pStake.defeatEpilogue,
            dialogue: isWin
              ? `"Ini akhirnya selesai... aku pulang membawa kemenangan."`
              : isDraw
              ? `"Jika aku harus jatuh... setidaknya tidak sendirian."`
              : `"Maafkan aku... aku sudah berusaha sekuat tenaga..."`,
          },
        ],
      },
    };
  }

  // 2. Player Last Stand Awakening (HP <= 2 — Peak emotional empathy beat!)
  if (
    !prevState.player.statuses.lastStand &&
    nextState.player.statuses.lastStand &&
    !seenFlags.playerLastStandAnnounced
  ) {
    nextFlags.playerLastStandAnnounced = true;
    nextFlags.firstBlood = true;
    return {
      nextFlags,
      beat: {
        id: `last-stand-player-${nextState.round}-${Date.now()}`,
        kind: 'last_stand',
        chapterTag: 'KEBANGKITAN TERAKHIR · LAST STAND',
        title: `Tekad Terakhir ${pSpec.name}`,
        stakeReminder: `HP kritis (${nextState.player.hp}/${nextState.player.maxHp})! +1 Dadu permanen bangkit demi ${pStake.stakeTitle}!`,
        focusSide: 'player',
        accentColor: '#FF2A54',
        lines: [
          {
            speakerName: pSpec.name,
            characterId: pId,
            side: 'player',
            narration: `Luka berat memaksa ${pSpec.name} berlutut satu kaki di tanah berdebu. Namun ingatan akan ${pStake.stakeTitle} menyalakan aura merah-emas di sekeliling tubuhnya!`,
            dialogue: pStake.lastStandVow,
          },
        ],
      },
    };
  }

  // 3. Enemy Last Stand Awakening
  if (
    !prevState.enemy.statuses.lastStand &&
    nextState.enemy.statuses.lastStand &&
    !seenFlags.enemyLastStandAnnounced
  ) {
    nextFlags.enemyLastStandAnnounced = true;
    nextFlags.firstBlood = true;
    return {
      nextFlags,
      beat: {
        id: `last-stand-enemy-${nextState.round}-${Date.now()}`,
        kind: 'last_stand',
        chapterTag: 'LAWAN DI UJUNG TANDUK · LAST STAND',
        title: `${eSpec.name} Menolak Tumbang`,
        stakeReminder: `Waspada! ${eSpec.name} mendapat +1 Dadu permanen demi mempertahankan ${eStake.stakeTitle}.`,
        focusSide: 'enemy',
        accentColor: '#F97316',
        lines: [
          {
            speakerName: eSpec.name,
            characterId: eId,
            side: 'enemy',
            narration: `Napas ${eSpec.name} terengah-engah dengan sisa ${nextState.enemy.hp} HP, namun matanya justru menyala lebih liar dari sebelumnya.`,
            dialogue: eStake.lastStandVow,
          },
        ],
      },
    };
  }

  // 4. Contingency Trap Twist
  if (
    summary.mirrorTrapTriggeredBy ||
    summary.falseFlagTriggeredBy ||
    summary.doubleDownTriggeredBy
  ) {
    const trapActor: 'player' | 'enemy' =
      summary.mirrorTrapTriggeredBy ??
      summary.falseFlagTriggeredBy ??
      summary.doubleDownTriggeredBy!;
    const actorId = trapActor === 'player' ? pId : eId;
    const actorName = CHARACTERS[actorId].name;
    const trapName = summary.mirrorTrapTriggeredBy
      ? 'Mirror Trap'
      : summary.falseFlagTriggeredBy
      ? 'False Flag'
      : 'Double Down';

    return {
      nextFlags,
      beat: {
        id: `trap-${nextState.round}-${Date.now()}`,
        kind: 'trap_twist',
        chapterTag: 'SEGEL JEBAKAN TERBUKA',
        title: `Pembalikan Takdir · ${trapName}`,
        stakeReminder: `${actorName} telah menyiapkan kartu rahasia ini sejak awal duel!`,
        focusSide: trapActor,
        accentColor: '#D500F9',
        lines: [
          {
            speakerName: actorName,
            characterId: actorId,
            side: trapActor,
            narration: `Batu segel di lantai arena berpendar menyilaukan! ${buildRoundRoleplayCaption(
              nextState,
              summary
            )}`,
            dialogue:
              trapActor === 'player'
                ? `"Kau pikir aku tak membaca langkahmu? Segel ${trapName} sudah menunggumu sejak ronde pertama!"`
                : `"Terlambat! ${trapName} telah terkunci sejak kau melangkah masuk!"`,
          },
        ],
      },
    };
  }

  // 5. Overheat Arena Ignition (Round 6+)
  if (!prevState.overheatMatch && nextState.overheatMatch && !seenFlags.overheatAnnounced) {
    nextFlags.overheatAnnounced = true;
    return {
      nextFlags,
      beat: {
        id: `overheat-${nextState.round}-${Date.now()}`,
        kind: 'overheat',
        chapterTag: 'ARENA MEMBARA · OVERHEAT MATCH',
        title: 'Tidak Ada Lagi Ruang Untuk Kesalahan',
        stakeReminder: 'Mulai ronde ini, setiap serangan menghasilkan +1 Damage ekstra!',
        focusSide: 'both',
        accentColor: '#FF2A54',
        lines: [
          {
            speakerName: 'Narator Arena',
            side: 'narrator',
            narration:
              'Api di kedua brazier batu melonjak merah menyala. Lingkaran Pengadilan menuntut keputusan akhir — mulai detik ini, setiap goresan bisa mengakhiri nyawa dan sumpah kalian.',
            dialogue: `"Satu tebasan lagi bisa mengubah segalanya, ${pSpec.name}."`,
          },
        ],
      },
    };
  }

  // 6. Guard Shattered Break
  if (
    (!prevState.player.statuses.shattered && nextState.player.statuses.shattered) ||
    (!prevState.enemy.statuses.shattered && nextState.enemy.statuses.shattered)
  ) {
    const victimIsPlayer =
      !prevState.player.statuses.shattered && nextState.player.statuses.shattered;
    const breakerSide: 'player' | 'enemy' = victimIsPlayer ? 'enemy' : 'player';
    const breakerId = breakerSide === 'player' ? pId : eId;
    const victimName = victimIsPlayer ? pSpec.name : eSpec.name;

    return {
      nextFlags,
      beat: {
        id: `shatter-${nextState.round}-${Date.now()}`,
        kind: 'shattered',
        chapterTag: 'PERTAHANAN REMUK · SHATTERED',
        title: `Celah Terbuka Lebar Pada ${victimName}`,
        stakeReminder: `${victimName} dilarang Guard, dilarang memakai Chip & Immune di ronde berikutnya!`,
        focusSide: breakerSide,
        accentColor: '#D500F9',
        lines: [
          {
            speakerName: CHARACTERS[breakerId].name,
            characterId: breakerId,
            side: breakerSide,
            narration: buildRoundRoleplayCaption(nextState, summary),
            dialogue: victimIsPlayer
              ? `"Perisaiku... hancur?! Tidak, aku harus bertahan tanpa celah!"`
              : `"Pertahanannya sudah terbuka lebar — saatnya mengakhiri keraguan ini!"`,
          },
        ],
      },
    };
  }

  // 7. First Blood OR Devastating Heavy Hit (Tier 2+, capped to keep pacing snappy in long duels)
  const anyDamage = summary.enemyDamageTaken > 0 || summary.playerDamageTaken > 0;
  const isHeavy = summary.enemyDamageTier >= 2 || summary.playerDamageTier >= 2;

  if (anyDamage && (!seenFlags.firstBlood || (isHeavy && seenFlags.heavyStrikesShown < 2))) {
    const isFirstBlood = !seenFlags.firstBlood;
    nextFlags.firstBlood = true;
    if (isHeavy) nextFlags.heavyStrikesShown += 1;

    const playerScored = summary.enemyDamageTaken >= summary.playerDamageTaken;
    const speakerId = playerScored ? pId : pId; // Center empathy around the player's fighter!
    const dmgVal = playerScored ? summary.enemyDamageTaken : summary.playerDamageTaken;

    return {
      nextFlags,
      beat: {
        id: `impact-${nextState.round}-${Date.now()}`,
        kind: isFirstBlood ? 'first_blood' : 'heavy_strike',
        chapterTag: isFirstBlood ? 'DARAH PERTAMA' : 'HANTAMAN TELAK',
        title: playerScored
          ? `${pSpec.name} Menembus Pertahanan (-${dmgVal} HP)`
          : `${pSpec.name} Terhuyung Menahan Serangan (-${dmgVal} HP)`,
        stakeReminder: playerScored
          ? `Momentum berpihak padamu — jaga fokus demi ${pStake.stakeTitle}.`
          : `Sisa ${nextState.player.hp}/${nextState.player.maxHp} HP! Jangan biarkan ${pStake.stakeTitle} kandas di sini.`,
        focusSide: playerScored ? 'player' : 'enemy',
        accentColor: playerScored ? '#FFE600' : '#FF2A54',
        lines: [
          {
            speakerName: pSpec.name,
            characterId: speakerId,
            side: 'player',
            narration: buildRoundRoleplayCaption(nextState, summary),
            dialogue: playerScored
              ? `"Satu langkah lebih dekat... aku tidak boleh lengah sedikit pun."`
              : `"Ngh... hantaman itu berat sekali. Tapi aku masih berdiri!"`,
          },
        ],
      },
    };
  }

  return { beat: null, nextFlags };
}
