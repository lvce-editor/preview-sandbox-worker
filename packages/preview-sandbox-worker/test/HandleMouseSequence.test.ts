import type { HTMLElement } from 'happy-dom-without-node'
import { afterEach, expect, test } from '@jest/globals'
import { Window } from 'happy-dom-without-node'
import * as HandleClick from '../src/parts/HandleClick/HandleClick.ts'
import * as HandleMousedown from '../src/parts/HandleMousedown/HandleMousedown.ts'
import * as HandleMousemove from '../src/parts/HandleMousemove/HandleMousemove.ts'
import * as HandleMouseup from '../src/parts/HandleMouseup/HandleMouseup.ts'
import * as HappyDomState from '../src/parts/HappyDomState/HappyDomState.ts'
import * as SerializeHappyDom from '../src/parts/SerializeHappyDom/SerializeHappyDom.ts'
import { getElement } from '../test-fixtures/dom.ts'

interface CoordinatesEvent {
  readonly clientX: number
  readonly clientY: number
}

afterEach(() => {
  HappyDomState.clear()
})

test('mouse down/move/up should not break follow-up click dispatch', async () => {
  const uid = 1
  const window = new Window({ url: 'https://localhost:3000' })
  const { document } = window
  document.body.innerHTML = '<button id="btn">Click</button>'
  const button = getElement<HTMLElement>(document, '#btn')
  if (!button) {
    throw new Error('expected button element to exist')
  }

  const elementMap = Object.create(null)
  SerializeHappyDom.serialize(document, elementMap)
  const hdId = Object.keys(elementMap).find((id) => {
    return elementMap[id] === button
  })

  expect(hdId).toBeDefined()
  if (!hdId) {
    throw new Error('expected button to have serialized hdId')
  }

  HappyDomState.set(uid, {
    document,
    elementMap,
    window,
  })

  let clicked = false
  button.addEventListener('click', (_event: unknown) => {
    clicked = true
  })

  HandleMousedown.handleMousedown(uid, hdId, 10, 10)
  HandleMousemove.handleMousemove(uid, hdId, 11, 11, 0, 0)
  HandleMouseup.handleMouseup(uid, hdId, 11, 11)
  HandleClick.handleClick(uid, hdId, 11, 11)

  expect(clicked).toBe(true)
})

test('click should not clear element targeting for later mouse events', async () => {
  const uid = 1
  const window = new Window({ url: 'https://localhost:3000' })
  const { document } = window
  document.body.innerHTML = '<button id="btn">Click</button>'
  const button = getElement<HTMLElement>(document, '#btn')
  if (!button) {
    throw new Error('expected button element to exist')
  }

  const elementMap = Object.create(null)
  SerializeHappyDom.serialize(document, elementMap)
  const hdId = Object.keys(elementMap).find((id) => {
    return elementMap[id] === button
  })

  expect(hdId).toBeDefined()
  if (!hdId) {
    throw new Error('expected button to have serialized hdId')
  }

  HappyDomState.set(uid, {
    document,
    elementMap,
    window,
  })

  const receivedEvents: string[] = []
  button.addEventListener('click', () => {
    receivedEvents.push('click')
  })
  button.addEventListener('mousemove', () => {
    receivedEvents.push('mousemove')
  })

  HandleClick.handleClick(uid, hdId, 11, 11)
  HandleMousemove.handleMousemove(uid, hdId, 12, 12, 0, 0)

  expect(receivedEvents).toEqual(['click', 'mousemove'])
})

test('click should normalize coordinates using preview offsets', async () => {
  const uid = 1
  const window = new Window({ url: 'https://localhost:3000' })
  const { document } = window
  document.body.innerHTML = '<button id="btn">Click</button>'
  const button = getElement<HTMLElement>(document, '#btn')
  if (!button) {
    throw new Error('expected button element to exist')
  }

  const elementMap = Object.create(null)
  SerializeHappyDom.serialize(document, elementMap)
  const hdId = Object.keys(elementMap).find((id) => {
    return elementMap[id] === button
  })

  expect(hdId).toBeDefined()
  if (!hdId) {
    throw new Error('expected button to have serialized hdId')
  }

  HappyDomState.set(uid, {
    document,
    elementMap,
    window,
  })

  let receivedCoordinates: { clientX: number; clientY: number } | undefined
  // eslint-disable-next-line @typescript-eslint/prefer-readonly-parameter-types
  button.addEventListener('click', (event) => {
    const mouseEvent = event as unknown as CoordinatesEvent
    receivedCoordinates = {
      clientX: mouseEvent.clientX,
      clientY: mouseEvent.clientY,
    }
  })

  HandleClick.handleClick(uid, hdId, 31, 45, 20, 30)

  expect(receivedCoordinates).toEqual({
    clientX: 11,
    clientY: 15,
  })
})
