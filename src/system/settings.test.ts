import { describe, expect, it } from "vitest";
import { defaults, parseSettings } from "./settings";

describe("parseSettings", () => {
  it("falls back to the defaults for missing or broken data", () => {
    expect(parseSettings(null)).toEqual(defaults);
    expect(parseSettings("nonsense")).toEqual(defaults);
  });

  it("keeps valid values and drops invalid ones", () => {
    expect(parseSettings({ openWith: "single", animations: "yes", startHere: false, extra: 1 })).toEqual({
      openWith: "single",
      animations: true,
      startHere: false,
    });
  });
});
