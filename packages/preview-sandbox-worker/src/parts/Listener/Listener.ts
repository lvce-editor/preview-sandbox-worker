import * as Assert from '../Assert/Assert.ts'
import * as Id from '../Id/Id.ts'
import * as Logger from '../Logger/Logger.ts'

type ListenerFunction = (...args: readonly unknown[]) => unknown

export const state: Record<number, ListenerFunction | undefined> = Object.create(null)

export const register = (listener: ListenerFunction): number => {
  const id = Id.create()
  state[id] = listener
  return id
}

export const execute = (id: number, ...args: readonly unknown[]): unknown => {
  Assert.number(id)
  const listener = state[id]
  if (!listener) {
    Logger.warn(`listener with id ${id} not found`)
    return
  }
  return listener(...args)
}

export const unregister = (id: number): void => {
  delete state[id]
}
