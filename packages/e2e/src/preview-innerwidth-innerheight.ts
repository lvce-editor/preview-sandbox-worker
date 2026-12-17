// cspell:ignore innerwidth innerheight
import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-innerwidth-innerheight'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  const filePath = `${tmpDir}/preview-test-inner-width.html`
  const html = `<!DOCTYPE html>
<html>
<head>
  <title>InnerWidth and InnerHeight Test</title>
</head>
<body>
  <h1>Window Dimensions</h1>
  <p>innerWidth: <span id="innerWidth">-</span>px</p>
  <p>innerHeight: <span id="innerHeight">-</span>px</p>

  <script>
    document.getElementById('innerWidth').textContent = window.innerWidth;
    document.getElementById('innerHeight').textContent = window.innerHeight;
  </script>
</body>
</html>`

  await FileSystem.writeFile(filePath, html)
  await Main.openUri(filePath)

  // act
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)

  // assert
  const previewArea = Locator('.Viewlet.Preview')
  await expect(previewArea).toBeVisible()
  const innerWidthSpan = previewArea.locator('#innerWidth')
  const innerHeightSpan = previewArea.locator('#innerHeight')
  await expect(innerWidthSpan).toBeVisible()
  await expect(innerHeightSpan).toBeVisible()
  // TODO
  // await expect(innerWidthSpan).toHaveText(/innerWidth/)
}
