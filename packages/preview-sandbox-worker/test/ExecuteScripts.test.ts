import type { HTMLElement } from 'happy-dom-without-node'
import type { Window } from 'happy-dom-without-node'
import { expect, test } from '@jest/globals'
import { createWindow } from '../src/parts/CreateWindow/CreateWindow.ts'
import * as ExecuteScripts from '../src/parts/CreateWindowAndExecuteScripts/CreateWindowAndExecuteScripts.ts'
import * as DispatchClickEvent from '../src/parts/DispatchClickEvent/DispatchClickEvent.ts'
import { executeScripts } from '../src/parts/ExecuteScripts/ExecuteScripts.ts'
import * as RuntimeDiagnostics from '../src/parts/RuntimeDiagnostics/RuntimeDiagnostics.ts'
import { getElement } from '../test-fixtures/dom.ts'

test('executeScripts should return a document and window', () => {
  const result = ExecuteScripts.createWindowAndExecuteScripts('<html><body><div>hello</div></body></html>', [])
  expect(result.document).toBeDefined()
  expect(result.document.body).toBeDefined()
  expect(result.window).toBeDefined()
})

test('executeScripts should execute script that modifies textContent', () => {
  const html = '<html><body><div id="target">before</div></body></html>'
  const scripts = ['document.getElementById("target").textContent = "after"']
  const { document: doc } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts)
  const target = getElement(doc, '#target')
  expect(target).toBeDefined()
  expect(target.textContent).toBe('after')
})

test('executeScripts should execute script that modifies innerHTML', () => {
  const html = '<html><body><div id="container"></div></body></html>'
  const scripts = ['document.getElementById("container").innerHTML = "<p>dynamic</p>"']
  const { document: doc } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts)
  const container = getElement(doc, '#container')
  expect(container.children[0]?.outerHTML).toBe('<p>dynamic</p>')
})

test('executeScripts should execute multiple scripts in order', () => {
  const html = '<html><body><div id="result"></div></body></html>'
  const scripts = ['document.getElementById("result").textContent = "step1"', 'document.getElementById("result").textContent += ",step2"']
  const { document: doc } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts)
  expect(getElement(doc, '#result').textContent).toBe('step1,step2')
})

test('executeScripts should handle script that creates new elements', () => {
  const html = '<html><body><ul id="list"></ul></body></html>'
  const scripts = [
    `
    const list = document.getElementById("list");
    for (let i = 0; i < 3; i++) {
      const li = document.createElement("li");
      li.textContent = "Item " + i;
      list.appendChild(li);
    }
    `,
  ]
  const { document: doc } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts)
  const list = getElement(doc, '#list')
  expect(list.children.length).toBe(3)
  expect(list.children[0].textContent).toBe('Item 0')
  expect(list.children[1].textContent).toBe('Item 1')
  expect(list.children[2].textContent).toBe('Item 2')
})

test('executeScripts should handle script that removes elements', () => {
  const html = '<html><body><div id="parent"><span id="child">remove me</span></div></body></html>'
  const scripts = ['document.getElementById("child").remove()']
  const { document: doc } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts)
  expect(doc.querySelector('#child')).toBeNull()
  expect(getElement(doc, '#parent').children.length).toBe(0)
})

test('executeScripts should handle script that modifies classes', () => {
  const html = '<html><body><div id="box" class="red"></div></body></html>'
  const scripts = [
    `
    const box = document.getElementById("box");
    box.classList.remove("red");
    box.classList.add("blue", "large");
    `,
  ]
  const { document: doc } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts)
  const box = getElement(doc, '#box')
  expect(box.classList.contains('blue')).toBe(true)
  expect(box.classList.contains('large')).toBe(true)
  expect(box.classList.contains('red')).toBe(false)
})

test('executeScripts should handle script that modifies attributes', () => {
  const html = '<html><body><img id="img" src="old.png"></body></html>'
  const scripts = ['document.getElementById("img").setAttribute("src", "new.png")']
  const { document: doc } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts)
  expect(getElement(doc, '#img').getAttribute('src')).toBe('new.png')
})

