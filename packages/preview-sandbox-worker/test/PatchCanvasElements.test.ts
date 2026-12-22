import type { Event } from 'happy-dom-without-node'
import { afterEach, beforeAll, expect, test } from '@jest/globals'
import { PreviewWorker, RendererWorker } from '@lvce-editor/rpc-registry'
/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types */
import { Window } from 'happy-dom-without-node'
import type { SandboxCanvas } from '../test-fixtures/SandboxCanvas.ts'
import * as CanvasState from '../src/parts/CanvasState/CanvasState.ts'
import * as GeometryState from '../src/parts/GeometryState/GeometryState.ts'
import { executeCallback } from '../src/parts/GetOffscreenCanvas/GetOffscreenCanvas.ts'
import * as PatchCanvasElements from '../src/parts/PatchCanvasElements/PatchCanvasElements.ts'
import { getElement } from '../test-fixtures/dom.ts'

// OffscreenCanvas is a Web Worker API not available in Node.js
// Provide a minimal mock for testing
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
      arc: (): void => {},
      beginPath: (): void => {},
      clearRect: (): void => {},
      closePath: (): void => {},
      fill: (): void => {},
      fillRect: (): void => {},
      fillStyle: '',
      fillText: (): void => {},
      font: '',
      lineTo: (): void => {},
      moveTo: (): void => {},
      stroke: (): void => {},
      strokeStyle: '',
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

beforeAll(() => {
  if (!('OffscreenCanvas' in globalThis)) {
    Object.assign(globalThis, { OffscreenCanvas: MockOffscreenCanvas })
  }
})

afterEach(() => {
  CanvasState.clear()
  GeometryState.clear()
})

test.skip('patchCanvasElements should do nothing when no canvas elements exist', async () => {
  const { document } = new Window({ url: 'https://localhost:3000' })
  document.documentElement.innerHTML = '<body><div>hello</div></body>'
  await PatchCanvasElements.patchCanvasElements(document, 1)
  expect(CanvasState.get(1)).toBeUndefined()
})

test.skip('patchCanvasElements should create OffscreenCanvas for canvas element', async () => {
  const { document } = new Window({ url: 'https://localhost:3000' })
  document.documentElement.innerHTML = '<body><canvas id="game" width="320" height="480"></canvas></body>'
  const mockOffscreenCanvas = new MockOffscreenCanvas(320, 480)
  using _mockRpc = RendererWorker.registerMockRpc({
    'OffscreenCanvas.createForPreview': (id: number) => {
      executeCallback(id, mockOffscreenCanvas as unknown as OffscreenCanvas, 1)
    },
  })
  await PatchCanvasElements.patchCanvasElements(document, 1)
  const state = CanvasState.get(1)
  expect(state).toBeDefined()
  expect(state?.instances.length).toBe(1)
  expect(state?.instances[0].offscreenCanvas).toBe(mockOffscreenCanvas)
})

test.skip('patchCanvasElements should make getContext return a real 2d context', async () => {
  const { document } = new Window({ url: 'https://localhost:3000' })
  document.documentElement.innerHTML = '<body><canvas id="game" width="320" height="480"></canvas></body>'
  const mockOffscreenCanvas = new MockOffscreenCanvas(320, 480)
  using _mockRpc = RendererWorker.registerMockRpc({
    'OffscreenCanvas.createForPreview': (id: number) => {
      executeCallback(id, mockOffscreenCanvas as unknown as OffscreenCanvas, 1)
    },
  })
  await PatchCanvasElements.patchCanvasElements(document, 1)
  const canvas = getElement<SandboxCanvas>(document, 'canvas')
  const ctx = canvas.getContext('2d')!
  expect(ctx).toBeDefined()
  expect(typeof ctx.fillRect).toBe('function')
  expect(typeof ctx.clearRect).toBe('function')
  expect(typeof ctx.arc).toBe('function')
  expect(typeof ctx.beginPath).toBe('function')
  expect(typeof ctx.fillText).toBe('function')
})

