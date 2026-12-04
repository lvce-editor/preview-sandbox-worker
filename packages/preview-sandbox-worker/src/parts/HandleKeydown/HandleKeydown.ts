import * as DispatchKeydownEvent from '../DispatchKeydownEvent/DispatchKeydownEvent.ts'
import * as HappyDomState from '../HappyDomState/HappyDomState.ts'

const handleKeydownLocal = (uid: number, hdId: string, key: string, code: string): void => {
  const happyDomInstance = HappyDomState.get(uid)
  if (!happyDomInstance) {
    return
  }

  const { document, elementMap, window } = happyDomInstance
  const element = hdId ? elementMap[hdId] : document
  if (!element) {
    return
  }

  DispatchKeydownEvent.dispatchKeydownEvent(element, window, key, code)
}

export const handleKeydown = (uid: number, hdId: string, key: string, code: string): void => {
  return handleKeydownLocal(uid, hdId, key, code)
}
