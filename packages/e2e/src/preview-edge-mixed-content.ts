import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-edge-mixed-content'

export const test: Test = async ({ Command, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright has no typed Workspace.setUri
  await Command.execute('Workspace.setUri', tmpDir)
  const filePath = `${tmpDir}/preview-edge-mixed-content.html`
  const html = '<!doctype html><html><body><p id="sentence">before <span>inside</span> after <code>end</code></p></body></html>'
  await FileSystem.writeFile(filePath, html)
  await Preview.open(filePath)
  const preview = Locator('.Viewlet.Preview')
  await expect(preview).toBeVisible()
  const sentence = preview.locator('#sentence')
  await expect(sentence).toHaveText('before inside after end')
  const span = sentence.locator('span')
  await expect(span).toHaveText('inside')
  const code = sentence.locator('code')
  await expect(code).toHaveText('end')
}