test.skip('patchCanvasElements should return undefined for non-2d context', async () => {
  const { document } = new Window({ url: 'https://localhost:3000' })
  document.documentElement.innerHTML = '<body><canvas id="game" width="320" height="480"></canvas></body>'
  const mockOffscreenCanvas = new MockOffscreenCanvas(320, 480)
  using _mockRpc = RendererWorker.registerMockRpc({
    'OffscreenCanvas.createForPreview': (id: number) => {
      executeCallback(id, mockOffscreenCanvas as unknown as OffscreenCanvas, 1)
    },
  })
  await PatchCanvasElements.patchCanvasElements(document, 1)
  const canvas = getElement<SandboxCanvas>(document, 'canvas')
  const ctx = canvas.getContext('webgl')
  expect(ctx).toBeUndefined()
})

test.skip('patchCanvasElements should handle multiple canvas elements', async () => {
  const { document } = new Window({ url: 'https://localhost:3000' })
  document.documentElement.innerHTML = '<body><canvas width="100" height="100"></canvas><canvas width="200" height="200"></canvas></body>'
  const mockOffscreenCanvas1 = new MockOffscreenCanvas(100, 100)
  const mockOffscreenCanvas2 = new MockOffscreenCanvas(200, 200)
  const canvases = [mockOffscreenCanvas1, mockOffscreenCanvas2]
  let callIndex = 0
  using _mockRpc = RendererWorker.registerMockRpc({
    'OffscreenCanvas.createForPreview': (id: number) => {
      executeCallback(id, canvases[callIndex] as unknown as OffscreenCanvas, callIndex)
      callIndex++
    },
  })
  await PatchCanvasElements.patchCanvasElements(document, 1)
  const state = CanvasState.get(1)
  expect(state?.instances.length).toBe(2)
  expect(state?.instances[0].offscreenCanvas).toBe(mockOffscreenCanvas1)
  expect(state?.instances[1].offscreenCanvas).toBe(mockOffscreenCanvas2)
})

test.skip('patchCanvasElements should set __canvasId on canvas elements', async () => {
  const { document } = new Window({ url: 'https://localhost:3000' })
  document.documentElement.innerHTML = '<body><canvas width="100" height="100"></canvas></body>'
  const mockOffscreenCanvas = new MockOffscreenCanvas(100, 100)
  using _mockRpc = RendererWorker.registerMockRpc({
    'OffscreenCanvas.createForPreview': (id: number) => {
      executeCallback(id, mockOffscreenCanvas as unknown as OffscreenCanvas, 42)
    },
  })
  await PatchCanvasElements.patchCanvasElements(document, 1)
  const canvas = getElement<SandboxCanvas>(document, 'canvas')
  expect(canvas.__canvasId).toBeDefined()
  expect(typeof canvas.__canvasId).toBe('number')
})
test.skip('patchCanvasElements should allow width/height property changes', async () => {
  const { document } = new Window({ url: 'https://localhost:3000' })
  document.documentElement.innerHTML = '<body><canvas width="100" height="100"></canvas></body>'
  const mockOffscreenCanvas1 = new MockOffscreenCanvas(100, 100)
  const mockOffscreenCanvas2 = new MockOffscreenCanvas(200, 150)
  let callCount = 0
  using _mockRpc = RendererWorker.registerMockRpc({
    'OffscreenCanvas.createForPreview': (id: number) => {
      callCount++
      const canvas = callCount === 1 ? mockOffscreenCanvas1 : mockOffscreenCanvas2
      executeCallback(id, canvas as unknown as OffscreenCanvas, callCount)
    },
  })
  await PatchCanvasElements.patchCanvasElements(document, 1)
  const canvas = getElement<SandboxCanvas>(document, 'canvas')
  const initialWidth = canvas.width
  const initialHeight = canvas.height
  expect(initialWidth).toBe(100)
  expect(initialHeight).toBe(100)

  // Change width and height properties
  canvas.width = 200
  canvas.height = 150

  // Verify the properties were updated
  expect(canvas.width).toBe(200)
  expect(canvas.height).toBe(150)
})

