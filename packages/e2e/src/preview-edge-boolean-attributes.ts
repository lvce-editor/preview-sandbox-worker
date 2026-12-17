import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-edge-boolean-attributes'

export const test: Test = async ({ Command, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  const filePath = `${tmpDir}/preview-edge-boolean-attributes.html`
  const html = `<!doctype html><html><body><input id="choice" type="checkbox" checked disabled required><p id="result">pending</p><script>
    const choice = document.getElementById('choice')
    document.getElementById('result').textContent = [choice.checked, choice.disabled, choice.required].join(',')
  </script></body></html>`
  await FileSystem.writeFile(filePath, html)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)
  const preview = Locator('.Viewlet.Preview')
  await expect(preview).toBeVisible()
  const choice = preview.locator('#choice')
  await expect(choice).toHaveCount(1)
  const result = preview.locator('#result')
  await expect(result).toHaveText('true,true,true')
}
