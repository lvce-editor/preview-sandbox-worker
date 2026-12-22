import { expect, test } from '@jest/globals'
import { DialogWorker } from '@lvce-editor/rpc-registry'
import * as Alert from '../src/parts/Alert/Alert.ts'

test.each([
  { name: 'alert - calls DialogWorker.invoke with ConfirmPrompt.prompt', value: 'hello', value2: 'hello' },
  { name: 'alert - passes the message string', value: 'something went wrong', value2: 'something went wrong' },
  { name: 'alert - handles empty message', value: '', value2: '' },
] as const)('$name', ({ value, value2 }) => {
  using mockRpc = DialogWorker.registerMockRpc({ 'ConfirmPrompt.prompt': () => {} })
  Alert.alert(value)
  expect(mockRpc.invocations).toStrictEqual([['ConfirmPrompt.prompt', value2]])
})
