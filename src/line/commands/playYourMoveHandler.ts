import type { CommandHandler } from "../../bus/bus.ts";
import type { LineState } from "../lineState.ts";
import type { PlayYourMove } from "../messages.ts";

export class PlayYourMoveHandler implements CommandHandler<PlayYourMove> {
  readonly #state: LineState;

  constructor(state: LineState) {
    this.#state = state;
  }

  handle(command: PlayYourMove) {
    const state = this.#state;
    state.playMain(command.move, null);
    state.yourMoves += 1;
    state.message = "";
    state.status = state.yourMoves === 1 ? "waitingForReply" : "checkingYourMove";
  }
}
