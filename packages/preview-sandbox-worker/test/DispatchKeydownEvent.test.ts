import type { KeyboardEvent } from 'happy-dom-without-node'
import { expect, test } from '@jest/globals'
import { Window } from 'happy-dom-without-node'
import * as DispatchKeydownEvent from '../src/parts/DispatchKeydownEvent/DispatchKeydownEvent.ts'

const createWindow = (): Window => {
  return new Window({ url: 'https://localhost:3000' })
}

test('dispatchKeydownEvent normalizes numeric space codes for window listeners', () => {
  const window = createWindow()
  const { document } = window
  let started = false
  let jumps = 0

  window.addEventListener('keydown', (event: unknown) => {
    if (!started) {
      started = true
      return
    }
    if ((event as KeyboardEvent).code === 'Space') {
      jumps++
    }
  })

  DispatchKeydownEvent.dispatchKeydownEvent(document, window, 'a', 65)
  DispatchKeydownEvent.dispatchKeydownEvent(document, window, ' ', 32)

  expect(started).toBe(true)
  expect(jumps).toBe(1)
})

test('dispatchKeydownEvent keeps legacy numeric fields for compatibility', () => {
  const window = createWindow()
  const { document } = window
  const received: { event?: unknown } = {}

  window.addEventListener('keydown', (event: unknown) => {
    received.event = event
  })

  DispatchKeydownEvent.dispatchKeydownEvent(document, window, ' ', 32)

  expect(received.event).toMatchObject({ key: ' ' })
  expect(received.event).toMatchObject({ code: 'Space' })
  expect(received.event).toMatchObject({ keyCode: 32 })
  expect(received.event).toMatchObject({ which: 32 })
})

test('dispatchKeydownEvent ignores placeholder code strings', () => {
  const window = createWindow()
  const { document } = window
  const received: { event?: unknown } = {}

  window.addEventListener('keydown', (event: unknown) => {
    received.event = event
  })

  DispatchKeydownEvent.dispatchKeydownEvent(document, window, ' ', 'event.code')

  expect(received.event).toMatchObject({ key: ' ' })
  expect(received.event).toMatchObject({ code: 'Space' })
})

test('dispatchKeydownEvent derives code when it is missing', () => {
  const window = createWindow()
  const { document } = window
  const received: { event?: unknown } = {}

  window.addEventListener('keydown', (event: unknown) => {
    received.event = event
  })

  DispatchKeydownEvent.dispatchKeydownEvent(document, window, 'a', '')

  expect(received.event).toMatchObject({ key: 'a' })
  expect(received.event).toMatchObject({ code: 'KeyA' })
  expect(received.event).toMatchObject({ keyCode: 65 })
})
