/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types */
import type { Document, Element, HTMLElement } from 'happy-dom-without-node'
import * as CanvasState from '../CanvasState/CanvasState.ts'
import { createCanvasFrameSink } from '../CreateCanvasFrameSink/CreateCanvasFrameSink.ts'
import * as GeometryState from '../GeometryState/GeometryState.ts'
import { getOffscreenCanvas } from '../GetOffscreenCanvas/GetOffscreenCanvas.ts'
import { toNumber } from '../ToNumber/ToNumber.ts'

interface PatchedCanvas extends HTMLElement {
  __canvasId?: number
  __offscreenCanvas?: OffscreenCanvas
  getContext?: (contextType: string, options?: unknown) => OffscreenRenderingContext | null
  hasPointerCapture?: () => boolean
  height: number
  releasePointerCapture?: () => void
  setPointerCapture?: () => void
  width: number
}

interface CanvasCanvasDimensions {
  readonly height: number
  readonly width: number
}

interface CanvasReservation {
  readonly canvasId: number
  readonly offscreenCanvas: OffscreenCanvas
  readonly presentationPort?: MessagePort
}

interface CanvasBoundingClientRect {
  readonly bottom: number
  readonly height: number
  readonly left: number
  readonly right: number
  readonly toJSON: () => CanvasBoundingClientRectJson
  readonly top: number
  readonly width: number
  readonly x: number
  readonly y: number
}

interface CanvasBoundingClientRectJson {
  readonly bottom: number
  readonly height: number
  readonly left: number
  readonly right: number
  readonly top: number
  readonly width: number
  readonly x: number
  readonly y: number
}

const toCanvasRect = (rect: CanvasBoundingClientRectJson): CanvasBoundingClientRect => {
  return {
    ...rect,
    toJSON: (): CanvasBoundingClientRectJson => rect,
  }
}

const reflectCanvasDimensionAttribute = (element: Element, name: 'width' | 'height', value: number): void => {
  element.setAttribute(name, String(value))
}

const getCanvasDimensions = (element: Element): CanvasCanvasDimensions => {
  return {
    height: toNumber(element.getAttribute('height') || 300),
    width: toNumber(element.getAttribute('width') || 300),
  }
}

export const patchCanvasElement = (canvas: Element, uid: number, reservation: CanvasReservation): void => {
  const element = canvas as PatchedCanvas
  const { height, width } = getCanvasDimensions(element)
  const { canvasId, offscreenCanvas, presentationPort } = reservation
  const frameSink = presentationPort ? createCanvasFrameSink(offscreenCanvas, presentationPort) : undefined
  element.width = width
  element.height = height
  const dataId = String(canvasId)
  element.__canvasId = canvasId
  element.__offscreenCanvas = offscreenCanvas
  element.dataset.id = dataId
  let webglContext: WebGLRenderingContext | WebGL2RenderingContext | null = null
  element.getContext = (contextType: string, options?: unknown): OffscreenRenderingContext | null => {
    const context = offscreenCanvas.getContext(contextType as '2d', options)
    frameSink?.observeContext(context, contextType)
    if (context && (contextType === 'webgl' || contextType === 'webgl2')) {
      webglContext = context as unknown as WebGLRenderingContext | WebGL2RenderingContext | null
    }
    return context
  }
  element.setPointerCapture = (): void => {}
  element.releasePointerCapture = (): void => {}
  element.hasPointerCapture = (): boolean => false
  const dispose = (): void => {
    frameSink?.dispose()
    webglContext?.getExtension('WEBGL_lose_context')?.loseContext()
    webglContext = null
  }

  let widthValue = width
  Object.defineProperty(element, 'width', {
    configurable: true,
    enumerable: true,
    get: () => widthValue,
    set: (newWidth: number | string) => {
      widthValue = toNumber(newWidth)
      reflectCanvasDimensionAttribute(element, 'width', widthValue)
      offscreenCanvas.width = widthValue
    },
  })

  let heightValue = height
  Object.defineProperty(element, 'height', {
    configurable: true,
    enumerable: true,
    get: () => heightValue,
    set: (newHeight: number | string) => {
      heightValue = toNumber(newHeight)
      reflectCanvasDimensionAttribute(element, 'height', heightValue)
      offscreenCanvas.height = heightValue
    },
  })

  Object.defineProperty(element, 'clientWidth', {
    configurable: true,
    enumerable: true,
    get: () => widthValue,
  })

  Object.defineProperty(element, 'clientHeight', {
    configurable: true,
    enumerable: true,
    get: () => heightValue,
  })

  Object.defineProperty(element, 'offsetWidth', {
    configurable: true,
    enumerable: true,
    get: () => widthValue,
  })

  Object.defineProperty(element, 'offsetHeight', {
    configurable: true,
    enumerable: true,
    get: () => heightValue,
  })

  const geometry = element as unknown as { getBoundingClientRect: () => CanvasBoundingClientRect }
  geometry.getBoundingClientRect = (): CanvasBoundingClientRect => {
    const rect = GeometryState.getRect(uid, dataId)
    if (rect) {
      return toCanvasRect(rect)
    }
    return toCanvasRect({
      bottom: heightValue,
      height: heightValue,
      left: 0,
      right: widthValue,
      top: 0,
      width: widthValue,
      x: 0,
      y: 0,
    })
  }

  CanvasState.addInstance(uid, { dataId, dispose, element, offscreenCanvas })
}

const installCanvasCreationHooks = (document: Document, uid: number, reservations: CanvasReservation[]): void => {
  const originalCreateElement = document.createElement.bind(document)
  const originalCreateElementNS = document.createElementNS.bind(document)
  const patchCreatedElement = (element: Element, qualifiedName: string): Element => {
    if (qualifiedName.toLowerCase() !== 'canvas' || (element as PatchedCanvas).__canvasId !== undefined) {
      return element
    }
    const reservation = reservations.shift()
    if (reservation) {
      patchCanvasElement(element, uid, reservation)
    }
    return element
  }

  document.createElement = ((qualifiedName: string, options?: { is: string }): Element => {
    return patchCreatedElement(originalCreateElement(qualifiedName, options), qualifiedName)
  }) as typeof document.createElement

  document.createElementNS = (namespace: string, qualifiedName: string, options?: { is: string }): Element => {
    return patchCreatedElement(originalCreateElementNS(namespace, qualifiedName, options), qualifiedName)
  }
}

export const patchCanvasElements = async (document: Document, uid: number, dynamicCanvasCount: number = 0): Promise<void> => {
  CanvasState.remove(uid)
  CanvasState.set(uid, { animationFrameHandles: [], instances: [] })
  const canvasElements = document.querySelectorAll('canvas')
  for (let i = 0; i < canvasElements.length; i++) {
    const element = canvasElements[i]
    const { height, width } = getCanvasDimensions(element)
    const reservation = await getOffscreenCanvas(uid, width, height)
    patchCanvasElement(element, uid, reservation)
  }

  const reservations: CanvasReservation[] = []
  for (let i = 0; i < dynamicCanvasCount; i++) {
    reservations.push(await getOffscreenCanvas(uid, 300, 300))
  }
  installCanvasCreationHooks(document, uid, reservations)
}
