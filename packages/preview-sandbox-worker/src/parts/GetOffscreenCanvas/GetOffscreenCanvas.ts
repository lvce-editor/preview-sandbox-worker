/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types */

import { PreviewWorker } from '@lvce-editor/rpc-registry'
import * as Logger from '../Logger/Logger.ts'

const callBacks: Record<number, ((result: OffscreenCanvasResultRaw) => void) | undefined> = Object.create(null)

let id = 0

type OffscreenCanvasResultRaw = [OffscreenCanvas, number, MessagePort?]

const registerCallback = (): { readonly id: number; readonly promise: Promise<OffscreenCanvasResultRaw> } => {
  const nextId = id++
  const { promise, resolve } = Promise.withResolvers<OffscreenCanvasResultRaw>()
  callBacks[nextId] = resolve
  return {
    id: nextId,
    promise,
  }
}

export const executeCallback = (id: number, ...args: OffscreenCanvasResultRaw): void => {
  const callback = callBacks[id]
  if (callback) {
    callback(args)
    delete callBacks[id]
  } else {
    Logger.warn(`[preview-sandbox-worker] No callback found for id ${id}`)
  }
}

interface OffscreenCanvasResult {
  readonly canvasId: number
  readonly offscreenCanvas: OffscreenCanvas
  readonly presentationPort?: MessagePort
}

export const getOffscreenCanvas = async (uid: number, width: number, height: number): Promise<OffscreenCanvasResult> => {
  // TODO ask preview worker
  const { id, promise } = registerCallback()
  await PreviewWorker.invoke('Preview.createOffscreenCanvas', uid, id, width, height)
  const [offscreenCanvas, canvasId, presentationPort] = await promise
  return { canvasId, offscreenCanvas, presentationPort }
}
