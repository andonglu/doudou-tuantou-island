import { describe, expect, it } from 'vitest'
import { HANZI, FINALS, INITIALS, PINYIN_SAMPLES } from './hanzi'
import { hanziPictureChars } from '../art/hanziArt'
import { HANZI_KINDS, hanziQuestion, knownHanziCount, letterQuestion, pinyinQuestion } from './learn'
import { isleById } from './world'
import { emptyGarden, harvestPlot, plantPlot, plotReady, waterPlot } from './garden'
import { dealBoard, findMatches, trySwap } from './match3'
import { groundAt, isSand } from './terrain'
import { voyageAlong, voyagePath } from './voyage'
import { pawOpacity, pushPrint } from './paws'
import { LIBRARY_UNLOCK_LEVEL, WHACK_DURATION_MS } from './content'
import { createInitialSave } from './store'
import { normalizeSave } from './backup'
import { mulberry32 } from './pipes'

describe('认字、拼音和字母', () => {
  it('正好 100 个不重复的汉字，拼音题的声母韵母都在表里', () => {
    expect(HANZI).toHaveLength(100)
    expect(new Set(HANZI.map((card) => card.char)).size).toBe(100)
    for (const sample of PINYIN_SAMPLES) {
      if (sample.initial) expect(INITIALS).toContain(sample.initial)
      expect(FINALS).toContain(sample.final)
      expect(sample.tone).toBeGreaterThanOrEqual(0)
      expect(sample.tone).toBeLessThanOrEqual(3)
    }
  })

  it('题目的答案都在选项里，认对的字会记进进度', () => {
    const rng = mulberry32(4)
    for (let i = 0; i < 30; i++) {
      const hanzi = hanziQuestion(rng)
      const pinyin = pinyinQuestion(rng)
      const letter = letterQuestion(rng)
      expect(hanzi.choices).toContain(hanzi.answer)
      expect(pinyin.choices).toContain(pinyin.answer)
      expect(letter.choices).toContain(letter.answer)
      expect(new Set(hanzi.choices).size).toBe(hanzi.choices.length)
    }
    expect(knownHanziCount({ 人: 1, 口: 2 })).toBe(2)
  })

  it('每个汉字都有一幅图', () => {
    expect(new Set(hanziPictureChars())).toEqual(new Set(HANZI.map((card) => card.char)))
  })

  it('识字岛轮流出现看字选图、看图选字和读音题，两种配对题都会出现', () => {
    const rng = mulberry32(3)
    const kinds: string[] = []
    for (let i = 0; i < 30; i++) kinds.push(hanziQuestion(rng, HANZI, HANZI_KINDS[i % HANZI_KINDS.length]).kind ?? '')
    expect(kinds.slice(0, 6)).toEqual(['charToPic', 'picToChar', 'read', 'charToPic', 'picToChar', 'read'])
    expect(kinds).toContain('charToPic')
    expect(kinds).toContain('picToChar')
    expect(kinds).toContain('read')
  })

  it('看字选图：上面只有大字没有图，选项是 3 幅互不相同的图并包含答案，不给释义', () => {
    const rng = mulberry32(11)
    for (let i = 0; i < 200; i++) {
      const q = hanziQuestion(rng, HANZI, 'charToPic')
      expect(q.prompt).toContain('看字选图')
      expect(q.big).toBe(q.key)
      expect(q.picture).toBeUndefined()
      expect(q.detail).toBe('')
      expect(q.pictureChoices).toBe(true)
      expect(q.answer).toBe(q.key)
      expect(q.choices).toHaveLength(3)
      expect(new Set(q.choices).size).toBe(3)
      expect(q.choices).toContain(q.answer)
      expect(q.choices.every((c) => HANZI.some((card) => card.char === c))).toBe(true)
      expect(q.speakLocked).toBeFalsy()
    }
  })

  it('看图选字：上面只有图没有汉字，选项是 3 个互不相同的字并包含答案，答题前不朗读答案', () => {
    const rng = mulberry32(12)
    for (let i = 0; i < 200; i++) {
      const q = hanziQuestion(rng, HANZI, 'picToChar')
      expect(q.prompt).toContain('看图选字')
      expect(q.prompt).toContain('哪个字')
      expect(q.picture).toBe(q.key)
      expect(q.big).toBe('')
      expect(q.detail.includes(q.key)).toBe(false)
      expect(q.pictureChoices).toBeFalsy()
      expect(q.answer).toBe(q.key)
      expect(q.choices).toHaveLength(3)
      expect(new Set(q.choices).size).toBe(3)
      expect(q.choices).toContain(q.answer)
      expect(q.speakLocked).toBe(true)
    }
  })

  it('读音题仍然图和字一起显示，选项是拼音', () => {
    const rng = mulberry32(13)
    for (let i = 0; i < 50; i++) {
      const q = hanziQuestion(rng, HANZI, 'read')
      expect(q.prompt).toBe('这个字读什么？')
      expect(q.picture).toBe(q.key)
      expect(q.big).toBe(q.key)
      expect(q.pictureChoices).toBeFalsy()
      expect(q.choices).toContain(q.answer)
    }
  })

  it('英语岛一次只给一种大小写，岛还在西边', () => {
    const rng = mulberry32(9)
    for (let i = 0; i < 20; i++) {
      const letter = letterQuestion(rng)
      expect(letter.big).toHaveLength(1)
      expect(letter.detail.includes(letter.big)).toBe(false)
      expect(letter.detail.includes(letter.answer)).toBe(false)
    }
    expect(isleById('english').cx).toBe(1000)
  })
})

