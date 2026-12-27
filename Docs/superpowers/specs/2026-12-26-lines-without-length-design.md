---
type: spec
title: Lines without a fixed length
description: The design of lines that continue past the opening. A line continues while Lichess has games at your level, then it stops. Checkmate and stalemate also end a line.
tags: [spec, line, explorer, checkmate, stalemate]
---

# Lines without a fixed length

This spec changes the [Eval, accuracy, line length and Black](2026-10-24-eval-accuracy-length-black-design.md) spec, the [Cog, variations and refutation](2026-10-25-cog-variations-refutation-design.md) spec and the [Saved settings](2026-10-25-saved-settings-design.md) spec. The parts that this spec does not name stay the same.

## Goal
You practice more than the opening. The opponent plays the common moves of your rating band as long as Lichess has data. Then the line stops.

## Decisions
| Subject | Decision |
|---|---|
| Length | There is no length. The `Moves` field goes away. |
| End of the data | The line ends when Lichess has no games at your level for the position. The minimum is 1 game. |
| Opponent moves | From the Lichess explorer, with the same rule as now: a random move from the 5 most common moves. A move with more games has a higher chance. |
| Your chess.com games | This source stays. With it, the line ends when your games have no more moves. The [Only Lichess](2026-12-27-only-lichess-design.md) spec changes this decision: the source goes away. |
| Saved settings | The app keeps the rating and the color. It ignores a saved number of moves. |
| Judge | Stockfish, as now. |
| End of the game | Checkmate and stalemate end the line, after your move and after a reply. |
| Download of the Lichess database | No. The explorer has the data that we need. |

With a minimum of 1 game, the last replies of a line can be the moves of one person. This is accepted.

## Facts that we checked (2026-12-26)
- The explorer uses the rated games of Lichess. Its importer keeps the first 50 plies of each game (`src/bin/pgn_to_parquet.rs` in `lichess-org/lila-openingexplorer`, the default of `max_ply`). Thus a line has a maximum of approximately 25 moves for each side.
- The standard rated games are 8.4 billion games in 2.67 TB of compressed files (`database.lichess.org`).

## Changes
| Unit | Change |
|---|---|
| `src/line/` | `StartLine(rating, color)` has no `moves`. The error about the number of moves goes away. |
| `src/line/` | After your move, checkmate ends the line with `Checkmate.` and stalemate ends it with `Stalemate.` In all other conditions the status is `waitingForReply`. |
| `src/line/` | `PlayReply` uses the same end rules. Checkmate sets the eval to 10000 when White gives mate and to -10000 when Black gives mate. Stalemate sets the eval to 0. The node gets empty engine lines. Thus the engine gets no position without legal moves. |
| `src/trainer/` | `start(rating, color)` has no `moves`. |
| `src/settings/` | `LineSettings` has no `moves`. |
| `src/ui/` | The `Moves` field goes away. |

The explorer and the engine do not change. An empty list of replies already ends the line with `No games at your level after this position.`

## Tests
| Spec | Cases |
|---|---|
| `src/line/line.spec.ts` | The line continues after your fifth move. A reply that gives checkmate ends the line, for White and for Black. Stalemate ends the line, after your move and after a reply. The cases about the number of moves go away. |
| `src/trainer/trainer.spec.ts` | The engine and the explorer are not asked after a reply that gives checkmate. The cases about the number of moves go away. |
| `src/settings/settings.spec.ts` | Saved line settings with a number of moves keep the rating and the color. |
| `e2e/features/opening-trainer.feature` | The line ends when Lichess has no more games. This scenario replaces the 2 scenarios about the number of moves. |

## Not included
- A minimum number of games of more than 1.
- Draws by repetition, by the 50-move rule or by insufficient material.
- A choice of promotion piece.
