"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface Position { lat: number; lng: number; }

const DEFAULT_CENTER: [number, number] = [7.2571, 5.2058]; // Akure, Ondo State

// react-leaflet 5 dropped the default icon assets; configure them manually.
const driverIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function Recenter({ pos }: { pos: Position | null }) {
  const map = useMap();
  useEffect(() => {
    if (pos) map.setView([pos.lat, pos.lng], 14, { animate: true });
  }, [pos, map]);
  return null;
}

export function TrackingMap({ position }: { position: Position | null }) {
  const hasFix = position !== null;
  const center: [number, number] = hasFix ? [position.lat, position.lng] : DEFAULT_CENTER;

  return (
    <div className="h-[420px] w-full overflow-hidden rounded-md border">
      <MapContainer center={center} zoom={hasFix ? 14 : 8} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {hasFix && (
          <Marker position={[position.lat, position.lng]} icon={driverIcon}>
            <Popup>Driver is here</Popup>
          </Marker>
        )}
        <Recenter pos={position} />
      </MapContainer>
    </div>
  );
}
