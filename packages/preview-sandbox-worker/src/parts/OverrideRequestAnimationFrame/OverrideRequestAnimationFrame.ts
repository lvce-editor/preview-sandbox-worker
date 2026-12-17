/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types -- installs handlers on the sandbox window */
import type { Window } from 'happy-dom-without-node'
import * as CanvasState from '../CanvasState/CanvasState.ts'
import * as Logger from '../Logger/Logger.ts'

const FRAME_INTERVAL = 16

export const overrideRequestAnimationFrame = (window: Window, uid: number): void => {
  let nextId = 1
  const callbacks: Map<number, (timestamp: number) => void> = new Map()

  const tick = (): void => {
    const currentCallbacks = [...callbacks]
    callbacks.clear()
    const timestamp = performance.now()
    for (const [, callback] of currentCallbacks) {
      try {
        callback(timestamp)
      } catch (error) {
        Logger.warn(`[preview-sandbox-worker] requestAnimationFrame callback error: ${error}`)
      }
    }
  }

  window.requestAnimationFrame = (callback: (timestamp: number) => void): number => {
    const id = nextId++
    callbacks.set(id, callback)
    const handle = setTimeout(() => {
      // eslint-disable-next-line virtual-dom/require-uid-guard-in-deferred-callback -- CanvasState.remove(uid) clears these timers on dispose, and removeAnimationFrameHandle ignores unknown uids
      CanvasState.removeAnimationFrameHandle(uid, handle)
      tick()
    }, FRAME_INTERVAL)
    CanvasState.addAnimationFrameHandle(uid, handle)
    return id
  }

  window.cancelAnimationFrame = (id: number): void => {
    callbacks.delete(id)
  }
}
