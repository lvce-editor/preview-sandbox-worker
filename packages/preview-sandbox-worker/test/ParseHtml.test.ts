import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { expect, test } from '@jest/globals'
import { VirtualDomElements, text } from '@lvce-editor/virtual-dom-worker'
import { parseHtmlDom } from '../src/parts/ParseHtml/ParseHtml.ts'

// Basic HTML parsing tests
test.each([
  { allowedAttributes: [], expected: [], html: '', name: 'parseHtml should parse empty string' },
  {
    allowedAttributes: [],
    expected: [{ childCount: 0, type: VirtualDomElements.Div }],
    html: '<!DOCTYPE html><div></div>',
    name: 'parseHtml should parse <!DOCTYPE html> and ignore it',
  },
  {
    allowedAttributes: [],
    expected: [
      { childCount: 1, type: VirtualDomElements.Div },
      { childCount: 0, text: 'Hello', type: VirtualDomElements.Text },
    ],
    html: '<!DOCTYPE html><div>Hello</div>',
    name: 'parseHtml should parse DOCTYPE with content after it',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 0, type: VirtualDomElements.Div }],
    html: '<div></div>',
    name: 'parseHtml should parse simple div tag',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 0, type: VirtualDomElements.Span }],
    html: '<span></span>',
    name: 'parseHtml should parse simple span tag',
  },
  { allowedAttributes: [], expected: [{ childCount: 0, type: VirtualDomElements.P }], html: '<p></p>', name: 'parseHtml should parse paragraph tag' },
  { allowedAttributes: [], expected: [text('Hello World')], html: 'Hello World', name: 'parseHtml should parse text content' },
  {
    allowedAttributes: [],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, text('Hello')],
    html: '<div>Hello</div>',
    name: 'parseHtml should parse text inside div',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, text('Hello'), { childCount: 1, type: VirtualDomElements.Div }, text('World')],
    html: '<div>Hello</div><div>World</div>',
    name: 'parseHtml should parse multiple text nodes',
  },
  {
    allowedAttributes: [],
    expected: [
      { childCount: 1, type: VirtualDomElements.Div },
      { childCount: 0, type: VirtualDomElements.Span },
    ],
    html: '<div><span></span></div>',
    name: 'parseHtml should parse nested tags',
  },
  {
    allowedAttributes: [],
    expected: [
      { childCount: 1, type: VirtualDomElements.Div },
      { childCount: 1, type: VirtualDomElements.P },
      { childCount: 0, type: VirtualDomElements.Span },
    ],
    html: '<div><p><span></span></p></div>',
    name: 'parseHtml should parse deeply nested tags',
  },
  {
    allowedAttributes: [],
    expected: [
      { childCount: 1, type: VirtualDomElements.Div },
      { childCount: 1, type: VirtualDomElements.Div },
      { childCount: 0, type: VirtualDomElements.Div },
    ],
    html: '<div><div><div></div></div></div>',
    name: 'parseHtml should handle multiple levels of nesting',
  },
  {
    allowedAttributes: ['data-id'],
    expected: [{ childCount: 0, 'data-id': '123', type: VirtualDomElements.Div }],
    html: '<div data-id="123"></div>',
    name: 'parseHtml should allow specified attributes',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 0, type: VirtualDomElements.Div }],
    html: '<div onclick="alert()"></div>',
    name: 'parseHtml should not allow unspecified attributes',
  },
  {
    allowedAttributes: ['data-id', 'title'],
    expected: [{ childCount: 0, 'data-id': '123', title: 'test', type: VirtualDomElements.Div }],
    html: '<div data-id="123" title="test"></div>',
    name: 'parseHtml should allow multiple attributes when specified',
  },
  {
    allowedAttributes: ['data-id'],
    expected: [{ childCount: 0, 'data-id': '123', type: VirtualDomElements.Div }],
    html: '<div data-id="123" onclick="alert()"></div>',
    name: 'parseHtml should allow only specified attributes from multiple',
  },
  {
    allowedAttributes: ['class'],
    expected: [{ childCount: 0, className: 'container', type: VirtualDomElements.Div }],
    html: '<div class="container"></div>',
    name: 'parseHtml should convert class attribute to className',
  },
  {
    allowedAttributes: ['class'],
    expected: [{ childCount: 0, className: 'container primary active', type: VirtualDomElements.Div }],
    html: '<div class="container primary active"></div>',
    name: 'parseHtml should convert class with multiple values',
  },
  {
    allowedAttributes: ['class'],
    expected: [
      { childCount: 1, className: 'outer', type: VirtualDomElements.Div },
      { childCount: 0, className: 'inner', type: VirtualDomElements.Span },
    ],
    html: '<div class="outer"><span class="inner"></span></div>',
    name: 'parseHtml should convert class on nested elements',
  },
] as const)('$name', ({ allowedAttributes, expected, html }) => {
  expect(parseHtmlDom(html, allowedAttributes)).toStrictEqual(expected)
})

