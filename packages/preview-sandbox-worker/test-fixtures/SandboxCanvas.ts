import type { HTMLElement } from 'happy-dom-without-node'

export interface SandboxCanvas extends HTMLElement {
  __canvasId?: number
  readonly __offscreenCanvas?: OffscreenCanvas
  getContext: OffscreenCanvas['getContext']
  height: number
  width: number
}
