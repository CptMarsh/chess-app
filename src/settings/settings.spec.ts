import { test } from "vitest";
import {
  givenABlockedStorage, givenAStorageThatRefusesWrites, givenAStorageWith, thenTheLineIs, thenTheSoundIs, thenTheStoredLineIs,
  thenTheStoredSoundIs, whenYouSaveTheLine, whenYouSaveTheSound,
} from "./settings.steps.ts";

test.each([[{}, true], [{ pieceSound: "on" }, true], [{ pieceSound: "loud" }, true], [{ pieceSound: "off" }, false]])(
  "The stored sound %j gives %s", (stored, on) => thenTheSoundIs(givenAStorageWith(stored), on));

test("A blocked storage gives the sound on", () => thenTheSoundIs(givenABlockedStorage(), true));

test.each([[false, "off"], [true, "on"]])("A saved sound %s is written as %s", (on, value) => {
  const store = givenAStorageWith({});
  whenYouSaveTheSound(store, on);
  thenTheSoundIs(store, on);
  thenTheStoredSoundIs(store, value);
});

test("A refused write keeps the sound in memory", () => {
  const store = givenAStorageThatRefusesWrites();
  whenYouSaveTheSound(store, false);
  thenTheSoundIs(store, false);
});

const LINE = { rating: "1450", color: "black" } as const;

test("No stored line settings give null", () => thenTheLineIs(givenAStorageWith({}), null));

test("The stored line settings are read", () => thenTheLineIs(givenAStorageWith({ lineSettings: JSON.stringify(LINE) }), LINE));

test("Stored line settings from before keep the rating and the color, without the moves", () =>
  thenTheLineIs(givenAStorageWith({ lineSettings: JSON.stringify({ ...LINE, moves: "5" }) }), LINE));

test.each(["not json", "null", "[]", '{"rating":"1450"}', '{"rating":"1450","color":"red"}', '{"rating":1450,"color":"white"}'])(
  "The stored line settings %j give null", (text) => thenTheLineIs(givenAStorageWith({ lineSettings: text }), null));

test("A blocked storage gives no line settings", () => thenTheLineIs(givenABlockedStorage(), null));

test("Saved line settings are written", () => {
  const store = givenAStorageWith({});
  whenYouSaveTheLine(store, LINE);
  thenTheLineIs(store, LINE);
  thenTheStoredLineIs(store, JSON.stringify(LINE));
});

test("A refused write keeps the line settings in memory", () => {
  const store = givenAStorageThatRefusesWrites();
  whenYouSaveTheLine(store, LINE);
  thenTheLineIs(store, LINE);
});