// Type to inputType conversion tests
test.each([
  { name: 'parseHtml should convert type attribute to inputType', value: 'text', value2: '<input type="text">' },
  { name: 'parseHtml should convert type to inputType for number input', value: 'number', value2: '<input type="number">' },
  { name: 'parseHtml should convert type to inputType for email input', value: 'email', value2: '<input type="email">' },
  { name: 'parseHtml should convert type to inputType for checkbox input', value: 'checkbox', value2: '<input type="checkbox">' },
] as const)('$name', ({ value, value2 }) => {
  const expectedArray = [{ childCount: 0, inputType: value, type: VirtualDomElements.Input }]
  const result = parseHtmlDom(value2, ['type'])
  expect(result).toStrictEqual(expectedArray)
})

test.each([
  {
    allowedAttributes: [],
    expected: [{ childCount: 0, inputType: 'text', type: VirtualDomElements.Input }],
    html: '<input type="text">',
    name: 'parseHtml should include type converted to inputType by default',
  },
  {
    allowedAttributes: ['type', 'id'],
    expected: [{ childCount: 0, id: 'myInput', inputType: 'password', type: VirtualDomElements.Input }],
    html: '<input type="password" id="myInput">',
    name: 'parseHtml should convert type with other attributes',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 0, type: VirtualDomElements.Br }],
    html: '<br>',
    name: 'parseHtml should parse self-closing br tag',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 0, type: VirtualDomElements.Img }],
    html: '<img>',
    name: 'parseHtml should parse self-closing img tag',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 0, type: VirtualDomElements.Hr }],
    html: '<hr>',
    name: 'parseHtml should parse self-closing hr tag',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 0, type: VirtualDomElements.Input }],
    html: '<input>',
    name: 'parseHtml should parse self-closing input tag',
  },
  {
    allowedAttributes: ['src'],
    expected: [{ childCount: 0, src: 'test.jpg', type: VirtualDomElements.Img }],
    html: '<img src="test.jpg">',
    name: 'parseHtml should handle attributes on self-closing tags',
  },
  {
    allowedAttributes: [],
    expected: [
      { childCount: 0, type: VirtualDomElements.Div },
      { childCount: 0, type: VirtualDomElements.Span },
      { childCount: 0, type: VirtualDomElements.P },
    ],
    html: '<div></div><span></span><p></p>',
    name: 'parseHtml should parse multiple sibling elements',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, text('First'), { childCount: 1, type: VirtualDomElements.Div }, text('Second')],
    html: '<div>First</div><div>Second</div>',
    name: 'parseHtml should parse multiple divs with content',
  },
  {
    allowedAttributes: [],
    expected: [
      { childCount: 2, type: VirtualDomElements.Ul },
      { childCount: 1, type: VirtualDomElements.Li },
      text('Item 1'),
      { childCount: 1, type: VirtualDomElements.Li },
      text('Item 2'),
    ],
    html: '<ul><li>Item 1</li><li>Item 2</li></ul>',
    name: 'parseHtml should parse list structure',
  },
  {
    allowedAttributes: [],
    expected: [
      { childCount: 1, type: VirtualDomElements.Table },
      { childCount: 1, type: VirtualDomElements.Tr },
      { childCount: 1, type: VirtualDomElements.Td },
      text('Cell'),
    ],
    html: '<table><tr><td>Cell</td></tr></table>',
    name: 'parseHtml should parse table structure',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 1, type: VirtualDomElements.H1 }, text('Title')],
    html: '<h1>Title</h1>',
    name: 'parseHtml should parse heading with content',
  },
  {
    allowedAttributes: [],
    expected: [
      { childCount: 1, type: VirtualDomElements.H1 },
      text('H1'),
      { childCount: 1, type: VirtualDomElements.H2 },
      text('H2'),
      { childCount: 1, type: VirtualDomElements.H3 },
      text('H3'),
    ],
    html: '<h1>H1</h1><h2>H2</h2><h3>H3</h3>',
    name: 'parseHtml should parse multiple heading levels',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 1, type: VirtualDomElements.H1 }, text('hello world')],
    html: '<h1>hello world</h1>',
    name: 'parseHtml should parse h1 with hello world content',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 1, type: VirtualDomElements.H2 }, text('this is live updating html')],
    html: '<h2>this is live updating html</h2>',
    name: 'parseHtml should parse h2 with live updating html content',
  },
  {
    allowedAttributes: [],
    expected: [
      { childCount: 1, type: VirtualDomElements.H1 },
      text('hello world'),
      text('\n'),
      { childCount: 1, type: VirtualDomElements.H2 },
      text('this is live updating html'),
    ],
    html: '<h1>hello world</h1>\n<h2>this is live updating html</h2>',
    name: 'parseHtml should parse combined h1 and h2 elements',
  },
  {
    allowedAttributes: [],
    expected: [
      { childCount: 2, type: VirtualDomElements.Div },
      { childCount: 0, type: VirtualDomElements.Input },
      { childCount: 1, type: VirtualDomElements.Button },
      text('Submit'),
    ],
    html: '<form><input><button>Submit</button></form>',
    name: 'parseHtml should parse form structure',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, text('Hello   World')],
    html: '<div>Hello   World</div>',
    name: 'parseHtml should handle text with spaces',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, text('Line1\nLine2')],
    html: '<div>Line1\nLine2</div>',
    name: 'parseHtml should handle text with newlines',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, text('Text\twith\ttabs')],
    html: '<div>Text\twith\ttabs</div>',
    name: 'parseHtml should handle text with tabs',
  },
  {
    allowedAttributes: ['href', 'rel', 'target'],
    expected: [
      {
        childCount: 1,
        href: 'https://example.com',
        rel: 'noopener noreferrer',
        target: '_blank',
        type: VirtualDomElements.A,
      },
      text('Link'),
    ],
    html: '<a href="https://example.com" rel="noopener noreferrer" target="_blank">Link</a>',
    name: 'parseHtml should parse anchor tag',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 0, type: VirtualDomElements.Article }],
    html: '<article></article>',
    name: 'parseHtml should parse article tag',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 0, type: VirtualDomElements.Aside }],
    html: '<aside></aside>',
    name: 'parseHtml should parse aside tag',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 1, type: VirtualDomElements.Button }, text('Click')],
    html: '<button>Click</button>',
    name: 'parseHtml should parse button tag',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 0, type: VirtualDomElements.Header }],
    html: '<header></header>',
    name: 'parseHtml should parse header tag',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 0, type: VirtualDomElements.Footer }],
    html: '<footer></footer>',
    name: 'parseHtml should parse footer tag',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 0, type: VirtualDomElements.Div }],
    html: '<main></main>',
    name: 'parseHtml should parse main tag',
  },
  { allowedAttributes: [], expected: [{ childCount: 0, type: VirtualDomElements.Nav }], html: '<nav></nav>', name: 'parseHtml should parse nav tag' },
  {
    allowedAttributes: [],
    expected: [{ childCount: 0, type: VirtualDomElements.Section }],
    html: '<section></section>',
    name: 'parseHtml should parse section tag',
  },
  {
    allowedAttributes: [],
    expected: [
      { childCount: 1, type: VirtualDomElements.Div },
      { childCount: 0, text: 'Bold', type: VirtualDomElements.Text },
    ],
    html: '<strong>Bold</strong>',
    name: 'parseHtml should parse strong tag',
  },
  {
    allowedAttributes: [],
    expected: [
      { childCount: 1, type: VirtualDomElements.Div },
      { childCount: 0, text: 'Italic', type: VirtualDomElements.Text },
    ],
    html: '<em>Italic</em>',
    name: 'parseHtml should parse em tag',
  },
  {
    allowedAttributes: [],
    expected: [
      { childCount: 1, type: VirtualDomElements.Code },
      { childCount: 0, text: 'const x = 1;', type: VirtualDomElements.Text },
    ],
    html: '<code>const x = 1;</code>',
    name: 'parseHtml should parse code tag',
  },
  {
    allowedAttributes: [],
    expected: [
      { childCount: 1, type: VirtualDomElements.Pre },
      { childCount: 0, text: 'Preformatted', type: VirtualDomElements.Text },
    ],
    html: '<pre>Preformatted</pre>',
    name: 'parseHtml should parse pre tag',
  },
  {
    allowedAttributes: [],
    expected: [
      { childCount: 0, text: 'Text', type: VirtualDomElements.Text },
      { childCount: 1, type: VirtualDomElements.Div },
      { childCount: 0, text: 'Inside', type: VirtualDomElements.Text },
      { childCount: 0, text: 'More text', type: VirtualDomElements.Text },
    ],
    html: 'Text<div>Inside</div>More text',
    name: 'parseHtml should parse mixed text and elements',
  },
  {
    allowedAttributes: [],
    expected: [
      { childCount: 1, type: VirtualDomElements.Div },
      { childCount: 1, type: VirtualDomElements.Span },
      { childCount: 0, text: 'text', type: VirtualDomElements.Text },
    ],
    html: '<div><span>text</span></div>',
    name: 'parseHtml should parse inline and block elements',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 0, type: VirtualDomElements.Div }],
    html: '<DIV></DIV>',
    name: 'parseHtml should handle tag case insensitivity',
  },
  {
    allowedAttributes: [],
    expected: [
      { childCount: 1, type: VirtualDomElements.Div },
      { childCount: 0, text: '  ', type: VirtualDomElements.Text },
    ],
    html: '<div>  </div>',
    name: 'parseHtml should handle whitespace between tags',
  },
  {
    allowedAttributes: [],
    expected: [
      { childCount: 0, type: VirtualDomElements.Br },
      { childCount: 0, type: VirtualDomElements.Hr },
      { childCount: 0, type: VirtualDomElements.Br },
    ],
    html: '<br><hr><br>',
    name: 'parseHtml should handle consecutive self-closing tags',
  },
] as const)('$name', ({ allowedAttributes, expected, html }) => {
  expect(parseHtmlDom(html, allowedAttributes)).toStrictEqual(expected)
})

