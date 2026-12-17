import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-edge-preformatted-whitespace'

export const test: Test = async ({ Command, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  const filePath = `${tmpDir}/preview-edge-preformatted-whitespace.html`
  const html = '<!doctype html><html><body><pre id="sample">first\n  second\n\tthird</pre></body></html>'
  await FileSystem.writeFile(filePath, html)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)
  const preview = Locator('.Viewlet.Preview')
  await expect(preview).toBeVisible()
  const sample = preview.locator('#sample')
  await expect(sample).toHaveText('first\n  second\n\tthird')
}
