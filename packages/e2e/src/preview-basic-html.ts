import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-basic-html'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  const filePath = `${tmpDir}/preview-test-basic.html`
  const html = `<!DOCTYPE html>
<html>
<head>
  <title>Basic HTML Test</title>
</head>
<body>
  <h1>Hello World</h1>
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
  const heading = previewArea.locator('h1')
  await expect(heading).toBeVisible()
  await expect(heading).toContainText('Hello World')
}
