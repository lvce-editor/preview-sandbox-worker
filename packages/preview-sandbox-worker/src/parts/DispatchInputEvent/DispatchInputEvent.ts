/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types -- dispatches events on live DOM objects */
import type { Element, Window } from 'happy-dom-without-node'
import * as DispatchEvent from '../DispatchEvent/DispatchEvent.ts'

export const dispatchInputEvent = (element: Element, window: Window): void => {
  const inputEvent = new window.Event('input', { bubbles: true })
  DispatchEvent.dispatchEvent(element, inputEvent)
}
