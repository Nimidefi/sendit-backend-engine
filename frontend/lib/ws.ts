"use client";

import { useEffect, useRef, useState } from "react";
import type { TrackingMessage } from "./types";

export const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8000";

export type TrackingState = {
  status: "connecting" | "open" | "closed" | "error";
  lastMessage: TrackingMessage | null;
  /** Last known (lat, lng) — convenience for the map. */
  position: { lat: number; lng: number } | null;
};

/**
 * Subscribes to /ws/tracking/{orderId}?token=... and exposes the latest
 * payload plus a derived `position` for the map.
 */
export function useTrackingSocket(orderId: number | null, token: string | null): TrackingState {
  const [state, setState] = useState<TrackingState>({
    status: "connecting",
    lastMessage: null,
    position: null,
  });
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (orderId == null || !token) {
      setState((s) => ({ ...s, status: "closed" }));
      return;
    }

    const url = `${WS_URL}/ws/tracking/${orderId}?token=${encodeURIComponent(token)}`;
    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => setState((s) => ({ ...s, status: "open" }));
    ws.onerror = () => setState((s) => ({ ...s, status: "error" }));
    ws.onclose = () => setState((s) => ({ ...s, status: "closed" }));
    ws.onmessage = (e) => {
      try {
        const msg: TrackingMessage = JSON.parse(e.data);
        const position =
          typeof msg.latitude === "number" && typeof msg.longitude === "number"
            ? { lat: msg.latitude, lng: msg.longitude }
            : null;
        setState({ status: "open", lastMessage: msg, position });
      } catch {
        // ignore non-JSON frames
      }
    };

    return () => {
      ws.close();
      wsRef.current = null;
    };
  }, [orderId, token]);

  return state;
}