test('executeScripts should handle script with querySelector', () => {
  const html = '<html><body><div class="card"><h2>Title</h2><p>Content</p></div></body></html>'
  const scripts = ['document.querySelector(".card h2").textContent = "New Title"']
  const { document: doc } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts)
  expect(getElement(doc, '.card h2').textContent).toBe('New Title')
})

test('executeScripts should handle script with querySelectorAll', () => {
  const html = '<html><body><ul><li>A</li><li>B</li><li>C</li></ul></body></html>'
  const scripts = [
    `document.querySelectorAll("li").forEach((el, i) => {
      el.textContent = "Item " + (i + 1);
    })`,
  ]
  const { document: doc } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts)
  const items = doc.querySelectorAll('li')
  expect(items[0].textContent).toBe('Item 1')
  expect(items[1].textContent).toBe('Item 2')
  expect(items[2].textContent).toBe('Item 3')
})

test('executeScripts should survive script errors gracefully', () => {
  const html = '<html><body><div id="ok">original</div></body></html>'
  const scripts = ['throw new Error("intentional error")', 'document.getElementById("ok").textContent = "still works"']
  const { document: doc } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts)
  // Second script should still run despite first throwing
  expect(getElement(doc, '#ok').textContent).toBe('still works')
})

test('executeScripts should capture script errors with a code frame', () => {
  const { document, window } = ExecuteScripts.createWindowAndExecuteScripts('<html></html>', [])

  executeScripts(window, document, ['addPipe()'], 0, 0, 1, 42)

  expect(RuntimeDiagnostics.getRuntimeDiagnostics(42)).toMatchObject({
    entries: [
      {
        codeFrame: expect.stringContaining('addPipe()'),
        level: 'error',
        message: 'addPipe is not defined',
        type: 'exception',
      },
    ],
    errorCount: 1,
  })
})

test('executeScripts should capture asynchronous animation frame errors', async () => {
  const { document, window } = ExecuteScripts.createWindowAndExecuteScripts('<html></html>', [])

  executeScripts(window, document, ['requestAnimationFrame(() => addPipe())'], 0, 0, 1, 43)
  await new Promise((resolve) => {
    setTimeout(resolve, 50)
  })

  expect(RuntimeDiagnostics.getRuntimeDiagnostics(43)).toMatchObject({
    entries: [
      {
        level: 'error',
        message: 'addPipe is not defined',
        type: 'exception',
      },
    ],
    errorCount: 1,
  })
})

test('executeScripts should handle empty scripts array', () => {
  const html = '<html><body><div>unchanged</div></body></html>'
  const { document: doc } = ExecuteScripts.createWindowAndExecuteScripts(html, [])
  expect(getElement(doc, 'div').textContent).toBe('unchanged')
})

test('executeScripts should provide window object to scripts', () => {
  const html = '<html><body><div id="result"></div></body></html>'
  const scripts = ['document.getElementById("result").textContent = typeof window']
  const { document: doc } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts)
  expect(getElement(doc, '#result').textContent).toBe('object')
})

test('executeScripts should bind bare addEventListener to window', () => {
  const html = '<html><body><div id="result">no</div></body></html>'
  const scripts = [
    `
    addEventListener('keydown', function() {
      document.getElementById("result").textContent = 'yes'
    })
    `,
  ]
  const { document: doc, window } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts)
  window.dispatchEvent(
    new window.KeyboardEvent('keydown', {
      bubbles: true,
      code: 'KeyA',
      key: 'a',
    }),
  )
  expect(getElement(doc, '#result').textContent).toBe('yes')
})

test('executeScripts should handle script that changes styles', () => {
  const html = '<html><body><div id="styled"></div></body></html>'
  const scripts = ['document.getElementById("styled").style.color = "red"']
  const { document: doc } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts)
  expect(getElement<HTMLElement>(doc, '#styled').style.color).toBe('red')
})

