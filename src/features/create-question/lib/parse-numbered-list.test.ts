import { describe, expect, it } from "vite-plus/test";
import { NUMBERED_LIST_ERROR, parseNumberedList } from "./parse-numbered-list";

describe("parseNumberedList", () => {
  it("should parse items that start with N. markers", () => {
    expect(parseNumberedList("1. First\n2. Second")).toEqual({
      ok: true,
      value: ["First", "Second"],
    });
  });

  it("should parse items that start with N) markers", () => {
    expect(parseNumberedList("1) First\n2) Second")).toEqual({
      ok: true,
      value: ["First", "Second"],
    });
  });

  it("should keep continuation lines on the current item", () => {
    expect(parseNumberedList("1. First line\nmore detail\n2. Second")).toEqual({
      ok: true,
      value: ["First line\nmore detail", "Second"],
    });
  });

  it("should reject empty text", () => {
    expect(parseNumberedList("   ")).toEqual({
      ok: false,
      error: NUMBERED_LIST_ERROR,
    });
  });

  it("should reject non-numbered text", () => {
    expect(parseNumberedList("First\nSecond")).toEqual({
      ok: false,
      error: NUMBERED_LIST_ERROR,
    });
  });

  it("should reject text that starts before the first numbered item", () => {
    expect(parseNumberedList("Intro\n1. First")).toEqual({
      ok: false,
      error: NUMBERED_LIST_ERROR,
    });
  });

  it("should reject numbered markers with empty bodies", () => {
    expect(parseNumberedList("1.   \n2.   ")).toEqual({
      ok: false,
      error: NUMBERED_LIST_ERROR,
    });
  });
});
