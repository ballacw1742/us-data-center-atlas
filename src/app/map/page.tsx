"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type { DataCenter } from "@/lib/types";

// MapView is fully client-side (Leaflet)
const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center bg-slate-100" style={{ height: "calc(100vh - 56px)" }}>
      <p className="text-slate-500">Loading map…</p>
    </div>
  ),
});

export default function MapPage() {
  const [data, setData] = useState<DataCenter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/data/data_centers.json")
      .then((r) => r.json())
      .then((d: DataCenter[]) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center bg-slate-100" style={{ height: "calc(100vh - 56px)" }}>
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-500">Loading map data…</p>
        </div>
      </div>
    );
  }

  return <MapView data={data} allData={data} />;
}
