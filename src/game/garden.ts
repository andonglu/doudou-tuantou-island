export const PLOT_COUNT = 4
export const GARDEN_HARVEST_COINS = 2
export const GARDEN_HARVEST_XP = 3

export type CropId = 'carrot' | 'tomato' | 'cabbage' | 'corn'

export interface CropDef {
  id: CropId
  name: string
  emoji: string
  growMs: number
}

export const CROPS: CropDef[] = [
  { id: 'carrot', name: '胡萝卜', emoji: '🥕', growMs: 18_000 },
  { id: 'tomato', name: '番茄', emoji: '🍅', growMs: 22_000 },
  { id: 'cabbage', name: '白菜', emoji: '🥬', growMs: 26_000 },
  { id: 'corn', name: '玉米', emoji: '🌽', growMs: 20_000 }
]

export interface GardenPlot {
  crop: CropId | null
  plantedAt: number
  watered: boolean
}

export interface GardenState {
  plots: GardenPlot[]
}

export function emptyPlot(): GardenPlot {
  return { crop: null, plantedAt: 0, watered: false }
}

export function emptyGarden(): GardenState {
  return { plots: Array.from({ length: PLOT_COUNT }, emptyPlot) }
}

export function cropById(id: CropId): CropDef {
  return CROPS.find((crop) => crop.id === id) ?? CROPS[0]
}

export function plantPlot(garden: GardenState, index: number, crop: CropId): GardenState {
  if (index < 0 || index >= garden.plots.length) return garden
  if (garden.plots[index].crop) return garden
  const plots = garden.plots.slice()
  plots[index] = { crop, plantedAt: 0, watered: false }
  return { plots }
}

export function waterPlot(garden: GardenState, index: number, now: number): GardenState {
  const plot = garden.plots[index]
  if (!plot?.crop || plot.watered) return garden
  const plots = garden.plots.slice()
  plots[index] = { ...plot, watered: true, plantedAt: now }
  return { plots }
}

export function plotReady(plot: GardenPlot, now: number): boolean {
  if (!plot.crop || !plot.watered) return false
  return now - plot.plantedAt >= cropById(plot.crop).growMs
}

export function harvestPlot(garden: GardenState, index: number, now: number): { garden: GardenState; crop: CropId | null } {
  const plot = garden.plots[index]
  if (!plot || !plotReady(plot, now)) return { garden, crop: null }
  const plots = garden.plots.slice()
  plots[index] = emptyPlot()
  return { garden: { plots }, crop: plot.crop }
}
