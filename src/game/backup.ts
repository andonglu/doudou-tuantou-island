import { CROPS, emptyGarden, type CropId, type GardenState } from './garden'
import type { DailyState, LearnState, RecentAnswer, SaveState } from './types'
import type { PlaceId } from './world'

function isObj(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v)
}

/** 把任意旧版本 / 备份里的存档数据融合到当前版本的默认存档上 */
export function normalizeSave(persisted: unknown, base: SaveState, _now?: number): SaveState {
  const root = isObj(persisted) ? persisted : {}
  const src = (isObj(root.save) ? root.save : root) as Partial<SaveState>
  const oldDaily = (isObj(src.daily) ? src.daily : {}) as Partial<DailyState>
  const oldSettings = isObj(src.settings) ? (src.settings as Partial<SaveState['settings']>) : {}
  const oldPet = isObj(src.pet) ? (src.pet as Partial<SaveState['pet']>) : {}
  const daily: DailyState = {
    date: oldDaily.date ?? base.daily.date,
    answered: oldDaily.answered ?? base.daily.answered,
    xpEarned: oldDaily.xpEarned ?? base.daily.xpEarned,
    fedXp: oldDaily.fedXp ?? base.daily.fedXp,
    minigameXp: oldDaily.minigameXp ?? base.daily.minigameXp,
    minigameCoins: oldDaily.minigameCoins ?? base.daily.minigameCoins,
    frisbeeXp: oldDaily.frisbeeXp ?? base.daily.frisbeeXp,
    frisbeeCoins: oldDaily.frisbeeCoins ?? base.daily.frisbeeCoins,
    fishRewarded: oldDaily.fishRewarded ?? base.daily.fishRewarded,
    fishLeft: oldDaily.fishLeft ?? base.daily.fishLeft,
    gateSolved: oldDaily.gateSolved ?? base.daily.gateSolved,
    elfMemoryCoins: oldDaily.elfMemoryCoins ?? base.daily.elfMemoryCoins,
    elfMemoryXp: oldDaily.elfMemoryXp ?? base.daily.elfMemoryXp,
    patternCoins: oldDaily.patternCoins ?? base.daily.patternCoins,
    patternXp: oldDaily.patternXp ?? base.daily.patternXp,
    missingCoins: oldDaily.missingCoins ?? base.daily.missingCoins,
    missingXp: oldDaily.missingXp ?? base.daily.missingXp,
    questionsDone: oldDaily.questionsDone ?? base.daily.questionsDone,
    feedCount: oldDaily.feedCount ?? base.daily.feedCount,
    questAnswer: oldDaily.questAnswer ?? base.daily.questAnswer,
    questFeed: oldDaily.questFeed ?? base.daily.questFeed,
    questFish: oldDaily.questFish ?? base.daily.questFish,
    questGame: oldDaily.questGame ?? base.daily.questGame,
    playSeconds: oldDaily.playSeconds ?? base.daily.playSeconds,
    restAcknowledged: oldDaily.restAcknowledged ?? base.daily.restAcknowledged,
    matchCoins: oldDaily.matchCoins ?? base.daily.matchCoins,
    matchXp: oldDaily.matchXp ?? base.daily.matchXp,
    gardenXp: oldDaily.gardenXp ?? base.daily.gardenXp,
    flipMatchCoins: oldDaily.flipMatchCoins ?? base.daily.flipMatchCoins,
    flipMatchXp: oldDaily.flipMatchXp ?? base.daily.flipMatchXp,
    flightChessCoins: oldDaily.flightChessCoins ?? base.daily.flightChessCoins,
    flightChessXp: oldDaily.flightChessXp ?? base.daily.flightChessXp
  }
  const settings: SaveState['settings'] = {
    ...base.settings,
    ...oldSettings,
    dailyQuestionLimit:
      typeof oldSettings.dailyQuestionLimit === 'number' ? oldSettings.dailyQuestionLimit : base.settings.dailyQuestionLimit,
    playLimitMinutes:
      typeof oldSettings.playLimitMinutes === 'number' ? oldSettings.playLimitMinutes : base.settings.playLimitMinutes,
    music: typeof oldSettings.music === 'boolean' ? oldSettings.music : base.settings.music
  }
  const oldStats =
    isObj(src.stats) && isObj((src.stats as { days?: unknown }).days)
      ? (src.stats as SaveState['stats'])
      : base.stats
  const save: SaveState = {
    ...base,
    ...src,
    version: base.version,
    coins: typeof src.coins === 'number' ? src.coins : base.coins,
    xp: typeof src.xp === 'number' ? src.xp : base.xp,
    daily,
    pet: { ...base.pet, ...oldPet },
    settings,
    clearedStages: Array.isArray(src.clearedStages)
      ? src.clearedStages.filter((s): s is string => typeof s === 'string')
      : base.clearedStages,
    cooking: src.cooking === undefined ? base.cooking : src.cooking,
    stats: { days: { ...oldStats.days } },
    recentAnswers: readRecent(src.recentAnswers),
    place: readPlace(src.place),
    garden: readGarden(src.garden),
    learn: readLearn(src.learn)
  }
  return save
}

