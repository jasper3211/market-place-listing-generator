import { describe, expect, it } from "vitest";
import { validateImageFile } from "@/lib/image";
import { MAX_IMAGE_BYTES } from "@/types/listing";

/**
 * Image validation tests (AC-18). validateImageFile only reads `type` and
 * `size`, so a lightweight stub avoids allocating multi-MB buffers.
 */
const fakeFile = (type: string, size: number) =>
  ({ type, size }) as unknown as File;

describe("validateImageFile", () => {
  it.each(["image/jpeg", "image/png", "image/webp"])(
    "accepts %s under the size cap",
    (type) => {
      expect(validateImageFile(fakeFile(type, 1_000))).toBeNull();
    }
  );

  it("rejects an unsupported type", () => {
    expect(validateImageFile(fakeFile("image/gif", 1_000))).toMatch(
      /JPG, PNG, or WEBP/
    );
  });

  it("rejects a file over the size cap", () => {
    expect(validateImageFile(fakeFile("image/png", MAX_IMAGE_BYTES + 1))).toMatch(
      /too large/i
    );
  });

  it("accepts a file exactly at the size cap (boundary)", () => {
    expect(validateImageFile(fakeFile("image/png", MAX_IMAGE_BYTES))).toBeNull();
  });
});
