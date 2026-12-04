import { createWindow } from '../CreateWindow/CreateWindow.ts'
import * as ExecuteScripts from '../ExecuteScripts/ExecuteScripts.ts'
import { getCanvasCreationCount } from '../GetCanvasCreationCount/GetCanvasCreationCount.ts'
import * as HappyDomState from '../HappyDomState/HappyDomState.ts'
import { observe } from '../ObserveDom/ObserveDom.ts'
import { overrideRequestAnimationFrame } from '../OverrideRequestAnimationFrame/OverrideRequestAnimationFrame.ts'
import * as PatchCanvasElements from '../PatchCanvasElements/PatchCanvasElements.ts'
import * as PatchElementGeometry from '../PatchElementGeometry/PatchElementGeometry.ts'
import * as RuntimeDiagnostics from '../RuntimeDiagnostics/RuntimeDiagnostics.ts'
import * as SerializeHappyDom from '../SerializeHappyDom/SerializeHappyDom.ts'

export const updateContent = async (
  uid: number,
  width: number,
  height: number,
  content: string,
  scripts: readonly string[],
): Promise<{
  errorMessage: string
  codeFrame: string
  error: unknown
}> => {
  RuntimeDiagnostics.clear(uid)
  try {
    const { document: happyDomDocument, window: happyDomWindow } = createWindow(content)
    const dynamicCanvasCount = getCanvasCreationCount(scripts)
    await PatchCanvasElements.patchCanvasElements(happyDomDocument, uid, dynamicCanvasCount)
    overrideRequestAnimationFrame(happyDomWindow, uid)
    const initialElementMap = Object.create(null)
    SerializeHappyDom.serialize(happyDomDocument, initialElementMap)
    PatchElementGeometry.patchElementGeometry(uid, initialElementMap)
    const { codeFrame, error } = ExecuteScripts.executeScripts(happyDomWindow, happyDomDocument, scripts, width, height, 1, uid)
    const elementMap = Object.create(null)
    SerializeHappyDom.serialize(happyDomDocument, elementMap)
    PatchElementGeometry.patchElementGeometry(uid, elementMap)
    HappyDomState.set(uid, {
      document: happyDomDocument,
      elementMap,
      window: happyDomWindow,
    })
    observe(uid, happyDomDocument, happyDomWindow)

    return {
      codeFrame,
      error,
      errorMessage: '',
    }
  } catch (error) {
    // If file reading or parsing fails, return empty content and parsedDom with error message
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    RuntimeDiagnostics.addException(uid, error)
    return {
      codeFrame: '',
      error,
      errorMessage,
    }
  }
}
