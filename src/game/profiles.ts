import { create } from 'zustand'

/** 多个孩子的档案。旧的单人存档会放进第一个档案，不删原来的那一份。 */

export const LEGACY_SAVE_KEY = 'doudou-tuantou-save'
export const PROFILE_BUNDLE_KEY = 'doudou-tuantou-profiles'
export const FIRST_PROFILE_ID = 'child-1'
export const FIRST_PROFILE_NAME = '豆豆'

export interface ChildProfile {
  id: string
  name: string
  /** zustand persist 写下来的 JSON 字符串：{ state, version } */
  save: string
}

export interface ProfileBundle {
  activeId: string
  profiles: ChildProfile[]
}

export function cleanProfileName(name: string): string {
  const trimmed = name.trim().slice(0, 6)
  return trimmed || '小朋友'
}

export function parseBundle(raw: string | null): ProfileBundle | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as Partial<ProfileBundle>
    if (!parsed || !Array.isArray(parsed.profiles) || parsed.profiles.length === 0) return null
    const profiles = parsed.profiles.filter(
      (item): item is ChildProfile =>
        !!item && typeof item.id === 'string' && typeof item.name === 'string' && typeof item.save === 'string'
    )
    if (!profiles.length) return null
    const activeId = profiles.some((item) => item.id === parsed.activeId) ? (parsed.activeId as string) : profiles[0].id
    return { activeId, profiles }
  } catch {
    return null
  }
}

/** 已有档案就用档案；只有旧存档时，把它收进名叫「豆豆」的第一个档案。 */
export function adoptProfiles(legacyRaw: string | null, bundleRaw: string | null): ProfileBundle | null {
  const existing = parseBundle(bundleRaw)
  if (existing) return existing
  if (!legacyRaw) return null
  return {
    activeId: FIRST_PROFILE_ID,
    profiles: [{ id: FIRST_PROFILE_ID, name: FIRST_PROFILE_NAME, save: legacyRaw }]
  }
}

export function activeSaveRaw(bundle: ProfileBundle | null): string | null {
  if (!bundle) return null
  return bundle.profiles.find((item) => item.id === bundle.activeId)?.save ?? bundle.profiles[0]?.save ?? null
}

export function profileSummary(bundle: ProfileBundle | null) {
  if (!bundle) return { activeId: FIRST_PROFILE_ID, name: FIRST_PROFILE_NAME, profiles: [] as Array<{ id: string; name: string }> }
  const profiles = bundle.profiles.map((item) => ({ id: item.id, name: item.name }))
  const active = bundle.profiles.find((item) => item.id === bundle.activeId) ?? bundle.profiles[0]
  return { activeId: active.id, name: active.name, profiles }
}

interface MemoryStorage {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem: (key: string) => void
}

const memory: MemoryStorage = (() => {
  const data = new Map<string, string>()
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value)
    },
    removeItem: (key) => {
      data.delete(key)
    }
  }
})()

function backing(): MemoryStorage {
  if (typeof window !== 'undefined' && window.localStorage) return window.localStorage
  return memory
}

let bundle: ProfileBundle | null = null
let loaded = false

export function loadProfileBundle(): ProfileBundle | null {
  if (loaded) return bundle
  loaded = true
  const store = backing()
  const adopted = adoptProfiles(store.getItem(LEGACY_SAVE_KEY), store.getItem(PROFILE_BUNDLE_KEY))
  bundle = adopted
  if (adopted) store.setItem(PROFILE_BUNDLE_KEY, JSON.stringify(adopted))
  return bundle
}

export function writeProfileBundle(next: ProfileBundle) {
  bundle = next
  loaded = true
  backing().setItem(PROFILE_BUNDLE_KEY, JSON.stringify(next))
  useProfileTick.getState().bump()
}

export const profileStorage: MemoryStorage = {
  getItem: () => activeSaveRaw(loadProfileBundle()),
  setItem: (_key, value) => {
    const current = loadProfileBundle()
    if (!current) {
      writeProfileBundle({
        activeId: FIRST_PROFILE_ID,
        profiles: [{ id: FIRST_PROFILE_ID, name: FIRST_PROFILE_NAME, save: value }]
      })
      return
    }
    const active = current.profiles.find((item) => item.id === current.activeId) ?? current.profiles[0]
    active.save = value
    writeProfileBundle(current)
  },
  removeItem: () => {}
}

/** 换档案或改名字后让界面重画。 */
export const useProfileTick = create<{ n: number; bump: () => void }>((set) => ({
  n: 0,
  bump: () => set((state) => ({ n: state.n + 1 }))
}))
