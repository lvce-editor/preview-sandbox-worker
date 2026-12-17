import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-add-event-listener-global'

// Requires the integrated preview view and its editable sandbox document.
export const skip = 1

export const test: Test = async ({ Command, expect, FileSystem, Locator, Preview }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  const filePath = `${tmpDir}/preview-test-add-event-listener-global.html`
  const html = `<!DOCTYPE html>
<html>
<head>
  <title>Global addEventListener Test</title>
</head>
<body>
  <p id="status">no</p>
  <button id="trigger">Trigger</button>

  <script>
    addEventListener('click', function() {
      document.getElementById('status').textContent = 'yes';
    });
  </script>
</body>
</html>`

  await FileSystem.writeFile(filePath, html)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)
  const previewArea = Locator('.Viewlet.Preview')
  await expect(previewArea).toBeVisible()
  const status = previewArea.locator('#status')
  await expect(status).toBeVisible()
  await expect(status).toHaveText('no')

  await Preview.handleClick('2')

  await expect(status).toHaveText('yes')
}
