import type { CommandHandler } from "../../bus/bus.ts";
import type { LineState } from "../lineState.ts";
import type { PlayReply } from "../messages.ts";

const PICKED_REPLIES = 5;

export class PlayReplyHandler implements CommandHandler<PlayReply> {
  readonly #state: LineState;
  readonly #random: () => number;

  constructor(state: LineState, random: () => number) {
    this.#state = state;
    this.#random = random;
  }

  handle(command: PlayReply) {
    const { replies } = command;
    if (replies.length === 0) {
      this.#state.end("No games at your level after this position.");
      return;
    }
    const state = this.#state;
    // The other moves from here are the continuation of a mistake. Their % tells how often a player finds them.
    for (const id of state.nodes.get(state.current)!.children) {
      const node = state.nodes.get(id)!;
      node.percent = replies.find(({ uci }) => uci === node.uci)?.percent ?? 0;
    }
    const common = replies.slice(0, PICKED_REPLIES);
    const total = common.reduce((sum, reply) => sum + reply.games, 0);
    const target = this.#random() * total;
    let running = 0;
    const picked = common.find((reply) => (running += reply.games) > target) ?? common[0];
    const { uci, percent } = picked;
    state.playMain(uci, percent);
    state.continueWith("checkingPosition");
  }
}
