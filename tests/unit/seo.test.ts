import { describe, expect, it } from "vitest";
import { robotsContent } from "../../src/lib/seo";

describe("robotsContent", () => {
  it("bloqueia indexacao enquanto nao ha CRMV", () => {
    expect(robotsContent(null)).toBe("noindex, nofollow");
    expect(robotsContent("")).toBe("noindex, nofollow");
  });
  it("libera quando o CRMV existe", () => {
    expect(robotsContent("1234")).toBeNull();
  });
});