test('parseHtml should ignore attributes not in allowedAttributes', () => {
  const expectedArray = [{ childCount: 0, 'data-valid': 'yes', type: VirtualDomElements.Div }]
  const allowedAttributes = ['data-valid']
  const result = parseHtmlDom('<div data-valid="yes" data-invalid="no"></div>', allowedAttributes)
  expect(result).toStrictEqual(expectedArray)
})

test('parseHtml should handle empty allowedAttributes array with default common attributes', () => {
  const expectedArray = [{ childCount: 0, className: 'cls', id: 'test', type: VirtualDomElements.Div }]
  const result = parseHtmlDom('<div id="test" class="cls"></div>', [])
  expect(result).toStrictEqual(expectedArray)
})

test('parseHtml should preserve attribute order when multiple allowed', () => {
  const expectedArray = [{ childCount: 0, 'data-first': '1', 'data-second': '2', 'data-third': '3', type: VirtualDomElements.Div }]
  const result = parseHtmlDom('<div data-first="1" data-second="2" data-third="3"></div>', ['data-first', 'data-second', 'data-third'])
  expect(result).toStrictEqual(expectedArray)
})

// Complex real-world examples
test('parseHtml should parse full card structure', () => {
  const html =
    '<div class="card"><div class="card-header"><h2>Title</h2></div><div class="card-body"><p>Content</p></div><div class="card-footer"><button>Action</button></div></div>'
  const expectedArray = [
    { childCount: 3, className: 'card', type: VirtualDomElements.Div },
    { childCount: 1, className: 'card-header', type: VirtualDomElements.Div },
    { childCount: 1, type: VirtualDomElements.H2 },
    { childCount: 0, text: 'Title', type: VirtualDomElements.Text },
    { childCount: 1, className: 'card-body', type: VirtualDomElements.Div },
    { childCount: 1, type: VirtualDomElements.P },
    { childCount: 0, text: 'Content', type: VirtualDomElements.Text },
    { childCount: 1, className: 'card-footer', type: VirtualDomElements.Div },
    { childCount: 1, type: VirtualDomElements.Button },
    { childCount: 0, text: 'Action', type: VirtualDomElements.Text },
  ]
  const result = parseHtmlDom(html, ['class'])
  expect(result).toStrictEqual(expectedArray)
})

