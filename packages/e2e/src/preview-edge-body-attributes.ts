import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-edge-body-attributes'

export const test: Test = async ({ Command, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  const filePath = `${tmpDir}/preview-edge-body-attributes.html`
  const html = `<!doctype html><html><body class="page compact" lang="de" dir="rtl"><p id="result">pending</p><script>
    const body = document.body
    document.getElementById('result').textContent = [body.className, body.getAttribute('lang'), body.getAttribute('dir')].join('|')
  </script></body></html>`
  await FileSystem.writeFile(filePath, html)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)
  const preview = Locator('.Viewlet.Preview')
  await expect(preview).toBeVisible()
  const body = preview.locator('.Body')
  await expect(body).toHaveCount(1)
  const result = preview.locator('#result')
  await expect(result).toHaveText('page compact|de|rtl')
}
