import { describe, expect, it } from 'vitest'
import { observeResize } from './observeResize'

function withWindow(fake: unknown, run: () => void) {
  const g = globalThis as unknown as { window?: unknown }
  const original = g.window
  g.window = fake
  try {
    run()
  } finally {
    g.window = original
  }
}

describe('observeResize', () => {
  it('浏览器支持 ResizeObserver 时用它', () => {
    let observed = false
    let disconnected = false
    const RO = class {
      observe() {
        observed = true
      }
      disconnect() {
        disconnected = true
      }
    }
    withWindow(
      {
        ResizeObserver: RO,
        addEventListener: () => {},
        removeEventListener: () => {}
      },
      () => {
        const stop = observeResize({} as HTMLElement, () => {})
        expect(observed).toBe(true)
        stop()
        expect(disconnected).toBe(true)
      }
    )
  })

  it('老浏览器没有 ResizeObserver 时用 resize 事件兜底，不会报错', () => {
    const listeners: Record<string, () => void> = {}
    let calls = 0
    withWindow(
      {
        addEventListener: (key: string, fn: () => void) => {
          listeners[key] = fn
        },
        removeEventListener: (key: string) => {
          delete listeners[key]
        }
      },
      () => {
        const stop = observeResize({} as HTMLElement, () => {
          calls += 1
        })
        expect(calls).toBe(1)
        expect(typeof listeners.resize).toBe('function')
        expect(typeof listeners.orientationchange).toBe('function')
        listeners.resize()
        expect(calls).toBe(2)
        stop()
        expect(listeners.resize).toBeUndefined()
      }
    )
  })
})
