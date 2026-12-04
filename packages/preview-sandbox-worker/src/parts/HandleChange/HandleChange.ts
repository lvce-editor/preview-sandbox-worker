import type { HTMLInputElement } from 'happy-dom-without-node'
import * as DispatchChangeEvent from '../DispatchChangeEvent/DispatchChangeEvent.ts'
import * as HappyDomState from '../HappyDomState/HappyDomState.ts'

const handleChangeLocal = (uid: number, hdId: string, value: string): void => {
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
  DispatchChangeEvent.dispatchChangeEvent(element, happyDomInstance.window)
}

export const handleChange = (uid: number, hdId: string, value: string): void => {
  return handleChangeLocal(uid, hdId, value)
}
