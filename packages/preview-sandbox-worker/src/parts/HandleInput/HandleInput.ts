import type { HTMLInputElement } from 'happy-dom-without-node'
import * as DispatchInputEvent from '../DispatchInputEvent/DispatchInputEvent.ts'
import * as HappyDomState from '../HappyDomState/HappyDomState.ts'

const handleInputLocal = (uid: number, hdId: string, value: string): void => {
  const happyDomInstance = HappyDomState.get(uid)
  if (!happyDomInstance) {
    return
  }
  const element = happyDomInstance.elementMap[hdId]
  if (!element) {
    return
  }

  const input = element as HTMLInputElement
  input.value = value
  DispatchInputEvent.dispatchInputEvent(element, happyDomInstance.window)
}

export const handleInput = (uid: number, hdId: string, value: string): void => {
  return handleInputLocal(uid, hdId, value)
}
