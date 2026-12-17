import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-edge-data-aria-attributes'

export const test: Test = async ({ Command, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  const filePath = `${tmpDir}/preview-edge-data-aria-attributes.html`
  const html = `<!doctype html><html><body><button id="menu" data-state="expanded" data-index="0" aria-expanded="true" aria-label="Open menu">Menu</button><p id="result">pending</p><script>
    const menu = document.getElementById('menu')
    document.getElementById('result').textContent = [menu.dataset.state, menu.dataset.index, menu.getAttribute('aria-expanded'), menu.getAttribute('aria-label')].join('|')
  </script></body></html>`
  await FileSystem.writeFile(filePath, html)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)
  const preview = Locator('.Viewlet.Preview')
  await expect(preview).toBeVisible()
  const button = preview.locator('#menu')
  await expect(button).toHaveAttribute('data-state', 'expanded')
  await expect(button).toHaveAttribute('data-index', '0')
  const result = preview.locator('#result')
  await expect(result).toHaveText('expanded|0|true|Open menu')
}
