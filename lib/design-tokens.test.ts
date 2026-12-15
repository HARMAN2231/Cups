import { readFileSync } from "fs";
import { describe, expect, it } from "vitest";

describe("Design.json", () => {
  it("keeps the color and shadow tokens in the theme", () => {
    const design = JSON.parse(readFileSync("Design.json", "utf8")) as {
      designTokens: {
        colors: Record<string, string>;
        shadows: Record<string, string>;
        radii: Record<string, number>;
      };
    };
    const css = readFileSync("app/globals.css", "utf8").toLowerCase();
    for (const value of Object.values(design.designTokens.colors)) {
      expect(css).toContain(value.toLowerCase());
    }
    for (const value of Object.values(design.designTokens.shadows)) {
      expect(css).toContain(value.toLowerCase());
    }
    for (const value of Object.values(design.designTokens.radii)) {
      expect(css).toContain(`${value}px`);
    }
  });
});
