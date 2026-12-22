import { describe, expect, it } from "vitest";

import { cn } from "@/lib/utils.js";

describe("cn", () => {
  it("lets a later shadow class replace the theme's shadow-card", () => {
    expect(cn("bg-card shadow-card", "shadow-none")).toBe(
      "bg-card shadow-none",
    );
  });
});
