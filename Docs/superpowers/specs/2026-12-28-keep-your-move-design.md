---
type: spec
title: Keep your move
description: A mistake stays on the board. The app names the best moves, shows the engine continuation, and the line goes on.
tags: [spec, line, mistake, variations, refutation]
---

# Keep your move

This spec replaces the take back, the second move and the arrows of the [Try again](2026-10-24-try-again-move-list-dark-design.md) spec, and the place of the refutation in the [Cog, variations and refutation](2026-10-25-cog-variations-refutation-design.md) spec.

## Goal
You can play your own system. A move that is not the best move can be a good choice when few opponents find the answer. Thus the app tells you about the mistake, but it does not take back your move.

## Behavior
1. After a mistake (a loss of more than 20 centipawns), your move stays in the line, and the opponent replies from Lichess as after each other move.
2. The message gives the loss and the best moves: `Ba6 loses 6.4 pawns. The best moves were Nf3, Nc3 and Bc4.` It stays until your next move.
3. The engine continuation (a maximum of 6 moves) is a variation after your move: `2. Ba6 Nf6 (48%) (2... Nxa6 3. Nf3 d5)`.
4. When the opponent or you play a move of the continuation, that move becomes a move of the line. The tree never has the same move two times under one position. The rest of the continuation stays as a variation.
5. The accuracy does not change its rule: a mistake is checked, but not correct.
6. To try a different move, go back to the position before the mistake and play it there. It becomes a variation.

## Changes
| Unit | Change |
|---|---|
| `src/line/` | The status `tryAgain`, the acceptable moves and the arrows go away. `JudgeYourMove` keeps your move. `PlayYourMove` and `PlayReply` make a variation move a main move when it is already in the tree. |
| `src/trainer/` | No change in the code. After a mistake, the prepare steps get the reply. |
| `src/ui/` | The status text `try again` and the green arrows go away. |

## Tests
- `src/line/line.spec.ts`: the messages, the eval, the continuation, the end rules after a mistake, and a continuation move that the opponent or you play.
- `src/trainer/trainer.spec.ts`: after a mistake, the trainer gets the reply.
- `e2e/features/opening-trainer.feature`: after a mistake, you see the continuation and the line goes on.
