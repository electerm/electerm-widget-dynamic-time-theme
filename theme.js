/* global electerm */
const midnight = {
  background: '#181415',
  foreground: '#d9c6aa',
  cursor: '#eeb376',
  cursorAccent: '#181415',
  selectionBackground: '#4b3834',
  black: '#95837f',
  red: '#ee8f79',
  green: '#b8c885',
  yellow: '#e8bc75',
  blue: '#99b3d2',
  magenta: '#d6a0b6',
  cyan: '#8ac3b6',
  white: '#d3c4b8',
  brightBlack: '#b39f98',
  brightRed: '#ffad92',
  brightGreen: '#d4e69e',
  brightYellow: '#ffd895',
  brightBlue: '#b2cfea',
  brightMagenta: '#ecc1d0',
  brightCyan: '#a3e2cb',
  brightWhite: '#eedbc6'
}

const midday = {
  background: '#243447',
  foreground: '#ecf5ff',
  cursor: '#81eaff',
  cursorAccent: '#243447',
  selectionBackground: '#415e79',
  black: '#9eafc2',
  red: '#ff939b',
  green: '#85e6ad',
  yellow: '#f5d786',
  blue: '#85c4ff',
  magenta: '#d6a9ff',
  cyan: '#7fdfed',
  white: '#dfeafb',
  brightBlack: '#b8c9df',
  brightRed: '#ffb8bf',
  brightGreen: '#b3ffcf',
  brightYellow: '#ffefa4',
  brightBlue: '#addaff',
  brightMagenta: '#eacfff',
  brightCyan: '#a2f5ff',
  brightWhite: '#ffffff'
}

let settings
let applied

function hour (value, fallback) {
  return Number.isInteger(value) && value >= 0 && value < 24 ? value : fallback
}

function phase (now) {
  const peak = hour(settings.peakHour, 13)
  const minutes = (now.getHours() - peak) * 60 + now.getMinutes()
  const amplitude = settings.intensity === 'subtle' ? 0.25 : 0.5
  return 0.5 + amplitude * Math.cos(Math.PI * minutes / 720)
}

function blend (from, to, amount) {
  let hex = '#'
  for (let i = 1; i < 7; i += 2) {
    const a = parseInt(from.slice(i, i + 2), 16)
    const b = parseInt(to.slice(i, i + 2), 16)
    hex += Math.round(a + (b - a) * amount).toString(16).padStart(2, '0')
  }
  return hex
}

function applyTheme (detail) {
  settings = detail.settings
  applied = phase(new Date())
  const themeConfig = {}
  for (const key of Object.keys(midnight)) {
    themeConfig[key] = blend(midnight[key], midday[key], applied)
  }
  return { themeConfig }
}

// Electerm runs hooks on subscription and on theme changes. Register the
// replacement first so the host never has to show the unmodified theme.
let unsubscribe = electerm.onThemeApply(applyTheme)

function checkClock () {
  const now = new Date()
  if (settings && phase(now) !== applied) {
    const previous = unsubscribe
    unsubscribe = electerm.onThemeApply(applyTheme)
    previous()
  }
  setTimeout(checkClock, 60000 - (now.getSeconds() * 1000 + now.getMilliseconds()))
}

// The widget worker and its timer are destroyed together when stopped.
checkClock()
