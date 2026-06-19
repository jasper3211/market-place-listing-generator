"use client";

import { useCallback, useState } from "react";
import type {
  ApiError,
  ListingRequest,
  ListingResponse,
} from "@/types/listing";

interface GeneratorState {
  listing: ListingResponse | null;
  isLoading: boolean;
  error: string | null;
  /** Inputs of the last generation, so Regenerate can re-run them (AC-12). */
  lastInput: ListingRequest | null;
}

const INITIAL: GeneratorState = {
  listing: null,
  isLoading: false,
  error: null,
  lastInput: null,
};

async function requestListing(input: ListingRequest): Promise<ListingResponse> {
  const res = await fetch("/api/generate-listing", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as ApiError | null;
    throw new Error(data?.error ?? "Something went wrong. Please try again.");
  }

  return (await res.json()) as ListingResponse;
}

export function useListingGenerator() {
  const [state, setState] = useState<GeneratorState>(INITIAL);

  const run = useCallback(async (input: ListingRequest) => {
    setState((s) => ({ ...s, isLoading: true, error: null, lastInput: input }));
    try {
      const listing = await requestListing(input);
      setState((s) => ({ ...s, listing, isLoading: false }));
    } catch (err) {
      setState((s) => ({
        ...s,
        isLoading: false,
        error: err instanceof Error ? err.message : "Unexpected error.",
      }));
    }
  }, []);

  // AC-12 — re-run generation with the same inputs.
  const regenerate = useCallback(() => {
    if (state.lastInput) void run(state.lastInput);
  }, [run, state.lastInput]);

  return {
    ...state,
    generate: run,
    regenerate,
  };
}
