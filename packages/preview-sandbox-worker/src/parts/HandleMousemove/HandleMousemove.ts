import * as DispatchMousemoveEvent from '../DispatchMousemoveEvent/DispatchMousemoveEvent.ts'
import * as HappyDomState from '../HappyDomState/HappyDomState.ts'

const handleMousemoveLocal = (uid: number, hdId: string, clientX: number, clientY: number, x: number, y: number): void => {
  const happyDomInstance = HappyDomState.get(uid)
  if (!happyDomInstance) {
    return
  }
  const element = happyDomInstance.elementMap[hdId]
  if (!element) {
    return
  }

  const adjustedClientX = clientX - x
  const adjustedClientY = clientY - y
  DispatchMousemoveEvent.dispatchMousemoveEvent(element, happyDomInstance.window, adjustedClientX, adjustedClientY)
}

export const handleMousemove = (uid: number, hdId: string, clientX: number, clientY: number, x: number, y: number): void => {
  return handleMousemoveLocal(uid, hdId, clientX, clientY, x, y)
}
