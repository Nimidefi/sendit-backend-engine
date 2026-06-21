"use client";

import { useEffect, useRef } from "react";
import { useAuthStore } from "@/lib/auth-store";
import { WS_URL } from "@/lib/ws";
import type { OrderStatus } from "@/lib/types";

/**
 * Driver-side helper: while the order is in an "in motion" status, opens
 * a WebSocket to the tracking endpoint and pushes {lat, lng} updates from
 * navigator.geolocation every 5s. Closes on unmount or terminal status.
 */
export function GpsPublisher({
  orderId,
  status,
}: {
  orderId: number;
  status: OrderStatus;
}) {
  const token = useAuthStore((s) => s.token);
  const wsRef = useRef<WebSocket | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const active = status === "accepted" || status === "picked_up" || status === "in_transit";

  useEffect(() => {
    if (!active || !token) return;
    if (typeof window === "undefined" || !navigator.geolocation) return;

    const url = `${WS_URL}/ws/tracking/${orderId}?token=${encodeURIComponent(token)}`;
    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => {
      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(
              JSON.stringify({
                lat: pos.coords.latitude,
                lng: pos.coords.longitude,
              }),
            );
          }
        },
        (err) => {
          console.warn("Geolocation error:", err.message);
        },
        { enableHighAccuracy: true, maximumAge: 4000, timeout: 10000 },
      );
    };
    ws.onerror = () => {
      // best-effort: nothing to do, ws.close will fire too
    };

    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      watchIdRef.current = null;
      ws.close();
      wsRef.current = null;
    };
  }, [orderId, status, active, token]);

  if (!active) return null;
  return (
    <div className="rounded-md border border-sky-200 bg-sky-50 p-2 text-xs text-sky-900">
      GPS sharing is active while this order is in motion. The sender sees your location on the map.
    </div>
  );
}
