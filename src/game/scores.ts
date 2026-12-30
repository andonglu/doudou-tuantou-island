export interface NoteEvent {
  /** MIDI 音高。0 表示休止。 */
  midi: number
  /** 以四分音符为单位的时值。 */
  beats: number
}

export type MusicScene = 'island' | 'elf' | 'outside' | 'sea' | 'home'

export interface MusicTrack {
  id: MusicScene
  bpm: number
  barBeats: number
  melody: NoteEvent[]
  /** 每小节一个和弦，音高是同时响起的 MIDI。 */
  chords: number[][]
  hats: boolean
  kick: 'off' | 'downbeat' | 'backbeat'
  voice: 'pluck' | 'bell' | 'soft'
}

const q = 1
const e = 0.5
const h = 2
const dq = 1.5

/**
 * 下面五段旋律都是为这个游戏新写的，没有引用现成曲目。
 * 每段旋律的总拍数等于和弦数乘以每小节拍数，方便无缝循环。
 */
export const TRACKS: Record<MusicScene, MusicTrack> = {
  island: {
    id: 'island',
    bpm: 96,
    barBeats: 4,
    voice: 'pluck',
    hats: true,
    kick: 'backbeat',
    chords: [
      [60, 64, 67],
      [59, 62, 67],
      [60, 64, 69],
      [60, 65, 69],
      [60, 64, 67],
      [59, 62, 67],
      [60, 65, 69],
      [60, 64, 67]
    ],
    melody: [
      { midi: 76, beats: e },
      { midi: 79, beats: e },
      { midi: 72, beats: q },
      { midi: 76, beats: q },
      { midi: 74, beats: e },
      { midi: 72, beats: e },
      { midi: 74, beats: e },
      { midi: 72, beats: e },
      { midi: 67, beats: q },
      { midi: 71, beats: q },
      { midi: 74, beats: q },
      { midi: 76, beats: q },
      { midi: 79, beats: e },
      { midi: 81, beats: e },
      { midi: 79, beats: q },
      { midi: 76, beats: q },
      { midi: 77, beats: q },
      { midi: 76, beats: e },
      { midi: 74, beats: e },
      { midi: 72, beats: h },
      { midi: 79, beats: e },
      { midi: 81, beats: e },
      { midi: 79, beats: q },
      { midi: 76, beats: q },
      { midi: 74, beats: q },
      { midi: 72, beats: q },
      { midi: 74, beats: q },
      { midi: 76, beats: q },
      { midi: 79, beats: q },
      { midi: 77, beats: dq },
      { midi: 74, beats: e },
      { midi: 72, beats: q },
      { midi: 67, beats: q },
      { midi: 72, beats: q },
      { midi: 71, beats: e },
      { midi: 72, beats: e },
      { midi: 76, beats: h }
    ]
  },
  elf: {
    id: 'elf',
    bpm: 82,
    barBeats: 4,
    voice: 'bell',
    hats: false,
    kick: 'off',
    chords: [
      [65, 69, 72],
      [64, 67, 72],
      [62, 65, 69],
      [58, 62, 65],
      [65, 69, 72],
      [64, 67, 72],
      [58, 62, 65],
      [65, 69, 72]
    ],
    melody: [
      { midi: 69, beats: q },
      { midi: 72, beats: q },
      { midi: 77, beats: h },
      { midi: 76, beats: q },
      { midi: 74, beats: q },
      { midi: 72, beats: h },
      { midi: 74, beats: q },
      { midi: 77, beats: q },
      { midi: 81, beats: h },
      { midi: 70, beats: q },
      { midi: 74, beats: q },
      { midi: 77, beats: q },
      { midi: 76, beats: q },
      { midi: 72, beats: h },
      { midi: 69, beats: q },
      { midi: 72, beats: q },
      { midi: 67, beats: q },
      { midi: 72, beats: q },
      { midi: 76, beats: h },
      { midi: 74, beats: q },
      { midi: 77, beats: q },
      { midi: 74, beats: h },
      { midi: 72, beats: q },
      { midi: 69, beats: q },
      { midi: 65, beats: h }
    ]
  },
  outside: {
    id: 'outside',
    bpm: 104,
    barBeats: 4,
    voice: 'pluck',
    hats: true,
    kick: 'backbeat',
    chords: [
      [67, 71, 74],
      [66, 69, 74],
      [64, 67, 71],
      [64, 67, 72],
      [67, 71, 74],
      [66, 69, 74],
      [64, 67, 72],
      [67, 71, 74]
    ],
    melody: [
      { midi: 74, beats: e },
      { midi: 79, beats: e },
      { midi: 83, beats: q },
      { midi: 81, beats: q },
      { midi: 79, beats: q },
      { midi: 78, beats: q },
      { midi: 76, beats: q },
      { midi: 74, beats: h },
      { midi: 76, beats: q },
      { midi: 79, beats: e },
      { midi: 81, beats: e },
      { midi: 83, beats: q },
      { midi: 79, beats: q },
      { midi: 76, beats: q },
      { midi: 74, beats: q },
      { midi: 72, beats: h },
      { midi: 71, beats: q },
      { midi: 74, beats: q },
      { midi: 79, beats: h },
      { midi: 69, beats: q },
      { midi: 74, beats: q },
      { midi: 78, beats: q },
      { midi: 81, beats: q },
      { midi: 79, beats: q },
      { midi: 76, beats: q },
      { midi: 74, beats: q },
      { midi: 72, beats: q },
      { midi: 74, beats: q },
      { midi: 71, beats: e },
      { midi: 74, beats: e },
      { midi: 79, beats: h }
    ]
  },
  sea: {
    id: 'sea',
    bpm: 78,
    barBeats: 4,
    voice: 'soft',
    hats: false,
    kick: 'off',
    chords: [
      [64, 67, 72],
      [65, 69, 72],
      [64, 67, 72],
      [62, 67, 71],
      [64, 67, 72],
      [65, 69, 72],
      [64, 67, 72],
      [64, 67, 72]
    ],
    melody: [
      { midi: 76, beats: q },
      { midi: 74, beats: q },
      { midi: 72, beats: h },
      { midi: 69, beats: q },
      { midi: 72, beats: q },
      { midi: 77, beats: h },
      { midi: 67, beats: q },
      { midi: 72, beats: q },
      { midi: 76, beats: h },
      { midi: 74, beats: q },
      { midi: 71, beats: q },
      { midi: 67, beats: h },
      { midi: 69, beats: h },
      { midi: 72, beats: q },
      { midi: 76, beats: q },
      { midi: 77, beats: q },
      { midi: 76, beats: q },
      { midi: 72, beats: h },
      { midi: 74, beats: q },
      { midi: 76, beats: q },
      { midi: 79, beats: q },
      { midi: 76, beats: q },
      { midi: 72, beats: q },
      { midi: 69, beats: q },
      { midi: 64, beats: h }
    ]
  },
  home: {
    id: 'home',
    bpm: 90,
    barBeats: 3,
    voice: 'soft',
    hats: false,
    kick: 'downbeat',
    chords: [
      [65, 69, 72],
      [64, 67, 72],
      [62, 65, 69],
      [58, 62, 65],
      [65, 69, 72],
      [64, 67, 72],
      [58, 62, 65],
      [65, 69, 72]
    ],
    melody: [
      { midi: 72, beats: q },
      { midi: 77, beats: q },
      { midi: 81, beats: q },
      { midi: 79, beats: q },
      { midi: 76, beats: q },
      { midi: 72, beats: q },
      { midi: 74, beats: q },
      { midi: 77, beats: h },
      { midi: 70, beats: q },
      { midi: 74, beats: q },
      { midi: 77, beats: q },
      { midi: 81, beats: q },
      { midi: 79, beats: q },
      { midi: 77, beats: q },
      { midi: 76, beats: q },
      { midi: 79, beats: q },
      { midi: 72, beats: q },
      { midi: 74, beats: dq },
      { midi: 72, beats: e },
      { midi: 70, beats: q },
      { midi: 69, beats: q },
      { midi: 72, beats: q },
      { midi: 77, beats: q }
    ]
  }
}

export function trackBeats(track: MusicTrack): number {
  return track.melody.reduce((sum, note) => sum + note.beats, 0)
}
