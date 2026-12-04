import * as ClearConsoleOnErrorResolved from '../ClearConsoleOnErrorResolved/ClearConsoleOnErrorResolved.ts'
import * as Logger from '../Logger/Logger.ts'
import { updateContent } from '../UpdateContent/UpdateContent.ts'

export const loadContent = async (
  uid: number,
  width: number,
  height: number,
  content: string,
  scripts: readonly string[],
): Promise<{
  errorMessage: string
}> => {
  // Try to register to receive editor change notifications from the editor worker.
  // Use dynamic access and ignore errors so this is safe in environments where
  // the EditorWorker / ListenerType are not available (e.g. unit tests).

  // Read and parse file contents if we have a URI
  const { codeFrame, error, errorMessage } = await updateContent(uid, width, height, content, scripts)
  if (error) {
    const formattedCodeFrame = codeFrame ? `\n${codeFrame}` : ''
    const description = error instanceof Error ? error.toString() : errorMessage
    Logger.warn(`preview error: ${description}${formattedCodeFrame}`)
  }
  await ClearConsoleOnErrorResolved.handle(uid, error)

  return {
    errorMessage,
  }
}
