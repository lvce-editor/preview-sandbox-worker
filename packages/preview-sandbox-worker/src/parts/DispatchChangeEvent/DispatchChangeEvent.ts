/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types -- dispatches events on live DOM objects */
import type { Element, Window } from 'happy-dom-without-node'
import * as DispatchEvent from '../DispatchEvent/DispatchEvent.ts'

export const dispatchChangeEvent = (element: Element, window: Window): void => {
  const changeEvent = new window.Event('change', { bubbles: true })
  DispatchEvent.dispatchEvent(element, changeEvent)
}
