/* eslint-disable @cspell/spellchecker */
import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-edge-unicode'

export const test: Test = async ({ Command, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  const filePath = `${tmpDir}/preview-edge-unicode.html`
  const html = '<!doctype html><html><body><p id="unicode">Zażółć gęślą jaźń · 你好 · مرحبا · 👩🏽‍💻</p></body></html>'
  await FileSystem.writeFile(filePath, html)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)
  const preview = Locator('.Viewlet.Preview')
  await expect(preview).toBeVisible()
  const unicode = preview.locator('#unicode')
  await expect(unicode).toHaveText('Zażółć gęślą jaźń · 你好 · مرحبا · 👩🏽‍💻')
}
