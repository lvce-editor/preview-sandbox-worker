import * as Logger from '../Logger/Logger.ts'
import * as Preferences from '../Preferences/Preferences.ts'

const errorUids = new Set<number>()
const workerConsole: Console = globalThis.console

const isClearableError = (error: unknown): boolean => {
  if (typeof error !== 'object' || !error || !('name' in error)) {
    return false
  }
  return error.name === 'ReferenceError' || error.name === 'SyntaxError'
}

export const handle = async (uid: number, error: unknown): Promise<void> => {
  const hadClearableError = errorUids.delete(uid)
  if (error) {
    if (isClearableError(error)) {
      errorUids.add(uid)
    }
    return
  }
  if (!hadClearableError) {
    return
  }
  const enabled = await Preferences.get('preview.clearConsoleOnErrorResolved')
  if (enabled !== true) {
    return
  }

  workerConsole.clear()
  await Logger.clear()
}

export const clearAll = (): void => {
  errorUids.clear()
}
