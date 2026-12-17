import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-edge-script-remove-node'

export const test: Test = async ({ Command, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  const filePath = `${tmpDir}/preview-edge-script-remove-node.html`
  const html = `<!doctype html><html><body><div id="container"><span id="remove">remove</span><span id="keep">keep</span></div><script>
      document.getElementById('remove').remove()
    </script></body></html>`
  await FileSystem.writeFile(filePath, html)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)
  const preview = Locator('.Viewlet.Preview')
  await expect(preview).toBeVisible()
  const remove = preview.locator('#remove')
  await expect(remove).toHaveCount(0)
  const keep = preview.locator('#keep')
  await expect(keep).toHaveText('keep')
  const remainingSpans = preview.locator('#container span')
  await expect(remainingSpans).toHaveCount(1)
}
