import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-no-uri'

export const test: Test = async ({ Command, expect, FileSystem, Locator }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await Command.execute('Workspace.setUri', tmpDir)

  // act
  await Command.execute('Layout.showPreview', '')

  // assert
  const previewArea = Locator('.Viewlet.Preview')
  await expect(previewArea).toBeVisible()
}
