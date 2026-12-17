import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-edge-script-error-isolation'

export const test: Test = async ({ expect, FileSystem, Locator, Preview, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  const filePath = `${tmpDir}/preview-edge-script-error-isolation.html`
  const html = `<!doctype html><html><body><p id="result">pending</p>
      <script>throw new Error('intentional edge-case error')</script>
      <script>document.getElementById('result').textContent = 'continued'</script>
    </body></html>`
  await FileSystem.writeFile(filePath, html)
  await Preview.open(filePath)
  const preview = Locator('.Viewlet.Preview')
  await expect(preview).toBeVisible()
  const result = preview.locator('#result')
  await expect(result).toHaveText('continued')
}
