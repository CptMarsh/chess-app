import type { Color } from "../line/messages.ts";

const SOUND = "pieceSound";
const LINE = "lineSettings";

// The text of the Rating field, as you typed it, and the Color field.
export type LineSettings = { rating: string; color: Color };

// The browser can block localStorage. Then the store keeps the settings only in memory.
export class SettingsStore {
  readonly #storage: () => Storage;
  #sound = true;
  #line: LineSettings | null = null;

  constructor(storage: () => Storage) {
    this.#storage = storage;
    try {
      this.#sound = storage().getItem(SOUND) !== "off";
      this.#line = lineOf(storage().getItem(LINE));
    } catch {
      // The defaults stay.
    }
  }

  line(): LineSettings | null {
    return this.#line;
  }

  sound(): boolean {
    return this.#sound;
  }

  saveSound(on: boolean): void {
    this.#sound = on;
    try {
      this.#storage().setItem(SOUND, on ? "on" : "off");
    } catch {
      // The sound setting stays in memory only.
    }
  }

  saveLine(line: LineSettings): void {
    this.#line = { ...line };
    try {
      this.#storage().setItem(LINE, JSON.stringify(this.#line));
    } catch {
      // The line settings stay in memory only.
    }
  }
}

function lineOf(text: string | null): LineSettings | null {
  if (text === null) return null;
  try {
    const { rating, color } = JSON.parse(text) as Record<string, unknown>;
    if (typeof rating !== "string" || (color !== "white" && color !== "black")) return null;
    return { rating, color };
  } catch {
    return null;
  }
}
