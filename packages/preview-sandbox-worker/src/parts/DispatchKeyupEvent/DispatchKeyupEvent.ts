/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types -- dispatches events on live DOM objects */
import type { Document, Element, Event, Window } from 'happy-dom-without-node'
import * as DispatchEvent from '../DispatchEvent/DispatchEvent.ts'
import * as GetKeyboardEventInit from '../GetKeyboardEventInit/GetKeyboardEventInit.ts'

const setLegacyKeyCode = (event: Event, keyCode: number): void => {
  Object.defineProperties(event, {
    keyCode: { value: keyCode },
    which: { value: keyCode },
  })
}

export const dispatchKeyupEvent = (element: Document | Element, window: Window, key: string, code: string | number): void => {
  const keyboardEventInit = GetKeyboardEventInit.getKeyboardEventInit(key, code)
  const keyupEvent = new window.KeyboardEvent('keyup', {
    bubbles: true,
    code: keyboardEventInit.code,
    key: keyboardEventInit.key,
  })
  setLegacyKeyCode(keyupEvent, keyboardEventInit.keyCode)
  DispatchEvent.dispatchEvent(element, keyupEvent)
}
