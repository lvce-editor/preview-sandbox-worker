import type { HTMLInputElement, HTMLElement } from 'happy-dom-without-node'
import { afterEach, expect, test } from '@jest/globals'
import { Window } from 'happy-dom-without-node'
import * as HandleChange from '../src/parts/HandleChange/HandleChange.ts'
import * as HandleInput from '../src/parts/HandleInput/HandleInput.ts'
import * as HappyDomState from '../src/parts/HappyDomState/HappyDomState.ts'
import { getElement } from '../test-fixtures/dom.ts'

afterEach(() => {
  HappyDomState.clear()
})

test('handleChange updates a color input and runs its change listener', async () => {
  const uid = 1
  const window = new Window({ url: 'https://localhost:3000' })
  const { document } = window
  document.body.innerHTML = '<h1 id="text">Hello World</h1><input id="colorPicker" type="color" value="#ff0000">'
  const text = getElement<HTMLElement>(document, '#text')
  const colorPicker = getElement<HTMLInputElement>(document, '#colorPicker')
  colorPicker.addEventListener('change', (event: { readonly target: unknown }) => {
    text.style.color = (event.target as HTMLInputElement).value
  })
  HappyDomState.set(uid, {
    document,
    elementMap: { 1: colorPicker },
    window,
  })

  HandleChange.handleChange(uid, '1', '#00ff00')

  expect(colorPicker.value).toBe('#00ff00')
  expect(text.style.color).toBe('#00ff00')
})

test('handleInput keeps the target available for repeated change events', async () => {
  const uid = 1
  const window = new Window({ url: 'https://localhost:3000' })
  const { document } = window
  document.body.innerHTML = '<input id="colorPicker" type="text">'
  const input = getElement<HTMLInputElement>(document, '#colorPicker')
  const values: string[] = []
  input.onchange = (event: { readonly target: unknown }): void => {
    values.push((event.target as HTMLInputElement).value)
  }
  HappyDomState.set(uid, {
    document,
    elementMap: { 1: input },
    window,
  })

  HandleInput.handleInput(uid, '1', 'red')
  HandleChange.handleChange(uid, '1', 'red')
  HandleInput.handleInput(uid, '1', 'blue')
  HandleChange.handleChange(uid, '1', 'blue')

  expect(values).toStrictEqual(['red', 'blue'])
})

test('handleChange invokes property and registered listeners once', async () => {
  const uid = 1
  const window = new Window({ url: 'https://localhost:3000' })
  const { document } = window
  document.body.innerHTML = '<input id="textInput" type="text">'
  const input = getElement<HTMLInputElement>(document, '#textInput')
  const values: string[] = []
  input.onchange = (event: { readonly target: unknown }): void => {
    values.push(`property:${(event.target as HTMLInputElement).value}`)
  }
  input.addEventListener('change', (event: { readonly target: unknown }): void => {
    values.push(`listener:${(event.target as HTMLInputElement).value}`)
  })
  HappyDomState.set(uid, {
    document,
    elementMap: { 1: input },
    window,
  })

  HandleChange.handleChange(uid, '1', 'red')

  expect(values).toStrictEqual(['property:red', 'listener:red'])
})
