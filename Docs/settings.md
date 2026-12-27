---
type: component
title: Settings store
description: The settings store keeps the Sound switch and the Rating and Color fields in the browser.
resource: src/settings/settings.ts
tags: [settings, storage, sound, line]
---

# Settings store

`SettingsStore` is an adapter over `Storage`, as the [token store](token.md). It does not use the bus.

`new SettingsStore(storage)` gets a function that gives a `Storage`. `src/main.ts` gives `() => localStorage`. A browser can block `localStorage`, and then reading it throws an error. Thus the store calls the function in a `try`.

| Method | Result |
|---|---|
| `sound()` | `true` or `false`: the piece sounds are on or off. At the start, the store reads the key `pieceSound` once. Only `off` gives `false`, so the sounds are on by default. |
| `saveSound(on)` | It keeps the value in memory, then writes `on` or `off` to `pieceSound`. If the write throws an error, the value stays in memory only. |
| `line()` | The line settings `{ rating, color }`, or `null`. `rating` is the text of the field, as you typed it. `color` is `white` or `black`. At the start, the store reads the key `lineSettings` once and parses its JSON. It ignores other fields, for example the `moves` of an earlier version of the app. A missing key, a text that is not JSON, a field of the wrong type or a color that is not `white` or `black` gives `null`. |
| `saveLine(line)` | It keeps a copy in memory, then writes it as JSON to `lineSettings`. If the write throws an error, it stays in memory only. |

The **Rating** and **Color** fields of the [trainer screen](trainer-screen.md) call `saveLine` at each change, and the screen opens the cog at the start only when `line()` is `null`. The **Sound** field calls `saveSound` at each change, and the screen reads `sound()` before each [piece sound](sound.md).
## Tests
`src/settings/settings.spec.ts` (Vitest) tests `sound`, `saveSound`, `line` and `saveLine`, also with a blocked `localStorage` and a refused write.
