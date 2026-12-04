import { expect, test } from '@jest/globals'
import { getParsedNodesChildNodeCount } from '../src/parts/GetParsedNodesChildNodeCount/GetParsedNodesChildNodeCount.ts'
import * as ParseHtml from '../src/parts/ParseHtml/ParseHtml.ts'

test.each([
  { description: 'should return 0 for empty string', expected: 0, html: '' },
  { description: 'should return 1 for single element', expected: 1, html: '<div></div>' },
  { description: 'should return 2 for two sibling elements', expected: 2, html: '<div></div><span></span>' },
  { description: 'should return 3 for three sibling elements', expected: 3, html: '<div></div><span></span><p></p>' },
  { description: 'should count nested elements as 1', expected: 1, html: '<div><span></span></div>' },
  { description: 'should handle text nodes', expected: 1, html: 'Hello World' },
  { description: 'should count mixed content', expected: 3, html: 'Text<div></div>More text' },
  { description: 'should handle self-closing tags', expected: 3, html: '<br><hr><img>' },
  { description: 'should count complex structure', expected: 2, html: '<div><span></span></div><p>text</p>' },
  { description: 'should handle deeply nested structure', expected: 1, html: '<div><div><div></div></div></div>' },
  {
    description: 'should count multiple root elements with nesting',
    expected: 2,
    html: '<header><h1>Title</h1></header><main><p>Content</p></main>',
  },
] as const)('getParsedNodesChildNodeCount $description', ({ expected, html }) => {
  const { dom } = ParseHtml.parseHtml(html, [])
  expect(getParsedNodesChildNodeCount(dom)).toBe(expected)
})
