/**
 * 角色配音：豆豆、旁白的台词，以及团团的叫声。
 *
 * 这个文件只放纯数据和纯函数，不碰 DOM 和 import.meta.env，
 * 这样 scripts/cast-voice-items.mjs 能直接在 Node 里 import 它，
 * 用同一套命名规则算出文件名，和浏览器端保持一致。
 *
 * 语音包全部由本机合成（Windows 语音合成 + ffmpeg），不联网。
 */
import type { StoryId } from './types.ts'

/** 会说话的说话人。团团的台词走 bark，不在这里。 */
export type Speaker = 'doudou' | 'narrator'

/** 团团的叫声种类。 */
export type BarkKind = 'happy' | 'excited' | 'soft'

/** 故事里的说话人：豆豆、旁白，或者只会叫的团团。 */
export type StorySpeaker = Speaker | 'tuantuan'

export interface StoryLine {
  speaker: StorySpeaker
  /** 界面上显示的文本。豆豆和旁白同时也是合成语音的文本；团团这行只用来显示。 */
  text: string
  /** 团团不说话，只有叫声。豆豆和旁白的行不写这个字段。 */
  bark?: BarkKind
}

export interface StoryBeat {
  id: StoryId
  title: string
  lines: StoryLine[]
}

/** 故事里出现的三种叫声。 */
export const BARKS: BarkKind[] = ['happy', 'excited', 'soft']

/** 豆豆在各个互动场景里说的话。 */
export const INTERACTIVE = {
  /** 在岛上点一下豆豆，她随机说一句。 */
  girlTap: [
    '今天的任务完成啦！',
    '我最喜欢和你一起玩！',
    '我们一起去数苹果吧！',
    '哇，这朵花开得真好看！',
    '要去找团团玩吗？'
  ],
  petFeed: '团团，开饭啦！',
  petPat: '团团最舒服啦，再摸摸～',
  petFind: '团团找到小贝壳啦！',
  petDress: '哇，团团穿这个真好看！',
  learnCorrect: '太棒啦！你答对了！',
  learnWrong: '没关系，我们再试一次～',
  arrive: '我们到啦！'
} as const

/** 把中文转成 UTF-8 字节的十六进制，和已有的识字岛语音包同一套命名思路。 */
export function utf8Hex(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let hex = ''
  for (const byte of bytes) hex += byte.toString(16).padStart(2, '0')
  return hex
}

/**
 * 台词语音的文件名 = 说话人 + 文本的十六进制。
 * 文本改了文件名就跟着变，旧的语音不会被误用。
 */
export function castFileName(speaker: Speaker, text: string): string {
  return `${speaker}-${utf8Hex(text)}.mp3`
}

/** 叫声音效的文件名。 */
export function barkFileName(bark: BarkKind): string {
  return `tuantuan-bark-${bark}.mp3`
}

/** 六个故事，改成有说话人的对话：豆豆的声音、旁白的声音、团团的叫声。 */
export const STORIES: StoryBeat[] = [
  {
    id: 'morning',
    title: '豆豆的早晨',
    lines: [
      { speaker: 'narrator', text: '清晨的小岛安安静静，豆豆的辫子还是乱的。' },
      { speaker: 'doudou', text: '哎呀，辫子又跑掉了！' },
      { speaker: 'narrator', text: '她把辫子扎好，才跑去广场的星星喷泉洗脸。' },
      { speaker: 'tuantuan', text: '汪汪！', bark: 'happy' },
      { speaker: 'narrator', text: '团团已经在门口等她了，尾巴摇得像小扇子。' },
      { speaker: 'doudou', text: '团团，我们说好啦：先数清果园的苹果，再去码头看海！' }
    ]
  },
  {
    id: 'orchard',
    title: '果园里的约定',
    lines: [
      { speaker: 'narrator', text: '东边果园的苹果圆圆的，是豆豆带团团数数的地方。' },
      { speaker: 'doudou', text: '一颗、两颗、三颗……团团你也来数呀！' },
      { speaker: 'tuantuan', text: '汪汪汪！', bark: 'excited' },
      { speaker: 'narrator', text: '团团数着数着，会把自己的尾巴也算进去。' },
      { speaker: 'doudou', text: '尾巴不算苹果，不过可以算一次拥抱！' }
    ]
  },
  {
    id: 'beach',
    title: '沙滩上的零花钱',
    lines: [
      { speaker: 'narrator', text: '南边沙滩的小摊摆着一元硬币和五元纸币。' },
      { speaker: 'doudou', text: '我们先看数字，再看一共是多少。' },
      { speaker: 'tuantuan', text: '汪……', bark: 'soft' },
      { speaker: 'narrator', text: '豆豆教团团认钱，团团听得歪着脑袋。' },
      { speaker: 'doudou', text: '数对啦！船长猫会送我们一颗小贝壳。' }
    ]
  },
  {
    id: 'bridge',
    title: '桥这边的悄悄话',
    lines: [
      { speaker: 'narrator', text: '西边的桥通向岛外，要等豆豆长大一点才能出发。' },
      { speaker: 'doudou', text: '团团，你想不想去看看桥那边？' },
      { speaker: 'tuantuan', text: '汪！', bark: 'happy' },
      { speaker: 'narrator', text: '团团把爪子搭在桥栏上，说自己会一直跟着。' },
      { speaker: 'doudou', text: '不管走到哪，回家的路你都认得，对不对？' }
    ]
  },
  {
    id: 'nap',
    title: '团团的午睡',
    lines: [
      { speaker: 'narrator', text: '团团的家在小岛东头，门口有一块爪印。' },
      { speaker: 'doudou', text: '晒过太阳的垫子软软的，团团最喜欢在这里打盹。' },
      { speaker: 'tuantuan', text: '汪……', bark: 'soft' },
      { speaker: 'narrator', text: '豆豆放轻脚步，怕吵醒它。' },
      { speaker: 'doudou', text: '我把做好的玉米汤留在碗边，等你醒了再吃。' }
    ]
  },
  {
    id: 'shell',
    title: '贝壳湾',
    lines: [
      { speaker: 'narrator', text: '贝壳湾很小，没有题目，只有沙和海。' },
      { speaker: 'doudou', text: '团团，我们去踩一串爪印吧！' },
      { speaker: 'tuantuan', text: '汪汪汪！', bark: 'excited' },
      { speaker: 'narrator', text: '豆豆把漂亮的贝壳排成一排。' },
      { speaker: 'doudou', text: '玩够啦，我们坐船回主岛！' }
    ]
  }
]
