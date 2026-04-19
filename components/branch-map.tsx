"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

export type BranchMapData = {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string | null;
  lat: number;
  lng: number;
  isMain: boolean;
};

interface Props {
  branches: BranchMapData[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}

export default function BranchMap({ branches, selectedId, onSelect }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<import("leaflet").Map | null>(null);
  const markersRef = useRef<import("leaflet").Marker[]>([]);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Dynamic import to avoid SSR issues
    import("leaflet").then((L) => {
      if (!mapRef.current || mapInstanceRef.current) return;

      const map = L.map(mapRef.current, {
        center: [53.9045, 27.5615],
        zoom: 7,
        zoomControl: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      mapInstanceRef.current = map;

      // Custom marker icon using divIcon (no external CDN)
      const makeIcon = (isMain: boolean, isSelected: boolean) =>
        L.divIcon({
          html: `<div style="
            width: ${isMain ? 16 : 12}px;
            height: ${isMain ? 16 : 12}px;
            background: ${isSelected ? "#002D72" : isMain ? "#0959d2" : "#0959d2"};
            border: 2px solid white;
            border-radius: 50%;
            box-shadow: 0 2px 6px rgba(0,0,0,0.35);
            transition: transform 0.2s;
            transform: ${isSelected ? "scale(1.4)" : "scale(1)"};
          "></div>`,
          iconSize: [isMain ? 16 : 12, isMain ? 16 : 12],
          iconAnchor: [isMain ? 8 : 6, isMain ? 8 : 6],
          className: "",
        });

      branches.forEach((branch) => {
        const marker = L.marker([branch.lat, branch.lng], {
          icon: makeIcon(branch.isMain, branch.id === selectedId),
        }).addTo(map);

        marker.bindPopup(
          `<div style="font-family:sans-serif;font-size:13px;min-width:160px">
            <b style="color:#0959d2">${branch.name}</b><br/>
            <span style="color:#555">${branch.address}, ${branch.city}</span>
            ${branch.phone ? `<br/><span>${branch.phone}</span>` : ""}
          </div>`,
        );

        marker.on("click", () => onSelect?.(branch.id));
        markersRef.current.push(marker);
      });
    });

    return () => {
      mapInstanceRef.current?.remove();
      mapInstanceRef.current = null;
      markersRef.current = [];
    };
  }, []); // eslint-disable-line

  return (
    <div
      ref={mapRef}
      className="h-full w-full"
      style={{ minHeight: 240 }}
    />
  );
}
