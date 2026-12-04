import type { Event } from 'happy-dom-without-node'
import { expect, test } from '@jest/globals'
import { PreviewWorker } from '@lvce-editor/rpc-registry'
/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types */
import { Window } from 'happy-dom-without-node'
import type { SandboxCanvas } from '../test-fixtures/SandboxCanvas.ts'
import { executeCallback } from '../src/parts/GetOffscreenCanvas/GetOffscreenCanvas.ts'
import * as PatchCanvasElements from '../src/parts/PatchCanvasElements/PatchCanvasElements.ts'
import { getElement } from '../test-fixtures/dom.ts'

class MockOffscreenCanvas {
  width: number
  height: number
  readonly oncontextlost: ((this: unknown, ev: Readonly<Event>) => unknown) | null = null
  readonly oncontextrestored: ((this: unknown, ev: Readonly<Event>) => unknown) | null = null

  constructor(width: number, height: number) {
    this.width = width
    this.height = height
  }

  getContext(_type: string): unknown {
    return {
      fillRect: (): void => {},
    }
  }

  transferToImageBitmap(): unknown {
    return {}
  }

  async convertToBlob(): Promise<Blob> {
    return new Blob()
  }

  addEventListener(_type: string, _listener: unknown, _options?: Readonly<boolean | AddEventListenerOptions>): void {}

  removeEventListener(_type: string, _listener: unknown, _options?: Readonly<boolean | EventListenerOptions>): void {}

  dispatchEvent(_event: Readonly<Event>): boolean {
    return true
  }
}

test('patchCanvasElements should reflect width and height property changes to attributes', async () => {
  if (!('OffscreenCanvas' in globalThis)) {
    Object.assign(globalThis, { OffscreenCanvas: MockOffscreenCanvas })
  }

  const { document } = new Window({ url: 'https://localhost:3000' })
  document.documentElement.innerHTML = '<body><canvas id="game" width="200" height="150"></canvas></body>'
  const mockOffscreenCanvas = new MockOffscreenCanvas(200, 150)

  using _mockRpc = PreviewWorker.registerMockRpc({
    'Preview.createOffscreenCanvas': (_uid: number, id: number) => {
      executeCallback(id, mockOffscreenCanvas as unknown as OffscreenCanvas, 1)
    },
  })

  await PatchCanvasElements.patchCanvasElements(document, 1)
  const canvas = getElement<SandboxCanvas>(document, '#game')

  canvas.width = 400
  canvas.height = 300

  expect(canvas.getAttribute('width')).toBe('400')
  expect(canvas.getAttribute('height')).toBe('300')
})