const PLACES: PlaceId[] = ['main', 'hanzi', 'pinyin', 'english', 'shell']

function readPlace(value: unknown): PlaceId {
  return PLACES.includes(value as PlaceId) ? (value as PlaceId) : 'main'
}

function readGarden(value: unknown): GardenState {
  const empty = emptyGarden()
  if (!isObj(value) || !Array.isArray((value as { plots?: unknown }).plots)) return empty
  const raw = (value as { plots: unknown[] }).plots
  const plots = empty.plots.map((plot, index) => {
    const item = raw[index]
    if (!isObj(item)) return plot
    const crop = CROPS.some((cropDef) => cropDef.id === item.crop) ? (item.crop as CropId) : null
    return {
      crop,
      plantedAt: typeof item.plantedAt === 'number' ? item.plantedAt : 0,
      watered: item.watered === true && !!crop
    }
  })
  return { plots }
}

function readLearn(value: unknown): LearnState {
  const learn: LearnState = { hanzi: {}, pinyin: 0, letters: 0 }
  if (!isObj(value)) return learn
  if (isObj(value.hanzi)) {
    for (const [char, count] of Object.entries(value.hanzi)) {
      if (typeof count === 'number' && count > 0) learn.hanzi[char] = Math.floor(count)
    }
  }
  if (typeof value.pinyin === 'number') learn.pinyin = Math.max(0, Math.floor(value.pinyin))
  if (typeof value.letters === 'number') learn.letters = Math.max(0, Math.floor(value.letters))
  return learn
}

function readRecent(value: unknown): RecentAnswer[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((item): item is RecentAnswer => !!item && typeof item === 'object' && typeof (item as RecentAnswer).correct === 'boolean')
    .slice(-8)
}

export function serializeBackup(save: SaveState, now: number): string {
  return JSON.stringify(
    { app: 'doudou-tuantou-island', kind: 'save-backup', savedAt: new Date(now).toISOString(), save },
    null,
    2
  )
}

export function parseBackup(raw: string, base: SaveState, now: number): { ok: boolean; save?: SaveState; msg: string } {
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!isObj(parsed)) return { ok: false, msg: '存档文件格式不对哦' }
    const candidate = (isObj(parsed.save) ? parsed.save : parsed) as Record<string, unknown>
    if (
      typeof candidate.coins !== 'number' ||
      typeof candidate.xp !== 'number' ||
      !isObj(candidate.pet) ||
      !isObj(candidate.daily)
    ) {
      return { ok: false, msg: '这好像不是豆豆与团团岛的存档文件' }
    }
    const save = normalizeSave(candidate, base, now)
    if (!Number.isFinite(save.coins) || !Number.isFinite(save.xp) || !Number.isFinite(save.pet.satiety)) {
      return { ok: false, msg: '存档数据有误，导入失败' }
    }
    save.coins = Math.max(0, Math.floor(save.coins))
    save.xp = Math.max(0, Math.floor(save.xp))
    return { ok: true, save, msg: '存档导入成功！' }
  } catch {
    return { ok: false, msg: '存档文件读不出来，请确认是导出的 JSON 文件' }
  }
}