test('parseHtml should parse navigation menu', () => {
  const html =
    '<nav class="navbar"><ul class="nav-list"><li><a href="/" rel="noopener noreferrer" target="_blank">Home</a></li><li><a href="/about" rel="noopener noreferrer" target="_blank">About</a></li><li><a href="/contact" rel="noopener noreferrer" target="_blank">Contact</a></li></ul></nav>'
  const expectedArray = [
    { childCount: 1, className: 'navbar', type: VirtualDomElements.Nav },
    { childCount: 3, className: 'nav-list', type: VirtualDomElements.Ul },
    { childCount: 1, type: VirtualDomElements.Li },
    { childCount: 1, href: '/', rel: 'noopener noreferrer', target: '_blank', type: VirtualDomElements.A },
    { childCount: 0, text: 'Home', type: VirtualDomElements.Text },
    { childCount: 1, type: VirtualDomElements.Li },
    { childCount: 1, href: '/about', rel: 'noopener noreferrer', target: '_blank', type: VirtualDomElements.A },
    { childCount: 0, text: 'About', type: VirtualDomElements.Text },
    { childCount: 1, type: VirtualDomElements.Li },
    { childCount: 1, href: '/contact', rel: 'noopener noreferrer', target: '_blank', type: VirtualDomElements.A },
    { childCount: 0, text: 'Contact', type: VirtualDomElements.Text },
  ]
  const result = parseHtmlDom(html, ['class', 'href', 'rel', 'target'])
  expect(result).toStrictEqual(expectedArray)
})

