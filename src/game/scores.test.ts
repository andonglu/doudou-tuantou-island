import { describe, expect, it } from 'vitest'
import { TRACKS, trackBeats } from './scores'

describe('原创背景音乐谱', () => {
  it('每段曲子都能按小节对齐，音高落在儿童乐曲的音域里', () => {
    for (const track of Object.values(TRACKS)) {
      expect(trackBeats(track)).toBe(track.chords.length * track.barBeats)
      expect(track.chords.length).toBeGreaterThan(0)
      for (const note of track.melody) {
        expect(note.beats).toBeGreaterThan(0)
        expect(note.midi === 0 || (note.midi >= 60 && note.midi <= 84)).toBe(true)
      }
      for (const chord of track.chords) {
        expect(chord.length).toBeGreaterThan(0)
        for (const midi of chord) expect(midi).toBeGreaterThan(40)
      }
    }
  })
})
