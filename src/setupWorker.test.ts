import { GlobalWorkerOptions } from "pdfjs-dist";
import { describe, expect, it } from "vitest";

import { ensurePdfWorker } from "./setupWorker.js";

describe("ensurePdfWorker", () => {
  it("rejects an empty URL, then keeps the first URL", () => {
    expect(() => ensurePdfWorker("")).toThrow(/non-empty/);
    ensurePdfWorker("/pdf.worker.min.mjs");
    expect(GlobalWorkerOptions.workerSrc).toBe("/pdf.worker.min.mjs");
    ensurePdfWorker("/other.mjs");
    expect(GlobalWorkerOptions.workerSrc).toBe("/pdf.worker.min.mjs");
  });
});
