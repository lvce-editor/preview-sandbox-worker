import type { HTMLInputElement, HTMLElement } from 'happy-dom-without-node'
import { expect, test } from '@jest/globals'
import { Window } from 'happy-dom-without-node'
import * as DispatchChangeEvent from '../src/parts/DispatchChangeEvent/DispatchChangeEvent.ts'
import { getElement } from '../test-fixtures/dom.ts'

test('dispatchChangeEvent fires a bubbling change event', () => {
  const window = new Window({ url: 'https://localhost:3000' })
  const { document } = window
  document.body.innerHTML = '<div id="parent"><input id="input" type="color" value="#ff0000"></div>'
  const parent = getElement<HTMLElement>(document, '#parent')
  const input = getElement<HTMLInputElement>(document, '#input')
  let receivedValue = ''
  parent.addEventListener('change', (event: { readonly target: unknown }) => {
    receivedValue = (event.target as HTMLInputElement).value
  })

  DispatchChangeEvent.dispatchChangeEvent(input, window)

  expect(receivedValue).toBe('#ff0000')
})
