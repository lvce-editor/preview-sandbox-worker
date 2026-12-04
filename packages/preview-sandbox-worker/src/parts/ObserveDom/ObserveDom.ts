/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types */
/* eslint-disable @typescript-eslint/no-floating-promises */
import type { Document, MutationObserver, MutationRecord, Window } from 'happy-dom-without-node'
import { PreviewWorker } from '@lvce-editor/rpc-registry'
import * as GetParsedNodesChildNodeCount from '../GetParsedNodesChildNodeCount/GetParsedNodesChildNodeCount.ts'
import * as HappyDomState from '../HappyDomState/HappyDomState.ts'
import * as SerializeHappyDom from '../SerializeHappyDom/SerializeHappyDom.ts'

const observers: Map<number, MutationObserver> = new Map()

const isInternalMutation = (records: readonly MutationRecord[]): boolean => {
  return records.length > 0 && records.every((record) => record.type === 'attributes' && record.attributeName === 'data-id')
}

const handleMutations = async (uid: number): Promise<void> => {
  const happyDomInstance = HappyDomState.get(uid)
  if (!happyDomInstance) {
    return
  }

  const elementMap = Object.create(null)
  const serialized = SerializeHappyDom.serialize(happyDomInstance.document, elementMap)

  HappyDomState.set(uid, {
    document: happyDomInstance.document,
    elementMap,
    window: happyDomInstance.window,
  })

  GetParsedNodesChildNodeCount.getParsedNodesChildNodeCount(serialized.dom)

  try {
    await PreviewWorker.invoke('Preview.handleMutation', uid)
  } catch (error) {
    console.error(error)
    // ignore
  }
}

export const observe = (uid: number, document: Document, window: Window): void => {
  const existingObserver = observers.get(uid)
  if (existingObserver) {
    existingObserver.disconnect()
  }

  const observer = new window.MutationObserver((records) => {
    if (isInternalMutation(records)) {
      return
    }
    handleMutations(uid)
  })

  observer.observe(document.documentElement, {
    attributes: true,
    characterData: true,
    childList: true,
    subtree: true,
  })

  observers.set(uid, observer)
}

export const disconnect = (uid: number): void => {
  const observer = observers.get(uid)
  if (!observer) {
    return
  }

  observer.disconnect()
  observers.delete(uid)
}
