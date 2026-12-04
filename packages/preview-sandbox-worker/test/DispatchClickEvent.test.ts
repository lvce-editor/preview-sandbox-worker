import type { HTMLElement } from 'happy-dom-without-node'
import { expect, test } from '@jest/globals'
import { Window } from 'happy-dom-without-node'
import * as DispatchClickEvent from '../src/parts/DispatchClickEvent/DispatchClickEvent.ts'
import { getElement } from '../test-fixtures/dom.ts'

const createWindow = (): Window => {
  return new Window({ url: 'https://localhost:3000' })
}

test('dispatchClickEvent fires addEventListener listener', () => {
  const window = createWindow()
  const { document } = window
  document.body.innerHTML = '<button id="btn">Click</button>'
  const button = getElement<HTMLElement>(document, '#btn')
  let clicked = false
  button.addEventListener('click', () => {
    clicked = true
  })
  DispatchClickEvent.dispatchClickEvent(button, window)
  expect(clicked).toBe(true)
})

test('dispatchClickEvent fires direct onclick handler', () => {
  const window = createWindow()
  const { document } = window
  document.body.innerHTML = '<button id="btn">Click</button>'
  const button = getElement<HTMLElement>(document, '#btn')
  let clicked = false
  button.onclick = (): void => {
    clicked = true
  }
  DispatchClickEvent.dispatchClickEvent(button, window)
  expect(clicked).toBe(true)
})

test('dispatchClickEvent fires both addEventListener and onclick', () => {
  const window = createWindow()
  const { document } = window
  document.body.innerHTML = '<button id="btn">Click</button>'
  const button = getElement<HTMLElement>(document, '#btn')
  const calls: string[] = []
  button.addEventListener('click', (): void => {
    calls.push('addEventListener')
  })
  button.onclick = (): void => {
    calls.push('onclick')
  }
  DispatchClickEvent.dispatchClickEvent(button, window)
  expect(calls).toContain('addEventListener')
  expect(calls).toContain('onclick')
})

test('dispatchClickEvent does not throw when element has no listeners', () => {
  const window = createWindow()
  const { document } = window
  document.body.innerHTML = '<button id="btn">Click</button>'
  const button = getElement<HTMLElement>(document, '#btn')
  expect(() => {
    DispatchClickEvent.dispatchClickEvent(button, window)
  }).not.toThrow()
})

test('dispatchClickEvent event bubbles to parent', () => {
  const window = createWindow()
  const { document } = window
  document.body.innerHTML = '<div id="parent"><button id="child">Click</button></div>'
  const parent = getElement<HTMLElement>(document, '#parent')
  const child = getElement<HTMLElement>(document, '#child')
  let bubbled = false
  parent.addEventListener('click', () => {
    bubbled = true
  })
  DispatchClickEvent.dispatchClickEvent(child, window)
  expect(bubbled).toBe(true)
})

test('dispatchClickEvent passes MouseEvent to onclick handler', () => {
  const window = createWindow()
  const { document } = window
  document.body.innerHTML = '<button id="btn">Click</button>'
  const button = getElement<HTMLElement>(document, '#btn')
  const received: { event?: { readonly type: string } } = {}
  button.onclick = (event: { readonly type: string }): void => {
    received.event = event
  }
  DispatchClickEvent.dispatchClickEvent(button, window)
  expect(received.event).toBeDefined()
  expect(received.event?.type).toBe('click')
})

test('dispatchClickEvent does not call onclick when it is not a function', () => {
  const window = createWindow()
  const { document } = window
  document.body.innerHTML = '<button id="btn">Click</button>'
  const button = getElement<HTMLElement>(document, '#btn')
  Object.assign(button, { onclick: 'not a function' })
  expect(() => {
    DispatchClickEvent.dispatchClickEvent(button, window)
  }).not.toThrow()
})
