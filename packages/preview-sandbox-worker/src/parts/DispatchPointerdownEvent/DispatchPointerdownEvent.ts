/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types -- dispatches events on live DOM objects */
import type { Element, Window } from 'happy-dom-without-node'
import * as DispatchEvent from '../DispatchEvent/DispatchEvent.ts'

export const dispatchPointerdownEvent = (element: Element, window: Window, clientX: number = 0, clientY: number = 0, button: number = 0): void => {
  const PointerEventConstructor = window.PointerEvent || window.MouseEvent
  const buttons = [1, 4, 2, 8, 16][button] || 0
  const pointerdownEvent = new PointerEventConstructor('pointerdown', {
    bubbles: true,
    button,
    buttons,
    clientX,
    clientY,
    isPrimary: true,
    pointerId: 1,
    pointerType: 'mouse',
  })
  DispatchEvent.dispatchEvent(element, pointerdownEvent)
}
