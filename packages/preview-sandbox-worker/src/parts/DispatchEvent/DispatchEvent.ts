/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types -- dispatches events on live DOM objects */
import type { Document, Element, Event } from 'happy-dom-without-node'

export const dispatchEvent = (element: Document | Element, event: Event): void => {
  element.dispatchEvent(event)

  // Happy DOM invokes property handlers from dispatchEvent. Only evaluate inline
  // string handlers here when they have not been converted to a property.
  const handlerName = `on${event.type}`
  const handler = (element as unknown as Record<string, unknown>)[handlerName]

  if (handler != null || !('getAttribute' in element)) {
    return
  }
  // Check for an inline HTML attribute that was not converted to a property.
  const attrValue = element.getAttribute(handlerName)
  const window = element.ownerDocument?.defaultView
  if (!attrValue || typeof attrValue !== 'string' || !window) {
    return
  }
  // Evaluate inline handlers in their window so page functions are in scope.
  // eslint-disable-next-line @typescript-eslint/no-implied-eval
  const fn = new Function('event', `with(this) { ${attrValue} }`)
  fn.call(window, event)
}
