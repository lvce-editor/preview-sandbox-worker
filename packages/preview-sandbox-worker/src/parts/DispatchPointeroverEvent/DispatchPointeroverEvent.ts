/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types -- dispatches events on live DOM objects */
import type { Element, Window } from 'happy-dom-without-node'
import * as DispatchEvent from '../DispatchEvent/DispatchEvent.ts'

export const dispatchPointeroverEvent = (element: Element, window: Window, clientX: number = 0, clientY: number = 0): void => {
  const PointerEventConstructor = window.PointerEvent || window.MouseEvent
  const pointeroverEvent = new PointerEventConstructor('pointerover', {
    bubbles: true,
    clientX,
    clientY,
    isPrimary: true,
    pointerId: 1,
    pointerType: 'mouse',
  })
  DispatchEvent.dispatchEvent(element, pointeroverEvent)
}
