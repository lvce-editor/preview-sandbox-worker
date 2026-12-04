import * as DispatchMousedownEvent from '../DispatchMousedownEvent/DispatchMousedownEvent.ts'
import * as HappyDomState from '../HappyDomState/HappyDomState.ts'

const handleMousedownLocal = (uid: number, hdId: string, clientX: number, clientY: number): void => {
  const happyDomInstance = HappyDomState.get(uid)
  if (!happyDomInstance) {
    return
  }
  const element = happyDomInstance.elementMap[hdId]
  if (!element) {
    return
  }

  DispatchMousedownEvent.dispatchMousedownEvent(element, happyDomInstance.window, clientX, clientY)
}

export const handleMousedown = (uid: number, hdId: string, clientX: number, clientY: number): void => {
  return handleMousedownLocal(uid, hdId, clientX, clientY)
}
