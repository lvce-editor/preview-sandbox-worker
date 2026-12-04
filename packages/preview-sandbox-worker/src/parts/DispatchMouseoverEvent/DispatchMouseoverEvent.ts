/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types -- dispatches events on live DOM objects */
import type { Element, Window } from 'happy-dom-without-node'
import * as DispatchEvent from '../DispatchEvent/DispatchEvent.ts'

export const dispatchMouseoverEvent = (element: Element, window: Window, clientX: number = 0, clientY: number = 0): void => {
  const mouseoverEvent = new window.MouseEvent('mouseover', { bubbles: true, clientX, clientY })
  DispatchEvent.dispatchEvent(element, mouseoverEvent)
}