test('parseHtml should parse article with metadata', () => {
  const html =
    '<article class="post" data-id="123"><header><h1>Article Title</h1><time>2024-01-15</time></header><main><p>Article content goes here.</p></main></article>'
  const expectedArray = [
    { childCount: 2, className: 'post', 'data-id': '123', type: VirtualDomElements.Article },
    { childCount: 2, type: VirtualDomElements.Header },
    { childCount: 1, type: VirtualDomElements.H1 },
    { childCount: 0, text: 'Article Title', type: VirtualDomElements.Text },
    { childCount: 1, type: VirtualDomElements.Time },
    { childCount: 0, text: '2024-01-15', type: VirtualDomElements.Text },
    { childCount: 1, type: VirtualDomElements.Div },
    { childCount: 1, type: VirtualDomElements.P },
    { childCount: 0, text: 'Article content goes here.', type: VirtualDomElements.Text },
  ]
  const result = parseHtmlDom(html, ['class', 'data-id'])
  expect(result).toStrictEqual(expectedArray)
})

test('parseHtml should maintain childCount property', () => {
  const expectedArray = [
    { childCount: 2, type: VirtualDomElements.Div },
    { childCount: 0, type: VirtualDomElements.Span },
    { childCount: 0, type: VirtualDomElements.Span },
  ]
  const result = parseHtmlDom('<div><span></span><span></span></div>', [])
  expect(result).toStrictEqual(expectedArray)
})

