---
type: spec
title: Only Lichess
description: The replies come only from the Lichess explorer. The chess.com source, its Source and Username fields and its stored settings go away.
tags: [spec, explorer, lichess, settings]
---

# Only Lichess

This spec replaces the [Reply source](2026-10-25-reply-source-design.md) spec. It also changes the chess.com decision of the [Lines without a fixed length](2026-12-26-lines-without-length-design.md) spec.

## Goal
The opponent plays the common moves of your rating band on Lichess. There is no source to choose.

## Changes
| Unit | Change |
|---|---|
| `src/explorer/` | `ChessComExplorer` and `SourceExplorer` go away. The trainer gets the `LichessExplorer`. |
| `src/settings/` | `source`, `username` and `save` go away. The app ignores the old keys `replySource` and `chessComUsername` in the browser. |
| `src/ui/` | The **Source** and **Username** fields go away. The cog has Rating, Color, Sound and **Change token**. |
| `src/main.ts` | The token dialog opens at the start when there is no token. |

## Tests
- `e2e/features/opening-trainer.feature`: the cog has only the fields Rating, Color and Sound. The 4 chess.com scenarios go away.
- The unit specs of the 2 explorers and the source cases of `src/settings/settings.spec.ts` go away.
