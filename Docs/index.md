---
type: index
title: Chess app
description: The start of the documentation of the chess app.
---

# Chess app

The chess app helps a person become better at chess. It runs only in the browser.

## Concepts
- [Command and query bus](command-query-bus.md): the router that sends each command and each query to its handler.
- [Line](line.md): the rules of one line and its move tree with variations, as commands and queries on the bus.
- [Lichess explorer](lichess-explorer.md): the adapter that gets the most common replies of a position from Lichess.
- [Settings store](settings.md): the adapter that keeps the Sound switch and the Rating and Color fields in the browser.
- [Piece sounds](sound.md): the adapter that plays the recorded move sound and capture sound with the Web Audio API.
- [Token store and token dialog](token.md): the adapter that keeps your Lichess token in the browser, and the dialog that asks you for it.
- [Stockfish engine](engine.md): the adapter that examines a position and scores a move with Stockfish in a Web Worker, one request at a time.
- [Trainer](trainer.md): the one async unit. It waits for the engine and the explorer, then sends a command with the result.
- [Deployment](deployment.md): the build, the base path `/chess-app/` and the workflow that publishes the app on GitHub Pages.
- [Trainer screen](trainer-screen.md): the screen that shows New line, the copy button and the cog with the rating, color and sound fields and the Change token button, the board, the eval bar with the eval number, the move list with its variations, the engine lines in explore mode, the message, the accuracy, and the status. It is dark, in the Darkwood style. It grows with the window on a big screen.

## Specs
- [Opening trainer](superpowers/specs/2026-10-23-opening-trainer-design.md): the design of the opening trainer.
- [Eval, accuracy, line length and Black](superpowers/specs/2026-10-24-eval-accuracy-length-black-design.md): the % of each opponent move, the eval and the eval bar, your accuracy, the line length, and Black as your color.
- [Try again, move list, eval number and dark mode](superpowers/specs/2026-10-24-try-again-move-list-dark-design.md): a maximum of 3 acceptable moves after a mistake, the move list at the side of the board with the arrow keys, the number on the eval bar, and dark mode.
- [Cog, variations and refutation](superpowers/specs/2026-10-25-cog-variations-refutation-design.md): the settings behind a cog button, variations in a move tree with delete, and the engine continuation that refutes a bad move.
- [Ask for the Lichess token](superpowers/specs/2026-10-25-lichess-token-design.md): the token dialog. The app keeps the token in the browser, so the build holds no token.
- [Publish on GitHub Pages](superpowers/specs/2026-10-25-github-pages-design.md): each push to `trunk` tests, builds and publishes the app.
- [Mobile view and navigation buttons](superpowers/specs/2026-10-25-mobile-view-design.md): on a narrow screen, the move list goes under the board. 4 buttons move through the moves, as the arrow keys do.
- [Engine lines in explore mode](superpowers/specs/2026-10-25-engine-lines-design.md): in explore mode, the panel shows the 3 best Stockfish lines of the position on the board.
- [Copy PGN](superpowers/specs/2026-10-25-copy-pgn-design.md): a button that puts the PGN of the move tree, with its variations, on the clipboard.
- [Reply source](superpowers/specs/2026-10-25-reply-source-design.md): the replies and their % come from the Lichess explorer or from your own games on chess.com. The rating works with each source. The Only Lichess spec replaces it.
- [Saved settings](superpowers/specs/2026-10-25-saved-settings-design.md): the app keeps the Rating, Color and Moves fields in the browser. With saved settings, the cog does not open when the app starts.
- [Big screen view](superpowers/specs/2026-10-26-big-screen-design.md): on a big screen, the board grows with the window. The panel gets 320 to 480 pixels. The text keeps its size.
- [Copy icon and Change token in the settings](superpowers/specs/2026-10-26-copy-icon-token-in-settings-design.md): Copy PGN is an icon next to the cog, and Change token is in the settings.
- [Piece sounds](superpowers/specs/2026-10-26-piece-sounds-design.md): a move sound and a capture sound when a move comes on the board, and a Sound switch in the cog.
- [Recorded piece sounds](superpowers/specs/2026-10-26-recorded-piece-sounds-design.md): the sounds are clicks from a real recording of chess pieces on a wooden board (CC0), in place of the synthesized knocks.
- [Lines without a fixed length](superpowers/specs/2026-12-26-lines-without-length-design.md): a line continues past the opening while Lichess has games at your level. Checkmate and stalemate also end it. The Moves field goes away.
- [Only Lichess](superpowers/specs/2026-12-27-only-lichess-design.md): the replies come only from the Lichess explorer. The chess.com source goes away.
- [Keep your move](superpowers/specs/2026-12-28-keep-your-move-design.md): a mistake stays on the board. The app names the best moves, shows the engine continuation, and the line goes on.

## Process
We use spec-driven development with a red-green-refactor loop. The unit specs are in `src/**/*.spec.ts` (Vitest). The e2e scenarios are in `e2e/features/` (Cucumber.js and Playwright).
