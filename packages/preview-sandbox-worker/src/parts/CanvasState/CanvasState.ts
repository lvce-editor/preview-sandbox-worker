import type { Element } from 'happy-dom-without-node'
/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types */
export interface CanvasInstance {
  readonly dataId: string
  readonly dispose?: () => void
  readonly element: Element
  readonly offscreenCanvas: OffscreenCanvas
}

interface CanvasStateEntry {
  readonly animationFrameHandles: number[]
  readonly instances: CanvasInstance[]
}

const states: Map<number, CanvasStateEntry> = new Map()

export const get = (uid: number): CanvasStateEntry | undefined => {
  return states.get(uid)
}

export const set = (uid: number, entry: CanvasStateEntry): void => {
  states.set(uid, entry)
}

export const addInstance = (uid: number, instance: CanvasInstance): void => {
  const entry = states.get(uid)
  if (entry) {
    entry.instances.push(instance)
    return
  }
  states.set(uid, {
    animationFrameHandles: [],
    instances: [instance],
  })
}

export const remove = (uid: number): void => {
  const entry = states.get(uid)
  if (entry) {
    for (const handle of entry.animationFrameHandles) {
      clearTimeout(handle)
    }
    for (const instance of entry.instances) {
      instance.dispose?.()
    }
  }
  states.delete(uid)
}

export const clear = (): void => {
  for (const uid of states.keys()) {
    remove(uid)
  }
}

export const addAnimationFrameHandle = (uid: number, handle: number): void => {
  const entry = states.get(uid)
  if (entry) {
    entry.animationFrameHandles.push(handle)
  }
}

export const removeAnimationFrameHandle = (uid: number, handle: number): void => {
  const entry = states.get(uid)
  if (!entry) {
    return
  }
  const index = entry.animationFrameHandles.indexOf(handle)
  if (index !== -1) {
    entry.animationFrameHandles.splice(index, 1)
  }
}
