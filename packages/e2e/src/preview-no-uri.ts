import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-no-uri'

export const test: Test = async ({ expect, FileSystem, Locator, Preview, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)

  // act
  await Preview.open('')

  // assert
  const previewArea = Locator('.Viewlet.Preview')
  await expect(previewArea).toBeVisible()
}
