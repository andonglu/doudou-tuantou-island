import { create } from 'zustand'
import type { ModalKind, RealmKind, StoryId } from './types'
import type { PlaceId } from './world'

interface UiState {
  modal: ModalKind
  realm: RealmKind
  petTab: 'feed' | 'dress'
  storyId: StoryId
  voyageTo: PlaceId | null
  toast: { id: number; text: string } | null
  open: (m: ModalKind) => void
  openStory: (id: StoryId) => void
  close: () => void
  setRealm: (realm: RealmKind) => void
  setPetTab: (tab: 'feed' | 'dress') => void
  showToast: (text: string) => void
  requestVoyage: (place: PlaceId) => void
  clearVoyageRequest: () => void
}

export const useUi = create<UiState>((set, get) => ({
  modal: null,
  realm: 'island',
  petTab: 'feed',
  storyId: 'morning',
  voyageTo: null,
  toast: null,
  open: (m) => set({ modal: m }),
  openStory: (id) => set({ modal: 'story', storyId: id }),
  close: () => set({ modal: null }),
  setRealm: (realm) => set({ realm, modal: null, toast: null }),
  setPetTab: (tab) => set({ petTab: tab }),
  requestVoyage: (place) => set({ voyageTo: place, modal: null }),
  clearVoyageRequest: () => set({ voyageTo: null }),
  showToast: (text) => {
    const id = Date.now() + Math.random()
    set({ toast: { id, text } })
    window.setTimeout(() => {
      if (get().toast?.id === id) set({ toast: null })
    }, 2400)
  }
}))
