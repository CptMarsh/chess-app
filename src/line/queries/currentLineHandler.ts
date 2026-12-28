import type { QueryHandler } from "../../bus/bus.ts";
import type { LineState } from "../lineState.ts";
import type { CurrentLine, MoveNode } from "../messages.ts";

export class CurrentLineHandler implements QueryHandler<CurrentLine> {
  readonly #state: LineState;

  constructor(state: LineState) {
    this.#state = state;
  }

  handle() {
    const { chess, color, status, message, root, current } = this.#state;
    const legalMoves = new Map<string, string[]>();
    if (status === "yourMove") {
      for (const move of chess.moves({ verbose: true })) legalMoves.set(move.from, [...(legalMoves.get(move.from) ?? []), move.to]);
    }
    return { fen: chess.fen(), color, nodes: this.#nodesFrom(root), current, status, message, eval: this.#state.eval, accuracy: { ...this.#state.accuracy }, legalMoves };
  }

  #nodesFrom(id: number): MoveNode[] {
    const { children, ...node } = this.#state.nodes.get(id)!;
    return [node, ...children.flatMap((child) => this.#nodesFrom(child))];
  }
}
