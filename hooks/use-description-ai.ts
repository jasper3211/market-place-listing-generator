"use client";

import { useCallback, useRef, useState } from "react";
import type {
  ApiError,
  DescriptionResponse,
  ImproveDescriptionRequest,
  ImproveDescriptionResponse,
} from "@/types/listing";

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as ApiError | null;
    // `detail` is present only in development — prefer it for debugging.
    throw new Error(
      data?.detail ?? data?.error ?? "Something went wrong. Please try again."
    );
  }
  return (await res.json()) as T;
}

/**
 * Drives the two AI description actions (AC-19 / AC-22).
 * `describeFromImages` returns the new description string; `improve` returns the
 * structured { improvedDescription, improvements[] } result so the form can show
 * both the new text and a summary of what changed. Both return null on failure.
 * Separate loading flags so buttons disable independently.
 */
export function useDescriptionAi() {
  const [isDescribing, setIsDescribing] = useState(false);
  const [isImproving, setIsImproving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Synchronous in-flight locks. State updates are async, so rapid double-clicks
  // can re-enter a handler before the disabled button re-renders; these refs
  // reject concurrent requests on the same tick and guarantee a single call.
  const describingRef = useRef(false);
  const improvingRef = useRef(false);

  const describeFromImages = useCallback(
    async (images: string[]): Promise<string | null> => {
      if (describingRef.current) return null;
      describingRef.current = true;
      setError(null);
      setIsDescribing(true);
      try {
        const data = await postJson<DescriptionResponse>(
          "/api/describe-image",
          { images }
        );
        return data.description;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Image analysis failed.");
        return null;
      } finally {
        describingRef.current = false;
        setIsDescribing(false);
      }
    },
    []
  );

  const improve = useCallback(
    async (
      payload: ImproveDescriptionRequest
    ): Promise<ImproveDescriptionResponse | null> => {
      // Ignore additional clicks while a request is already in flight.
      if (improvingRef.current) return null;
      improvingRef.current = true;
      setError(null);
      setIsImproving(true);
      try {
        return await postJson<ImproveDescriptionResponse>(
          "/api/improve-description",
          payload
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : "Improvement failed.");
        return null;
      } finally {
        improvingRef.current = false;
        setIsImproving(false);
      }
    },
    []
  );

  return {
    describeFromImages,
    improve,
    isDescribing,
    isImproving,
    error,
    clearError: () => setError(null),
  };
}
