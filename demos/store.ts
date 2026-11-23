"use client";

import { useCallback, useEffect, useReducer } from "react";

// Demo state lives only in the visitor's browser. Client-only: render demos with
// next/dynamic { ssr: false } so localStorage is read during the first render.

function load<S>(key: string): S | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as S) : null;
  } catch {
    return null;
  }
}

function save<S>(key: string, state: S) {
  try {
    window.localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // storage blocked or full: demo keeps working in memory
  }
}

type Reset<S> = { type: "__reset"; state: S };

export function useDemoStore<S, A extends { type: string }>(key: string, seed: () => S, reducer: (s: S, a: A) => S) {
  const [state, dispatch] = useReducer(
    (s: S, a: A | Reset<S>) => (a.type === "__reset" ? (a as Reset<S>).state : reducer(s, a as A)),
    undefined,
    () => load<S>(key) ?? seed(),
  );

  useEffect(() => {
    save(key, state);
  }, [key, state]);

  const reset = useCallback(() => dispatch({ type: "__reset", state: seed() }), [seed]);

  return [state, dispatch as (a: A) => void, reset] as const;
}

export function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