test('parseHtml should handle void elements correctly', () => {
  const testCases: Array<[string, number]> = [
    ['<area>', VirtualDomElements.Div],
    ['<base>', VirtualDomElements.Div],
    ['<br>', VirtualDomElements.Br],
    ['<col>', VirtualDomElements.Div],
    ['<embed>', VirtualDomElements.Div],
    ['<hr>', VirtualDomElements.Hr],
    ['<img>', VirtualDomElements.Img],
    ['<input>', VirtualDomElements.Input],
    ['<param>', VirtualDomElements.Div],
    ['<source>', VirtualDomElements.Div],
    ['<track>', VirtualDomElements.Div],
    ['<wbr>', VirtualDomElements.Div],
  ]
  for (const [elem, expectedType] of testCases) {
    const result = parseHtmlDom(elem, [])
    const expectedArray = [{ childCount: 0, type: expectedType }]
    expect(result).toStrictEqual(expectedArray)
  }

  // meta tag is now skipped
  const metaResult = parseHtmlDom('<meta>', [])
  expect(metaResult).toStrictEqual([])
})

test('parseHtml should handle semantic HTML5 elements', () => {
  const html = '<article><header><h1>Topic</h1></header><section>Content</section><aside>Related</aside><footer>Meta</footer></article>'
  const expectedArray = [
    { childCount: 4, type: VirtualDomElements.Article },
    { childCount: 1, type: VirtualDomElements.Header },
    { childCount: 1, type: VirtualDomElements.H1 },
    { childCount: 0, text: 'Topic', type: VirtualDomElements.Text },
    { childCount: 1, type: VirtualDomElements.Section },
    { childCount: 0, text: 'Content', type: VirtualDomElements.Text },
    { childCount: 1, type: VirtualDomElements.Aside },
    { childCount: 0, text: 'Related', type: VirtualDomElements.Text },
    { childCount: 1, type: VirtualDomElements.Footer },
    { childCount: 0, text: 'Meta', type: VirtualDomElements.Text },
  ]
  const result = parseHtmlDom(html, [])
  expect(result).toStrictEqual(expectedArray)
})

test.each([
  {
    allowedAttributes: ['data-user-id', 'data-role'],
    expected: [{ childCount: 0, 'data-role': 'admin', 'data-user-id': '42', type: VirtualDomElements.Div }],
    html: '<div data-user-id="42" data-role="admin"></div>',
    name: 'parseHtml should handle data attributes',
  },
  {
    allowedAttributes: ['aria-label', 'aria-hidden'],
    expected: [{ 'aria-hidden': 'true', 'aria-label': 'Close', childCount: 0, type: VirtualDomElements.Div }],
    html: '<div aria-label="Close" aria-hidden="true"></div>',
    name: 'parseHtml should handle aria attributes',
  },
  {
    allowedAttributes: ['style'],
    expected: [{ childCount: 0, style: 'color: red;', type: VirtualDomElements.Div }],
    html: '<div style="color: red;"></div>',
    name: 'parseHtml should parse style attributes when allowed',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 0, style: 'color: red;', type: VirtualDomElements.Div }],
    html: '<div style="color: red;"></div>',
    name: 'parseHtml should parse style attributes by default',
  },
] as const)('$name', ({ allowedAttributes, expected, html }) => {
  expect(parseHtmlDom(html, allowedAttributes)).toStrictEqual(expected)
})

test('parseHtml should handle very long attribute values', () => {
  const longValue = 'x'.repeat(1000)
  const expectedArray = [{ childCount: 0, 'data-long': longValue, type: VirtualDomElements.Div }]
  const result = parseHtmlDom(`<div data-long="${longValue}"></div>`, ['data-long'])
  expect(result).toStrictEqual(expectedArray)
})

test('parseHtml should handle many siblings', () => {
  let html = ''
  const expectedArray = []
  for (let i = 0; i < 100; i++) {
    html += `<div>Item ${i}</div>`
    expectedArray.push({ childCount: 1, type: VirtualDomElements.Div })
    expectedArray.push({ childCount: 0, text: `Item ${i}`, type: VirtualDomElements.Text })
  }
  const result = parseHtmlDom(html, [])
  expect(result).toStrictEqual(expectedArray)
})

