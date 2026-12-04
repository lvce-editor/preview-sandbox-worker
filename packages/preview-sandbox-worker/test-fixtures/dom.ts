/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types -- tests interact with live DOM nodes */
import type { Document, Element } from 'happy-dom-without-node'

export const getElement = <T extends Element = Element>(document: Document, selector: string): T => {
  const element = document.querySelector(selector)
  if (!element) {
    throw new Error(`Fixture element not found: ${selector}`)
  }
  return element as T
}
