"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { DataCenter, LayerType } from "@/lib/types";
import LayerPill from "./LayerPill";

// Leaflet must be loaded client-side only
const MapContainer = dynamic(
  () => import("react-leaflet").then((m) => m.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import("react-leaflet").then((m) => m.TileLayer),
  { ssr: false }
);
const Popup = dynamic(
  () => import("react-leaflet").then((m) => m.Popup),
  { ssr: false }
);
const Marker = dynamic(
  () => import("react-leaflet").then((m) => m.Marker),
  { ssr: false }
);

// react-leaflet-cluster
const MarkerClusterGroup = dynamic(
  () => import("react-leaflet-cluster").then((m) => m.default),
  { ssr: false }
);

const LAYER_COLORS: Record<LayerType, string> = {
  point: "#3b82f6",
  building: "#10b981",
  campus: "#8b5cf6",
};

interface Props {
  data: DataCenter[];
  /** All data for layer toggle counts */
  allData: DataCenter[];
}

const ALL_LAYERS: LayerType[] = ["point", "building", "campus"];

export default function MapView({ data, allData }: Props) {
  const [activeLayers, setActiveLayers] = useState<Set<LayerType>>(new Set(ALL_LAYERS));
  const [search, setSearch] = useState("");
  const [leafletLoaded, setLeafletLoaded] = useState(false);
  const mapRef = useRef<import("leaflet").Map | null>(null);

  useEffect(() => {
    // Ensure leaflet CSS is loaded
    if (typeof window !== "undefined") {
      import("leaflet/dist/leaflet.css" as string);
      setLeafletLoaded(true);
    }
  }, []);

  const toggleLayer = (layer: LayerType) => {
    setActiveLayers((prev) => {
      const next = new Set(prev);
      if (next.has(layer)) {
        next.delete(layer);
      } else {
        next.add(layer);
      }
      return next;
    });
  };

  const layerCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const dc of allData) {
      counts[dc.layer] = (counts[dc.layer] ?? 0) + 1;
    }
    return counts;
  }, [allData]);

  const filtered = useMemo(() => {
    let result = data.filter((dc) => activeLayers.has(dc.layer));
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (dc) =>
          (dc.name ?? "").toLowerCase().includes(q) ||
          (dc.operator ?? "").toLowerCase().includes(q) ||
          dc.state.toLowerCase().includes(q)
      );
    }
    return result;
  }, [data, activeLayers, search]);

  if (!leafletLoaded) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-100">
        <p className="text-slate-500">Loading map…</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 56px)" }}>
      {/* Map toolbar */}
      <div className="bg-white border-b border-slate-200 px-4 py-2 flex flex-wrap gap-3 items-center z-10">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter markers by name, operator, state…"
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {ALL_LAYERS.map((layer) => (
            <button
              key={layer}
              onClick={() => toggleLayer(layer)}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-md border font-medium transition-colors ${
                activeLayers.has(layer)
                  ? "border-transparent text-white"
                  : "bg-white text-slate-400 border-slate-200"
              }`}
              style={
                activeLayers.has(layer)
                  ? { backgroundColor: LAYER_COLORS[layer], borderColor: LAYER_COLORS[layer] }
                  : undefined
              }
            >
              {layer}
              <span className="opacity-80">({layerCounts[layer] ?? 0})</span>
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-500 ml-auto">
          {filtered.length.toLocaleString()} markers
        </span>
      </div>

      {/* Map */}
      <div className="flex-1">
        <MapContainer
          center={[38.5, -96]}
          zoom={4}
          style={{ height: "100%", width: "100%" }}
          ref={mapRef}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MarkerClusterGroup chunkedLoading>
            {filtered.map((dc) => (
              <MarkerWithPopup key={dc.fid} dc={dc} />
            ))}
          </MarkerClusterGroup>
        </MapContainer>
      </div>
    </div>
  );
}

function MarkerWithPopup({ dc }: { dc: DataCenter }) {
  const [L, setL] = useState<typeof import("leaflet") | null>(null);

  useEffect(() => {
    import("leaflet").then((leaflet) => {
      leaflet.default.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
        iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
        shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      });
      setL(leaflet.default);
    });
  }, []);

  if (!L) return null;

  const color = LAYER_COLORS[dc.layer] ?? "#64748b";
  const icon = L.divIcon({
    className: "",
    html: `<div style="background:${color};width:10px;height:10px;border-radius:50%;border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.4)"></div>`,
    iconSize: [10, 10],
    iconAnchor: [5, 5],
  });

  return (
    <Marker position={[dc.lat, dc.lon]} icon={icon}>
      <Popup>
        <div className="text-sm min-w-[180px]">
          <p className="font-semibold text-slate-800 mb-1">
            {dc.name ?? <em>Unnamed data center</em>}
          </p>
          <p className="text-slate-600 text-xs mb-0.5">
            {dc.operator ?? "Unknown operator"}
          </p>
          <p className="text-slate-500 text-xs mb-0.5">
            {dc.county}, {dc.state_abb}
          </p>
          {dc.sqft != null && dc.sqft > 0 && (
            <p className="text-slate-500 text-xs mb-0.5">
              {dc.sqft.toLocaleString()} sqft
            </p>
          )}
          <LayerPill layer={dc.layer} small />
          <div className="mt-2">
            <Link
              href={`/centers/${dc.id}`}
              className="text-blue-600 hover:text-blue-800 text-xs underline"
            >
              View details →
            </Link>
          </div>
        </div>
      </Popup>
    </Marker>
  );
}
