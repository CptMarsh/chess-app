import { Chess, type Move } from "chess.js";
import type { CommandHandler } from "../../bus/bus.ts";
import { MATE, type LineState } from "../lineState.ts";
import type { JudgeYourMove } from "../messages.ts";
import { uciMove } from "../uciMove.ts";

const ALLOWED_LOSS = 20;
const CONTINUATION_MOVES = 6;

export class JudgeYourMoveHandler implements CommandHandler<JudgeYourMove> {
  readonly #state: LineState;

  constructor(state: LineState) {
    this.#state = state;
  }

  handle(command: JudgeYourMove) {
    const state = this.#state;
    const { candidates, yourScore, yourLine } = command.verdict;
    const { move: bestMove, score: bestScore } = candidates[0];
    const played = state.chess.history({ verbose: true }).at(-1)!;
    const sanOf = (move: string) => new Chess(played.before).move(uciMove(move)).san;
    const loss = bestScore - yourScore;
    const value = state.toWhiteSide(yourScore);
    if (played.lan !== bestMove && loss > ALLOWED_LOSS) {
      const best = bestMovesText(candidates.filter(({ score }) => bestScore - score <= ALLOWED_LOSS).map(({ move }) => sanOf(move)));
      const continuation = continuationOf(played.after, yourLine);
      this.#keepAsVariation(continuation, value);
      if (yourScore === -MATE) {
        state.message = `${played.san} allows mate. ${best}`;
      } else if (bestScore === MATE) {
        state.message = `${played.san} misses a mate. ${best}`;
      } else {
        state.message = `${played.san} loses ${(loss / 100).toFixed(1)} pawns. ${best}`;
      }
    } else {
      state.message = played.lan === bestMove ? "Best move." : `Good. ${bestMovesText([sanOf(bestMove)])}`;
      state.accuracy.correct += 1;
    }
    state.eval = value;
    state.accuracy.checked += 1;
    state.continueWith("waitingForReply");
  }

  #keepAsVariation(continuation: Move[], value: number) {
    const state = this.#state;
    let at = state.current;
    for (const { lan, san, after } of continuation) {
      at = state.childOf(at, lan)?.id ?? state.add({ parent: at, uci: lan, san, fen: after, percent: null, eval: value, lines: null, main: false });
    }
  }
}

function bestMovesText(sans: string[]): string {
  return sans.length === 1 ? `The best move was ${sans[0]}.` : `The best moves were ${sans.slice(0, -1).join(", ")} and ${sans.at(-1)}.`;
}

function continuationOf(fen: string, yourLine: string[]): Move[] {
  const chess = new Chess(fen);
  return yourLine.slice(1, 1 + CONTINUATION_MOVES).map((move) => chess.move(uciMove(move)));
}
