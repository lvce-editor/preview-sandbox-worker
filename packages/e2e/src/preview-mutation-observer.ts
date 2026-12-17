import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-mutation-observer'

// Requires the integrated preview view and its editable sandbox document.
export const skip = 1

export const test: Test = async ({ Command, expect, FileSystem, Locator, Preview }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  const filePath = `${tmpDir}/preview-test-mutation-${Date.now()}.html`
  const html = `<!DOCTYPE html>
<html>
<head>
  <title>Mutation Observer Test</title>
</head>
<body>
  <div id="content">Original content</div>
  <button id="updateBtn">Update DOM</button>

  <script>
    document.getElementById('updateBtn').addEventListener('click', function() {
      setTimeout(function() {
        document.getElementById('content').textContent = 'Updated content';
      }, 5);
    });
  </script>
</body>
</html>`

  await FileSystem.writeFile(filePath, html)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)
  const previewArea = Locator('.Viewlet.Preview')
  await expect(previewArea).toBeVisible()
  const contentDiv = previewArea.locator('#content')
  await expect(contentDiv).toBeVisible()
  await expect(contentDiv).toHaveText('Original content')

  // act
  await Preview.handleClick('1')

  // assert
  await expect(contentDiv).toHaveText('Updated content')
}
