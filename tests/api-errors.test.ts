import { afterEach, describe, expect, it, vi } from "vitest";
import { aiErrorResponse } from "@/lib/api-errors";

/**
 * Tests for the refactored section (review finding F1): the shared AI-error
 * mapping extracted from the three API routes. Covers happy path, edge cases,
 * and error/security states (AC-14, AC-20, AC-23, AC-15).
 */

const MESSAGES = {
  configuredMsg: "Not configured. Set OPENAI_API_KEY.",
  fallbackMsg: "Something went wrong. Try again.",
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("aiErrorResponse", () => {
  it("maps a missing OPENAI_API_KEY error to 503 + configured message", async () => {
    const res = aiErrorResponse(new Error("OPENAI_API_KEY is not configured"), MESSAGES);
    const body = await res.json();

    expect(res.status).toBe(503);
    expect(body.error).toBe(MESSAGES.configuredMsg);
  });

  it("maps a generic upstream error to 502 + fallback message", async () => {
    const res = aiErrorResponse(new Error("upstream timeout"), MESSAGES);
    const body = await res.json();

    expect(res.status).toBe(502);
    expect(body.error).toBe(MESSAGES.fallbackMsg);
  });

  it("includes `detail` in development for debugging", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const res = aiErrorResponse(new Error("boom"), MESSAGES);
    const body = await res.json();

    expect(body.detail).toBe("boom");
  });

  it("NEVER leaks `detail` in production (AC-15)", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const res = aiErrorResponse(new Error("sensitive internal trace"), MESSAGES);
    const body = await res.json();

    expect(body.detail).toBeUndefined();
    expect(body.error).toBe(MESSAGES.fallbackMsg);
  });

  it("handles a non-Error thrown value via String()", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const res = aiErrorResponse("plain string failure", MESSAGES);
    const body = await res.json();

    expect(res.status).toBe(502);
    expect(body.detail).toBe("plain string failure");
  });

  it("detects the key error even when wrapped in a larger message", async () => {
    const res = aiErrorResponse(
      new Error("Request failed: OPENAI_API_KEY missing in env"),
      MESSAGES
    );
    expect(res.status).toBe(503);
  });
});
