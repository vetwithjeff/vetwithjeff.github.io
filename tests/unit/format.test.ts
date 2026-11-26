import { describe, expect, it } from "vitest";
import { formatDose } from "../../src/lib/format";

describe("formatDose", () => {
  it("formata em pt-BR com duas casas", () => {
    expect(formatDose(3.7)).toBe("3,70");
    expect(formatDose(0)).toBe("0,00");
    expect(formatDose(12.345)).toBe("12,35");
  });
});
