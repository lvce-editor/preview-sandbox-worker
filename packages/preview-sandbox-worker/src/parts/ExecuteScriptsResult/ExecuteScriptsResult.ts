import type { Document, Window } from 'happy-dom-without-node'

export interface ExecuteScriptsResult {
  codeFrame: string
  document: Document
  error: Error | null
  window: Window
}