test('executeScripts should handle script with toggle visibility', () => {
  const html = '<html><body><div id="menu" class="hidden">Menu Content</div><button id="toggle">Toggle</button></body></html>'
  const scripts = [
    `
    const menu = document.getElementById("menu");
    menu.classList.remove("hidden");
    menu.classList.add("visible");
    `,
  ]
  const { document: doc } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts)
  const menu = getElement(doc, '#menu')
  expect(menu.classList.contains('visible')).toBe(true)
  expect(menu.classList.contains('hidden')).toBe(false)
})

test('executeScripts should handle script that builds a table', () => {
  const html = '<html><body><table id="table"><thead><tr><th>Name</th><th>Age</th></tr></thead><tbody id="tbody"></tbody></table></body></html>'
  const scripts = [
    `
    const tbody = document.getElementById("tbody");
    const data = [["Alice", 30], ["Bob", 25]];
    for (const [name, age] of data) {
      const tr = document.createElement("tr");
      const td1 = document.createElement("td");
      td1.textContent = name;
      const td2 = document.createElement("td");
      td2.textContent = age;
      tr.appendChild(td1);
      tr.appendChild(td2);
      tbody.appendChild(tr);
    }
    `,
  ]
  const { document: doc } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts)
  const rows = doc.querySelectorAll('#tbody tr')
  expect(rows.length).toBe(2)
  expect(rows[0].children[0].textContent).toBe('Alice')
  expect(rows[1].children[0].textContent).toBe('Bob')
})

test('executeScripts should handle counter pattern', () => {
  const html = '<html><body><span id="count">0</span></body></html>'
  const scripts = [
    `
    const countEl = document.getElementById("count");
    let count = parseInt(countEl.textContent);
    count++;
    count++;
    count++;
    countEl.textContent = count.toString();
    `,
  ]
  const { document: doc } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts)
  expect(getElement(doc, '#count').textContent).toBe('3')
})

test('executeScripts with dispatchClickEvent should execute onclick handler and update textContent', () => {
  const html = '<html><body><button id="btn" onclick="someFunction(2)">Click me</button></body></html>'
  const scripts = [
    `
    window.someFunction = function(value) {
      document.getElementById("btn").textContent = value;
    };
    `,
  ]
  const { document: doc, window } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts)
  const button = getElement<HTMLElement>(doc, '#btn')

  // Initial state
  expect(button.textContent).toBe('Click me')

  // Dispatch click event
  DispatchClickEvent.dispatchClickEvent(button, window)

  // Verify textContent was updated by the onclick handler
  expect(button.textContent).toBe('2')
})

test('executeScripts with dispatchClickEvent should execute onclick handler and update textContent 2', () => {
  const html = '<html><body><button id="btn" onclick="someFunction(2)">Click me</button></body></html>'
  const scripts = [
    `
    function someFunction(value) {
      document.getElementById("btn").textContent = value;
    };
    `,
  ]
  const { document: doc, window } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts)
  const button = getElement<HTMLElement>(doc, '#btn')

  // Initial state
  expect(button.textContent).toBe('Click me')

  // Dispatch click event
  DispatchClickEvent.dispatchClickEvent(button, window)

  // Verify textContent was updated by the onclick handler
  expect(button.textContent).toBe('2')
})

test('executeScripts shares top-level var bindings between scripts and inline handlers', () => {
  const html =
    '<html><body><button id="walk" onclick="blueRobot.walk()">Walk</button><button id="stop" onclick="blueRobot.stop()">Stop</button></body></html>'
  const scripts = [
    'var Landscape = function () { this.name = "landscape" }',
    'var BlueRobot = function () { this.mode = "idle"; this.walk = function () { this.mode = "walk" }; this.stop = function () { this.mode = "idle" } }',
    'var landscape = new Landscape(); var blueRobot = new BlueRobot()',
  ]
  const { document, window } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts)
  const { blueRobot, landscape } = window as Window & { readonly blueRobot: { readonly mode: string }; readonly landscape: { readonly name: string } }

  expect(landscape.name).toBe('landscape')
  DispatchClickEvent.dispatchClickEvent(getElement(document, '#walk'), window)
  expect(blueRobot.mode).toBe('walk')
  DispatchClickEvent.dispatchClickEvent(getElement(document, '#stop'), window)
  expect(blueRobot.mode).toBe('idle')
})