test.skip('patchCanvasElements callback should be called on dimension changes', async () => {
  const window = new Window({ url: 'https://localhost:3000' })
  const { document } = window
  document.documentElement.innerHTML = '<body><canvas width="100" height="100"></canvas></body>'
  const mockOffscreenCanvas = new MockOffscreenCanvas(100, 100)
  const changes: Array<{ width: number; height: number }> = []

  using _mockRpc = RendererWorker.registerMockRpc({
    'OffscreenCanvas.createForPreview': (id: number) => {
      executeCallback(id, mockOffscreenCanvas as unknown as OffscreenCanvas, 1)
    },
  })

  // The skipped test retains the legacy canvas resize callback it documents.
  const patchLegacyCanvas = PatchCanvasElements.patchCanvasElements as unknown as (
    document: Parameters<typeof PatchCanvasElements.patchCanvasElements>[0],
    uid: number,
    onResize: (element: SandboxCanvas, width: number, height: number) => Promise<void>,
  ) => Promise<void>
  await patchLegacyCanvas(document, 1, async (_element, width, height) => {
    changes.push({ height, width })
  })

  const canvas = getElement<SandboxCanvas>(document, 'canvas')

  // Change width first
  canvas.width = 200

  // Wait for the async callback to complete
  await window.happyDOM.waitUntilComplete()

  // Change height
  canvas.height = 150

  // Give async operations time to complete
  await window.happyDOM.waitUntilComplete()

  // Callback should have been called at least once
  expect(changes.length).toBeGreaterThan(0)
  // Last change should be width=200, height=150
  expect(changes.at(-1)).toStrictEqual({ height: 150, width: 200 })
})

test.skip('patchCanvasElements should set data-id attribute on canvas elements', async () => {
  const { document } = new Window({ url: 'https://localhost:3000' })
  document.documentElement.innerHTML = '<body><canvas width="100" height="100"></canvas></body>'
  const mockOffscreenCanvas = new MockOffscreenCanvas(100, 100)

  using _mockRpc = RendererWorker.registerMockRpc({
    'OffscreenCanvas.createForPreview': (id: number) => {
      executeCallback(id, mockOffscreenCanvas as unknown as OffscreenCanvas, 1)
    },
  })

  await PatchCanvasElements.patchCanvasElements(document, 1)
  const canvas = getElement<SandboxCanvas>(document, 'canvas')
  expect(canvas.dataset.id).toBeDefined()
  expect(canvas.dataset.id).toBe(String(canvas.__canvasId))
})

test.skip('patchCanvasElements callback should include cssRule parameter on dimension changes', async () => {
  const window = new Window({ url: 'https://localhost:3000' })
  const { document } = window
  document.documentElement.innerHTML = '<body><canvas width="100" height="100"></canvas></body>'
  const mockOffscreenCanvas = new MockOffscreenCanvas(100, 100)
  const changes: Array<{ width: number; height: number; cssRule?: string }> = []

  using _mockRpc = RendererWorker.registerMockRpc({
    'OffscreenCanvas.createForPreview': (id: number) => {
      executeCallback(id, mockOffscreenCanvas as unknown as OffscreenCanvas, 1)
    },
  })

  // The skipped test retains the legacy canvas resize callback it documents.
  const patchLegacyCanvas = PatchCanvasElements.patchCanvasElements as unknown as (
    document: Parameters<typeof PatchCanvasElements.patchCanvasElements>[0],
    uid: number,
    onResize: (element: SandboxCanvas, width: number, height: number, cssRule: string) => Promise<void>,
  ) => Promise<void>
  await patchLegacyCanvas(document, 1, async (_element, width, height, cssRule) => {
    changes.push({ cssRule, height, width })
  })

  const canvas = getElement<SandboxCanvas>(document, 'canvas')
  const dataUid = canvas.dataset.id

  // Change width
  canvas.width = 200

  // Wait for the async callback to complete
  await window.happyDOM.waitUntilComplete()

  // The callback should have been called with a CSS rule
  const lastChange = changes.at(-1)
  expect(changes.length).toBeGreaterThan(0)
  expect(lastChange).toBeDefined()
  expect(lastChange?.cssRule).toBeDefined()
  expect(lastChange?.cssRule).toContain(`[data-id="${dataUid}"]`)
  expect(lastChange?.cssRule).toContain('width: 200px')
})