describe('菜园、消消乐、沙滩和船', () => {
  it('没浇水不会熟，浇过水到时间才能收', () => {
    let garden = plantPlot(emptyGarden(), 0, 'carrot')
    expect(plotReady(garden.plots[0], 10_000)).toBe(false)
    garden = waterPlot(garden, 0, 10_000)
    expect(harvestPlot(garden, 0, 10_000).crop).toBeNull()
    const readyAt = 10_000 + 18_000
    expect(plotReady(garden.plots[0], readyAt)).toBe(true)
    expect(harvestPlot(garden, 0, readyAt).crop).toBe('carrot')
  })

  it('消消乐只接受能消掉的相邻交换', () => {
    const rng = mulberry32(2)
    const board = dealBoard(rng)
    expect(findMatches(board)).toHaveLength(0)
    expect(trySwap(board, 0, 2, rng)).toBeNull()
    const forced = board.slice()
    forced[0] = 0
    forced[1] = 0
    forced[2] = 1
    forced[3] = 0
    const swapped = trySwap(forced, 2, 3, rng)
    expect(swapped).not.toBeNull()
    expect(swapped && swapped.cleared).toBeGreaterThanOrEqual(3)
  })

  it('沙滩才留爪印，船从码头出发会走到海的中间', () => {
    expect(groundAt(40, 40)).toBe('sea')
    expect(isSand(480 + 2170, 1400 + 1110)).toBe(true)
    expect(groundAt(1280 + 2170, 920 + 1110)).toBe('grass')
    for (const dest of ['hanzi', 'pinyin', 'english', 'shell'] as const) {
      const path = voyagePath('main', dest)
      for (const t of [0.35, 0.55, 0.75]) {
        const point = voyageAlong(path, t)
        expect(groundAt(point.x, point.y), `${dest} ${t}`).toBe('sea')
      }
    }
    const prints = pushPrint([], { x: 10, y: 10, rot: 0, born: 0, kind: 'paw' }, 0)
    expect(pushPrint(prints, { x: 12, y: 10, rot: 0, born: 10, kind: 'paw' }, 10)).toHaveLength(1)
    expect(pawOpacity(0, 9000)).toBe(0)
  })

  it('旧存档补上菜园和认字进度，乘法门和敲蘑菇不变', () => {
    const base = createInitialSave(1)
    const save = normalizeSave({ coins: 9, xp: 3, pet: { name: '团团' }, daily: { date: '2026-12-15' } }, base, 1)
    expect(save.place).toBe('main')
    expect(save.garden.plots).toHaveLength(4)
    expect(save.learn.hanzi).toEqual({})
    expect(save.coins).toBe(9)
    expect(LIBRARY_UNLOCK_LEVEL).toBe(10)
    expect(WHACK_DURATION_MS).toBe(40_000)
  })
})