test('executeScripts keeps top-level var bindings isolated between windows', () => {
  const first = ExecuteScripts.createWindowAndExecuteScripts('<html></html>', ['var Landscape = function () {}'])
  const second = ExecuteScripts.createWindowAndExecuteScripts('<html><body><p id="result"></p></body></html>', [
    "document.querySelector('#result').textContent = typeof Landscape",
  ])

  expect((first.window as Window & { readonly Landscape?: unknown }).Landscape).toBeDefined()
  expect(getElement(second.document, '#result').textContent).toBe('undefined')
})

test('executeScripts should set window.innerWidth and window.innerHeight', () => {
  const html = '<html><body><div id="result"></div></body></html>'
  const scripts = ['document.getElementById("result").textContent = window.innerWidth + "x" + window.innerHeight']
  const { document: doc } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts, 800, 600)
  expect(getElement(doc, '#result').textContent).toBe('800x600')
})

test('executeScripts should set globalThis.innerWidth and globalThis.innerHeight', () => {
  const html = '<html><body><div id="result"></div></body></html>'
  const scripts = ['document.getElementById("result").textContent = globalThis.innerWidth + "x" + globalThis.innerHeight']
  const { document: doc } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts, 1024, 768)
  expect(getElement(doc, '#result').textContent).toBe('1024x768')
})

test('executeScripts should have default innerWidth and innerHeight of 0', () => {
  const html = '<html><body><div id="result"></div></body></html>'
  const scripts = ['document.getElementById("result").textContent = window.innerWidth + "x" + window.innerHeight']
  const { document: doc } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts)
  expect(getElement(doc, '#result').textContent).toBe('0x0')
})

test('executeScripts should expose devicePixelRatio on window and globalThis', () => {
  const html = '<html><body><div id="window-result"></div><div id="global-result"></div></body></html>'
  const scripts = [
    'document.getElementById("window-result").textContent = String(window.devicePixelRatio)',
    'document.getElementById("global-result").textContent = String(globalThis.devicePixelRatio)',
  ]
  const { document: doc } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts)
  expect(getElement(doc, '#window-result').textContent).toBe('1')
  expect(getElement(doc, '#global-result').textContent).toBe('1')
})

test('executeScripts should expose CanvasRenderingContext2D for canvas scripts', () => {
  class MockCanvasRenderingContext2D {
    fillRect(): void {
      return
    }
  }

  const html = '<html><body><canvas id="canvas"></canvas><div id="result"></div></body></html>'
  const { document, window } = createWindow(html)
  const canvas = getElement(document, '#canvas') as unknown as { getContext: () => MockCanvasRenderingContext2D }
  const context = new MockCanvasRenderingContext2D()
  canvas.getContext = (): MockCanvasRenderingContext2D => context

  const { error } = executeScripts(window, document, [
    `
    const context = document.getElementById("canvas").getContext("2d")
    document.getElementById("result").textContent = String(context instanceof CanvasRenderingContext2D)
    `,
  ])

  expect(error).toBeNull()
  expect(getElement(document, '#result')?.textContent).toBe('true')
})

test('executeScripts should expose getComputedStyle on globalThis and window', () => {
  const html = `<html><head><style>:root { --grid: rgba(255,255,255,0.07); }</style></head><body><div id="global-result"></div><div id="window-result"></div></body></html>`
  const scripts = [
    `
    document.getElementById("global-result").textContent = getComputedStyle(document.documentElement).getPropertyValue("--grid").trim()
    document.getElementById("window-result").textContent = window.getComputedStyle(document.documentElement).getPropertyValue("--grid").trim()
    `,
  ]

  const { document: doc, error } = ExecuteScripts.createWindowAndExecuteScripts(html, scripts)

  expect(error).toBeNull()
  expect(getElement(doc, '#global-result')?.textContent).toBe('rgba(255,255,255,0.07)')
  expect(getElement(doc, '#window-result')?.textContent).toBe('rgba(255,255,255,0.07)')
})
