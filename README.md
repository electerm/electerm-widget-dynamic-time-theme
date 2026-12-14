# Dynamic Time Theme

English | [简体中文](README_CN.md)

Keep a dark terminal while its colors gradually shift from warm brown at night to cool slate during the day. The widget recalculates the background, text, cursor, selection and 16 ANSI colors every minute using the device’s local time. Electerm’s interface and saved themes stay unchanged.

## Install

Use an Electerm build that supports `electerm.onThemeApply`. Open **Settings → Widgets → Import** and paste this repository name.

```text
electerm/electerm-widget-dynamic-time-theme
```

You can also select a local clone with **Import folder**. The widget starts on first import with **Start with Electerm** enabled.

## Adjust the daily cycle

- **Brightest hour** defaults to 13. Enter a whole local hour from 0 to 23. The warmest, darkest point is 12 hours later. Invalid values use 13.
- **Variation** defaults to **Full**. Choose **Subtle** to use the middle half of the color range.

| Local time with default settings | Background | Text |
| --- | --- | --- |
| 01:00 · Warmest | `#181415` | `#d9c6aa` |
| 13:00 · Coolest | `#243447` | `#ecf5ff` |

The 24-hour curve slows near each extreme. Adjacent minutes can produce the same rounded color. For a light background by day and dark by night, use [Auto Day/Night Theme](https://github.com/electerm/electerm-widget-auto-day-night-theme).

## Change settings or stop

1. Under **Settings → Widgets → Running instances**, stop **Dynamic Time Theme**.
2. Select **Dynamic Time Theme** in the widget list and adjust the settings.
3. Click **Start**. Electerm remembers your choices.

Stopping the widget restores the underlying colors immediately. To keep it off after restarting Electerm, disable auto-run under **Running instances** before stopping it. If multiple widgets set the same colors, the last one started takes precedence. Use one full terminal theme at a time.

## Development

[theme.js](theme.js) runs in Electerm’s widget worker and returns only terminal colors. Run `npm test` with Node.js 24 to check the manifest, translations and theme behavior. No dependencies are required.
