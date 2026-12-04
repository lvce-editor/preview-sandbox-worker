/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types -- dispatches events on live DOM objects */
import type { Element, Window } from 'happy-dom-without-node'
import * as DispatchEvent from '../DispatchEvent/DispatchEvent.ts'

export const dispatchWheelEvent = (element: Element, window: Window, deltaY: number = 0, ctrlKey: boolean = false): void => {
  const WheelEventConstructor = window.WheelEvent || window.MouseEvent
  const init = {
    bubbles: true,
    cancelable: true,
    ctrlKey,
    deltaY,
  }
  const wheelEvent = new WheelEventConstructor('wheel', init)
  Object.defineProperties(wheelEvent, {
    ctrlKey: { value: ctrlKey },
    deltaY: { value: deltaY },
  })
  DispatchEvent.dispatchEvent(element, wheelEvent)
}
