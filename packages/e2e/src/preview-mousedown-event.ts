import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-mousedown-event'

// Requires the integrated preview view and its editable sandbox document.
export const skip = 1

export const test: Test = async ({ Command, expect, FileSystem, Locator }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  const filePath = `${tmpDir}/preview-test-mousedown-${Date.now()}.html`
  const html = `<!DOCTYPE html>
<html>
<head>
  <title>Mousedown Event Test</title>
</head>
<body>
  <button id="testButton">Click me</button>
  <p id="output">No mousedown detected</p>

  <script>
    document.getElementById('testButton').addEventListener('mousedown', function(event) {
      document.getElementById('output').textContent = 'Mousedown detected on button';
    });
  </script>
</body>
</html>`

  await FileSystem.writeFile(filePath, html)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)
  const previewArea = Locator('.Viewlet.Preview')
  await expect(previewArea).toBeVisible()
  const button = previewArea.locator('#testButton')
  const output = previewArea.locator('#output')
  await expect(button).toBeVisible()
  await expect(output).toBeVisible()
  await expect(output).toHaveText('No mousedown detected')

  // act
  await Command.execute('Preview.handleMouseDown', '1')

  // assert
  await expect(output).toHaveText('Mousedown detected on button')
}
