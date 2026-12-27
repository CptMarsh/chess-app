import { expect } from "vitest";
import { attachLine } from "./line.ts";
import {
  CurrentLine,
  JudgePosition,
  JudgeYourMove,
  LineBus,
  PlayReply,
  PlayYourMove,
  StartLine,
  StopLine,
  type Color,
  type LineView,
  type PlayedMove,
  type Reply,
  type Verdict,
} from "./messages.ts";

type TestLine = { bus: LineBus; error?: unknown };

export function givenNoLine(random = 0): TestLine {
  const bus = new LineBus();
  attachLine(bus, () => random);
  return { bus };
}

export function givenANewLine(rating: number, random = 0): TestLine {
  const line = givenNoLine(random);
  line.bus.send(new StartLine(rating, "white"));
  line.bus.send(new JudgePosition(0));
  return line;
}

export function whenYouStartALine(line: TestLine, rating: number, color: Color = "white") {
  try {
    line.bus.send(new StartLine(rating, color));
  } catch (error) {
    line.error = error;
  }
}

export function givenALineAfter(moves: string[], color: Color = "white"): TestLine {
  const line = givenNoLine();
  line.bus.send(new StartLine(1450, color));
  if (color === "white") line.bus.send(new JudgePosition(0));
  moves.forEach((move, index) => {
    if (index % 2 === (color === "white" ? 0 : 1)) {
      line.bus.send(new PlayYourMove(move));
      if (index > 1) line.bus.send(new JudgeYourMove({ candidates: [{ move, score: 0 }], yourScore: 0 }));
    } else {
      line.bus.send(new PlayReply([{ uci: move, san: "", games: 1, percent: 1 }]));
      line.bus.send(new JudgePosition(0));
    }
  });
  return line;
}

export function whenTheEngineExamines(line: TestLine, score: number) {
  line.bus.send(new JudgePosition(score));
}

export function whenTheEngineGives(line: TestLine, verdict: Verdict) {
  line.bus.send(new JudgeYourMove(verdict));
}

export function whenTheEngineGivesAVerdictThatThrows(line: TestLine, verdict: Verdict) {
  try {
    line.bus.send(new JudgeYourMove(verdict));
  } catch (error) {
    line.error = error;
  }
}

export function thenTheLineThrew(line: TestLine) {
  expect(line.error).toBeInstanceOf(Error);
}

export function whenYouPlay(line: TestLine, move: string) {
  line.bus.send(new PlayYourMove(move));
}

export function whenTheReplyIsPickedFrom(line: TestLine, replies: Reply[]) {
  line.bus.send(new PlayReply(replies));
}

export function whenTheLineStops(line: TestLine, message: string) {
  line.bus.send(new StopLine(message));
}

export function thenTheLineIs(line: TestLine, expected: Partial<Omit<LineView, "moves">> & { moves?: string[] }) {
  const view = line.bus.ask(new CurrentLine());
  expect({ ...view, moves: view.moves.map(({ san }) => san) }).toMatchObject(expected);
}

export function thenTheMovesAre(line: TestLine, moves: Pick<PlayedMove, "san" | "percent">[]) {
  expect(line.bus.ask(new CurrentLine()).moves.map(({ san, percent }) => ({ san, percent }))).toEqual(moves);
}

export function thenTheFenAfterMoveIs(line: TestLine, index: number, fen: string) {
  expect(line.bus.ask(new CurrentLine()).moves[index].fen).toBe(fen);
}

export function thenTheEvalsAre(line: TestLine, startEval: number | null, evals: (number | null)[]) {
  const view = line.bus.ask(new CurrentLine());
  expect({ startEval: view.startEval, evals: view.moves.map((move) => move.eval) }).toEqual({ startEval, evals });
}

export function thenTheLegalMovesFrom(line: TestLine, square: string, targets: string[]) {
  const moves = line.bus.ask(new CurrentLine()).legalMoves.get(square) ?? [];
  expect([...moves].sort()).toEqual([...targets].sort());
}

export function thenTheLegalMovesAre(line: TestLine, moves: Record<string, string[]>) {
  expect(Object.fromEntries(line.bus.ask(new CurrentLine()).legalMoves)).toEqual(moves);
}

export function thenThereAreNoLegalMoves(line: TestLine) {
  expect(line.bus.ask(new CurrentLine()).legalMoves.size).toBe(0);
}

export function thenYouGetTheError(line: TestLine, message: string) {
  expect(line.error).toEqual(new Error(message));
}
