import { mergeClassNames, type VirtualDomNode, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'

const noPreviewUriMessage = 'No URI has been specified'

const emptyPreviewDom: readonly VirtualDomNode[] = [
  {
    childCount: 1,
    className: mergeClassNames('Viewlet', 'Preview'),
    type: VirtualDomElements.Div,
  },
  {
    childCount: 1,
    type: VirtualDomElements.H1,
  },
  {
    text: noPreviewUriMessage,
    type: VirtualDomElements.Text,
  },
]

export const getEmptyPreviewDom = (): readonly VirtualDomNode[] => {
  return emptyPreviewDom
}
