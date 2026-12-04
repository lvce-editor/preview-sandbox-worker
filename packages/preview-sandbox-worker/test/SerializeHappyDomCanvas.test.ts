import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/constants'
import { Window } from 'happy-dom-without-node'
import type { SandboxCanvas } from '../test-fixtures/SandboxCanvas.ts'
import * as SerializeHappyDom from '../src/parts/SerializeHappyDom/SerializeHappyDom.ts'
import { getElement } from '../test-fixtures/dom.ts'

test('serialize should serialize canvas element with Canvas type when no __canvasId', () => {
  const { document } = new Window({ url: 'https://localhost:3000' })
  document.documentElement.innerHTML = '<body><canvas id="game" width="320" height="480"></canvas></body>'
  const elementMap = Object.create(null)
  const result = SerializeHappyDom.serialize(document, elementMap)
  const canvasNode = result.dom.find((node: VirtualDomNode) => node.type === VirtualDomElements.Canvas)
  expect(canvasNode).toBeDefined()
  expect(canvasNode!.width).toBe('320')
  expect(canvasNode!.height).toBe('480')
  expect(canvasNode!.id).toBe('game')
})

test('serialize should emit Reference node for canvas element with __canvasId', () => {
  const { document } = new Window({ url: 'https://localhost:3000' })
  document.documentElement.innerHTML = '<body><canvas id="game" width="320" height="480"></canvas></body>'
  const canvas = getElement<SandboxCanvas>(document, 'canvas')
  canvas.__canvasId = 42
  const elementMap = Object.create(null)
  const result = SerializeHappyDom.serialize(document, elementMap)
  const refNode = result.dom.find((node) => node.type === VirtualDomElements.Reference)
  expect(refNode).toBeDefined()
  expect(refNode!.uid).toBe(42)
  expect(refNode!.childCount).toBe(0)
  expect(refNode!.id).toBe('game')
})

test('serialize should not emit Canvas node when __canvasId is set', () => {
  const { document } = new Window({ url: 'https://localhost:3000' })
  document.documentElement.innerHTML = '<body><canvas id="game" width="320" height="480"></canvas></body>'
  const canvas = getElement<SandboxCanvas>(document, 'canvas')
  canvas.__canvasId = 1
  const elementMap = Object.create(null)
  const result = SerializeHappyDom.serialize(document, elementMap)
  const canvasNode = result.dom.find((node) => node.type === VirtualDomElements.Canvas)
  expect(canvasNode).toBeUndefined()
})

test('serialize should assign data-id to canvas element for event tracking', () => {
  const { document } = new Window({ url: 'https://localhost:3000' })
  document.documentElement.innerHTML = '<body><canvas id="game" width="320" height="480"></canvas></body>'
  const elementMap = Object.create(null)
  const result = SerializeHappyDom.serialize(document, elementMap)
  const canvasNode = result.dom.find((node) => node.type === VirtualDomElements.Canvas)
  expect(canvasNode!['data-id']).toBeDefined()
})
