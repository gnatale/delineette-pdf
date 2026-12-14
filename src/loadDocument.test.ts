import { describe, expect, it } from "vitest";

import { loadDocument } from "./loadDocument.js";

describe("loadDocument", () => {
  it("throws when the worker URL was never set", async () => {
    await expect(loadDocument(new Uint8Array())).rejects.toThrow(
      /worker URL was never set/,
    );
  });
});
