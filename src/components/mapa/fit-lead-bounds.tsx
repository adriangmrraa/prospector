"use client";
import { useEffect } from "react";
import { useMap } from "react-leaflet";

export default function FitLeadBounds({ positions }: { positions: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (positions.length > 1) map.fitBounds(positions, { padding: [36, 36], maxZoom: 15, animate: false });
    else if (positions.length === 1) map.setView(positions[0], 15, { animate: false });
  }, [map, positions]);
  return null;
}
