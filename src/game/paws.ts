export const PAW_LIFE_MS = 8500
export const PAW_GAP = 34

export interface PawPrint {
  id: number
  x: number
  y: number
  rot: number
  born: number
  kind: 'paw' | 'foot'
}

export function pawOpacity(born: number, now: number): number {
  const age = (now - born) / PAW_LIFE_MS
  if (age <= 0.55) return 0.9
  return Math.max(0, 0.9 * (1 - (age - 0.55) / 0.45))
}

/** 走远一点再踩下一个印，旧印过一会儿就淡掉。 */
export function pushPrint(
  prints: PawPrint[],
  print: Omit<PawPrint, 'id'> & { id?: number },
  now: number
): PawPrint[] {
  const last = [...prints].reverse().find((item) => item.kind === print.kind)
  if (last && Math.hypot(print.x - last.x, print.y - last.y) < PAW_GAP) return prints.filter((item) => now - item.born < PAW_LIFE_MS)
  const next: PawPrint = {
    id: print.id ?? now + Math.random(),
    x: print.x,
    y: print.y,
    rot: print.rot,
    born: print.born,
    kind: print.kind
  }
  return [...prints, next].filter((item) => now - item.born < PAW_LIFE_MS).slice(-42)
}
