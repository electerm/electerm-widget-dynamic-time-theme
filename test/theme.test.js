const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const pkg = require('../package.json')
const widget = pkg.electerm
const fields = Object.fromEntries(widget.configs.map(field => [field.name, field]))
const defaults = Object.fromEntries(widget.assets.settings.map(name => [name, fields[name].default]))
const ansi = [
  'black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white',
  'brightBlack', 'brightRed', 'brightGreen', 'brightYellow',
  'brightBlue', 'brightMagenta', 'brightCyan', 'brightWhite'
]

test('manifest enables a single auto-starting client widget with localized settings', () => {
  assert.equal(pkg.name, 'electerm-widget-' + widget.id)
  assert.equal(widget.version, pkg.version)
  assert.ok(pkg.tags.includes('theme'))
  assert.equal(widget.type, 'instance')
  assert.equal(widget.singleInstance, true)
  assert.equal(widget.persist, true)
  assert.equal(widget.autoRun, true)
  assert.equal(fields.autoRun.type, 'boolean')
  assert.equal(fields.autoRun.default, true)
  assert.deepEqual(widget.assets.settings, Object.keys(fields).filter(key => key !== 'autoRun'))
  assert.match(widget.name, /[a-z]/i)
  assert.match(widget.description, /[a-z]/i)
  const cn = widget.i18n.zh_cn
  const han = /\p{Script=Han}/u
  assert.match(cn.name, han)
  assert.match(cn.description, han)
  for (const field of widget.configs) {
    const translated = cn.configs[field.name]
    assert.match(field.label, /[a-z]/i)
    assert.match(field.description, /[a-z]/i)
    assert.match(translated.label, han)
    assert.match(translated.description, han)
    if (field.type === 'select') {
      assert.ok(field.choices.some(choice => choice.value === field.default))
      for (const choice of field.choices) {
        assert.match(choice.label, /[a-z]/i)
        assert.match(translated.choices[choice.value], han)
      }
    }
  }
})

const source = fs.readFileSync(path.join(__dirname, '..', widget.assets.js[0]), 'utf8')

function clock (hour, minute, overrides = {}) {
  let now = new Date(2026, 0, 15, hour, minute)
  class LocalDate extends Date {
    constructor () { super(now.getTime()) }
  }
  const hooks = new Set()
  let tick
  const electerm = {
    onThemeApply (fn) {
      // The host allocates a unique ID even when the callback is reused.
      const subscription = detail => fn(detail)
      hooks.add(subscription)
      return () => hooks.delete(subscription)
    }
  }
  vm.runInNewContext(source, {
    electerm,
    Date: LocalDate,
    setTimeout (fn, delay) {
      assert.ok(delay > 0 && delay <= 60000)
      assert.equal(tick, undefined)
      tick = fn
    }
  })
  function hook () {
    assert.equal(hooks.size, 1)
    return [...hooks][0]
  }
  function read () {
    const patch = hook()({ settings: Object.freeze({ ...defaults, ...overrides }) })
    assert.deepEqual(Object.keys(patch), ['themeConfig'])
    const colors = patch.themeConfig
    assert.deepEqual(Object.keys(colors).sort(), [...ansi, 'background', 'foreground', 'cursor', 'cursorAccent', 'selectionBackground'].sort())
    for (const value of Object.values(colors)) assert.match(value, /^#[0-9a-f]{6}$/i)
    return structuredClone(colors)
  }
  return {
    read,
    advance (hour, minute, changed = true) {
      const before = hook()
      now = new Date(2026, 0, 15, hour, minute)
      const run = tick
      tick = undefined
      run()
      assert.equal(hook() !== before, changed)
      return read()
    }
  }
}

test('follows the local clock across midnight and refreshes without a theme change', () => {
  const time = clock(13, 0)
  const peak = time.read()
  assert.equal(peak.background, '#243447')
  assert.equal(time.advance(19, 0).background, '#1e242e')
  time.advance(23, 59)
  time.advance(0, 0)
  assert.equal(time.advance(1, 0).background, '#181415')
  assert.deepEqual(time.advance(13, 0), peak)
})

test('custom peak and reduced range affect the full palette', () => {
  const time = clock(0, 0, { peakHour: 0, intensity: 'subtle' })
  const high = time.read()
  assert.equal(high.background, '#212c3b')
  const low = time.advance(12, 0)
  assert.equal(low.background, '#1b1c22')
  for (const key of ansi) assert.notEqual(low[key], high[key])
  assert.equal(clock(13, 0, { peakHour: -1 }).read().background, '#243447')
})