test('parseHtml should handle deeply nested structure', () => {
  let html = '<div>'
  const expectedArrayItems: VirtualDomNode[] = [{ childCount: 1, type: VirtualDomElements.Div }]
  for (let i = 0; i < 50; i++) {
    html += '<div>'
    expectedArrayItems.push({ childCount: 1, type: VirtualDomElements.Div })
  }
  html += 'Deep'
  expectedArrayItems.push({ childCount: 0, text: 'Deep', type: VirtualDomElements.Text })
  for (let i = 0; i < 50; i++) {
    html += '</div>'
  }
  html += '</div>'
  const result = parseHtmlDom(html, [])
  expect(result).toStrictEqual(expectedArrayItems)
})
test.each([
  {
    allowedAttributes: ['disabled'],
    expected: [
      { childCount: 1, disabled: 'disabled', type: VirtualDomElements.Button },
      { childCount: 0, text: 'test button', type: VirtualDomElements.Text },
    ],
    html: '<button disabled>test button</button>',
    name: 'parseHtml should parse button with disabled attribute',
  },
  {
    allowedAttributes: ['disabled'],
    expected: [
      { childCount: 1, disabled: 'false', type: VirtualDomElements.Button },
      { childCount: 0, text: 'button', type: VirtualDomElements.Text },
    ],
    html: '<button disabled=false>button</button>',
    name: 'parseHtml should parse button with disabled=false attribute',
  },
  {
    allowedAttributes: [],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, text('Hello')],
    html: '<html><div>Hello</div></html>',
    name: 'parseHtml should skip html tag but process children',
  },
] as const)('$name', ({ allowedAttributes, expected, html }) => {
  expect(parseHtmlDom(html, allowedAttributes)).toStrictEqual(expected)
})

test.each([
  { attributes: [], expected: [], html: '<head><style></style></head>', name: 'skip head and style nodes' },
  {
    attributes: [],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, text('Body')],
    html: '<head><style></style></head><div>Body</div>',
    name: 'leave body after head and style',
  },
  {
    attributes: ['charset'],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, text('Content')],
    html: '<meta charset="utf-8"><div>Content</div>',
    name: 'skip meta tags',
  },
  {
    attributes: [],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, text('Content')],
    html: '<title>Page Title</title><div>Content</div>',
    name: 'skip title tags and content',
  },
  {
    attributes: [],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, text('Hello')],
    html: '<html><head><style></style></head><body>Hello</body></html>',
    name: 'leave body content inside an HTML document',
  },
  {
    attributes: [],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, { childCount: 1, type: VirtualDomElements.Span }, text('Text')],
    html: '<html><div><span>Text</span></div></html>',
    name: 'skip nested html tags',
  },
  {
    attributes: [],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, text('Content')],
    html: '<title>This is a long page title</title><div>Content</div>',
    name: 'skip titles with multiple words',
  },
] as const)('parseHtml should $name', ({ attributes, expected, html }) => {
  expect(parseHtmlDom(html, attributes)).toStrictEqual(expected)
})

test('parseHtml should handle multiple meta tags', () => {
  const expectedArray = [{ childCount: 1, type: VirtualDomElements.Div }, text('Content')]
  const result = parseHtmlDom('<meta charset="utf-8"><meta name="viewport" content="width=device-width"><div>Content</div>', [
    'charset',
    'name',
    'content',
  ])
  expect(result).toStrictEqual(expectedArray)
})

test('parseHtml should handle DOCTYPE with html and head tags', () => {
  // style is captured as CSS and not rendered, only div with Content renders
  const expectedArray = [{ childCount: 1, type: VirtualDomElements.Div }, text('Content')]
  const result = parseHtmlDom('<!DOCTYPE html><html><head><style></style></head><div>Content</div></html>', [])
  expect(result).toStrictEqual(expectedArray)
})

test('parseHtml should capture script in head as js content', () => {
  // script tag content is now captured as JavaScript, not rendered as DOM
  const expectedArray: unknown[] = []
  const result = parseHtmlDom('<head><script></script></head>', [])
  expect(result).toStrictEqual(expectedArray)
})