test('patchCanvasElements should provide getBoundingClientRect based on canvas dimensions', async () => {
  const { document } = new Window({ url: 'https://localhost:3000' })
  document.documentElement.innerHTML = '<body><canvas id="game" width="320" height="180"></canvas></body>'
  const mockOffscreenCanvas = new MockOffscreenCanvas(320, 180)

  using _mockRpc = PreviewWorker.registerMockRpc({
    'Preview.createOffscreenCanvas': (_uid: number, id: number) => {
      executeCallback(id, mockOffscreenCanvas as unknown as OffscreenCanvas, 1)
    },
  })

  await PatchCanvasElements.patchCanvasElements(document, 1)
  const canvas = getElement<SandboxCanvas>(document, '#game')
  const rect = canvas.getBoundingClientRect()

  expect(rect.left).toBe(0)
  expect(rect.top).toBe(0)
  expect(rect.width).toBe(320)
  expect(rect.height).toBe(180)
  expect(rect.right).toBe(320)
  expect(rect.bottom).toBe(180)
})

test('patchCanvasElement should support pointer capture on offscreen canvases', () => {
  const window = new Window({ url: 'https://localhost:3000' })
  const canvas = window.document.createElement('canvas')
  const offscreenCanvas = new MockOffscreenCanvas(100, 100) as unknown as OffscreenCanvas
  PatchCanvasElements.patchCanvasElement(canvas, 1, { canvasId: 1, offscreenCanvas })
  const patchedCanvas = canvas as unknown as {
    releasePointerCapture: (pointerId: number) => void
    setPointerCapture: (pointerId: number) => void
  }

  expect(() => patchedCanvas.setPointerCapture(1)).not.toThrow()
  expect(() => patchedCanvas.releasePointerCapture(1)).not.toThrow()
})

test('patchCanvasElements should prefer geometry snapshot values when available', async () => {
  const uid = 1
  const { document } = new Window({ url: 'https://localhost:3000' })
  document.documentElement.innerHTML = '<body><canvas id="game" width="320" height="180"></canvas></body>'
  const mockOffscreenCanvas = new MockOffscreenCanvas(320, 180)

  GeometryState.setGeometryBuffer(uid, GeometryState.createGeometryBuffer(16))
  GeometryState.setRect(uid, '7', {
    bottom: 127,
    height: 80,
    left: 11,
    right: 111,
    top: 47,
    width: 100,
    x: 11,
    y: 47,
  })

  using _mockRpc = PreviewWorker.registerMockRpc({
    'Preview.createOffscreenCanvas': (_previewUid: number, id: number) => {
      executeCallback(id, mockOffscreenCanvas as unknown as OffscreenCanvas, 7)
    },
  })

  await PatchCanvasElements.patchCanvasElements(document, uid)
  const canvas = getElement<SandboxCanvas>(document, '#game')
  const rect = canvas.getBoundingClientRect()

  expect(rect.left).toBe(11)
  expect(rect.top).toBe(47)
  expect(rect.width).toBe(100)
  expect(rect.height).toBe(80)
  expect(rect.right).toBe(111)
  expect(rect.bottom).toBe(127)
})
