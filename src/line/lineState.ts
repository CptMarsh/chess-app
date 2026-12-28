import { Chess } from "chess.js";
import type { Accuracy, Color, MoveNode, Status } from "./messages.ts";
import { uciMove } from "./uciMove.ts";

export type TreeNode = MoveNode & { children: number[] };

export const MATE = 10000;

export class LineState {
  chess = new Chess();
  color: Color = "white";
  status: Status = "ended";
  message = "";
  yourMoves = 0;
  accuracy: Accuracy = { correct: 0, checked: 0 };
  nodes = new Map<number, TreeNode>();
  root = 0;
  current = 0;
  #nextId = 0;

  constructor() {
    this.newTree();
  }

  get eval(): number | null {
    return this.nodes.get(this.current)!.eval;
  }

  set eval(value: number | null) {
    this.nodes.get(this.current)!.eval = value;
  }

  toWhiteSide(score: number): number {
    return this.color === "white" ? score : -score;
  }

  newTree() {
    this.nodes = new Map();
    this.root = this.add({ parent: null, uci: "", san: "", fen: this.chess.fen(), percent: null, eval: null, lines: null, main: true });
    this.current = this.root;
  }

  add(node: Omit<MoveNode, "id">): number {
    const id = this.#nextId++;
    this.nodes.set(id, { ...node, id, children: [] });
    if (node.parent !== null) {
      const parent = this.nodes.get(node.parent)!;
      if (node.main) parent.children.unshift(id);
      else parent.children.push(id);
    }
    return id;
  }

  childOf(id: number, uci: string): TreeNode | undefined {
    return this.nodes.get(id)!.children.map((child) => this.nodes.get(child)!).find((child) => child.uci === uci);
  }

  // A move that is already a variation becomes the main move, and keeps its eval, its lines and the moves under it.
  playMain(uci: string, percent: number | null) {
    const move = this.chess.move(uciMove(uci));
    const known = this.childOf(this.current, move.lan);
    if (known) {
      const parent = this.nodes.get(this.current)!;
      parent.children = [known.id, ...parent.children.filter((id) => id !== known.id)];
      known.main = true;
      known.percent = percent;
      this.current = known.id;
      return;
    }
    this.current = this.add({ parent: this.current, uci: move.lan, san: move.san, fen: move.after, percent, eval: null, lines: null, main: true });
  }

  remove(id: number) {
    const node = this.nodes.get(id)!;
    for (const child of node.children) this.remove(child);
    this.nodes.delete(id);
    if (node.parent !== null) {
      const parent = this.nodes.get(node.parent);
      if (parent) parent.children = parent.children.filter((child) => child !== id);
    }
  }

  // Ends the line when the last move ended the game. If not, the line continues with the status.
  continueWith(status: Status) {
    if (this.chess.isCheckmate()) {
      this.#endGame(this.chess.turn() === "b" ? MATE : -MATE, "Checkmate.");
    } else if (this.chess.isStalemate()) {
      this.#endGame(0, "Stalemate.");
    } else {
      this.status = status;
    }
  }

  // The position has no legal moves, so it has no engine lines.
  #endGame(value: number, text: string) {
    this.eval = value;
    this.nodes.get(this.current)!.lines = [];
    this.end(text);
  }

  end(text: string) {
    this.status = "ended";
    this.message = [this.message, text].filter((part) => part !== "").join(" ");
  }
}
