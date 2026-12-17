import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-edge-comments'

export const test: Test = async ({ Command, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  const filePath = `${tmpDir}/preview-edge-comments.html`
  const html = `<!doctype html><html><body><div id="items"></div><script>
    const items = document.getElementById('items')
    const before = document.createElement('span')
    before.textContent = 'before'
    const comment = document.createComment('ignored <button>fake</button>')
    const after = document.createElement('span')
    after.textContent = 'after'
    items.append(before, comment, after)
  </script></body></html>`
  await FileSystem.writeFile(filePath, html)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)
  const preview = Locator('.Viewlet.Preview')
  await expect(preview).toBeVisible()
  const items = preview.locator('#items span')
  const firstItem = items.nth(0)
  const secondItem = items.nth(1)
  await expect(items).toHaveCount(2)
  await expect(firstItem).toHaveText('before')
  await expect(secondItem).toHaveText('after')
  const buttons = preview.locator('#items button')
  await expect(buttons).toHaveCount(0)
}
