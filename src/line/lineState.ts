import { Chess } from "chess.js";
import type { Accuracy, Arrow, Candidate, Color, Status } from "./messages.ts";

export const MATE = 10000;

export class LineState {
  chess = new Chess();
  color: Color = "white";
  status: Status = "ended";
  message = "";
  arrows: Arrow[] = [];
  acceptable: Candidate[] = [];
  evals: (number | null)[] = [null];
  yourMoves = 0;
  percents: (number | null)[] = [];
  accuracy: Accuracy = { correct: 0, checked: 0 };

  get eval(): number | null {
    return this.evals.at(-1)!;
  }

  set eval(value: number | null) {
    this.evals[this.evals.length - 1] = value;
  }

  toWhiteSide(score: number): number {
    return this.color === "white" ? score : -score;
  }

  // Ends the line when the last move ended the game. If not, the line continues with the status.
  continueWith(status: Status) {
    if (this.chess.isCheckmate()) {
      this.eval = this.chess.turn() === "b" ? MATE : -MATE;
      this.end("Checkmate.");
    } else if (this.chess.isStalemate()) {
      this.eval = 0;
      this.end("Stalemate.");
    } else {
      this.status = status;
    }
  }

  end(text: string) {
    this.status = "ended";
    this.message = [this.message, text].filter((part) => part !== "").join(" ");
  }
}
