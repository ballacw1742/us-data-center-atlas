"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import type { DataCenter } from "@/lib/types";
import LayerPill from "@/components/LayerPill";
import StatePill from "@/components/StatePill";

// Mini map is client-only
const MiniMap = dynamic(() => import("./MiniMap"), {
  ssr: false,
  loading: () => <div className="h-64 bg-slate-100 rounded-lg animate-pulse" />,
});

export default function CenterDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [allData, setAllData] = useState<DataCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/data/data_centers.json")
      .then((r) => r.json())
      .then((d: DataCenter[]) => {
        setAllData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const dc = allData.find((d) => d.id === id);

  const copyCoords = () => {
    if (!dc) return;
    navigator.clipboard.writeText(`${dc.lat}, ${dc.lon}`).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!dc) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900 mb-4">Data center not found</h1>
        <p className="text-slate-500 mb-6">ID &quot;{id}&quot; doesn&apos;t match any record in the dataset.</p>
        <Link href="/list" className="text-blue-600 hover:text-blue-800 underline">
          ← Back to table
        </Link>
      </div>
    );
  }

  const displayName = dc.name ?? "Unnamed data center";

  /**
   * OSM link note:
   * The `id` field in the dataset has its layer prefix stripped.
   * The original OSM IDs follow the pattern: node/<id>, way/<id>, or relation/<id>.
   * Since we don't have the prefix, we use the OSM search URL as a fallback.
   * See: https://www.openstreetmap.org/search?query=<id>
   */
  const osmUrl = `https://www.openstreetmap.org/search?query=${encodeURIComponent(dc.id)}`;

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-slate-500 mb-6">
          <Link href="/list" className="hover:text-slate-700">Table</Link>
          <span className="mx-2">›</span>
          <span className="text-slate-700">{displayName}</span>
        </nav>

        {/* Hero */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-sm">
          <div className="flex flex-wrap items-start gap-3 mb-2">
            <h1 className="text-2xl font-bold text-slate-900 flex-1">{displayName}</h1>
            <div className="flex items-center gap-2">
              <StatePill state={dc.state} stateAbb={dc.state_abb} />
              <LayerPill layer={dc.layer} />
            </div>
          </div>
          <p className="text-slate-600 text-lg">
            {dc.operator ?? <span className="italic text-slate-400">Unknown operator</span>}
          </p>
          <p className="text-slate-500 text-sm mt-1">
            {dc.county}, {dc.state}
          </p>
        </div>

        {/* Mini map */}
        <div className="mb-6">
          <MiniMap lat={dc.lat} lon={dc.lon} name={displayName} layer={dc.layer} />
        </div>

        {/* Metadata table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm mb-6">
          <table className="min-w-full text-sm">
            <tbody className="divide-y divide-slate-100">
              <MetaRow label="Layer">
                <LayerPill layer={dc.layer} />
              </MetaRow>
              <MetaRow label="Coordinates">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs">{dc.lat.toFixed(6)}, {dc.lon.toFixed(6)}</span>
                  <button
                    onClick={copyCoords}
                    className="text-xs text-blue-600 hover:text-blue-800 border border-blue-200 rounded px-1.5 py-0.5"
                  >
                    {copied ? "Copied!" : "Copy"}
                  </button>
                </div>
              </MetaRow>
              {dc.sqft != null && dc.sqft > 0 && (
                <MetaRow label="Sqft">
                  <span className="font-mono tabular-nums">{dc.sqft.toLocaleString()}</span>
                </MetaRow>
              )}
              <MetaRow label="State">
                <Link
                  href={`/list?state=${dc.state_abb}`}
                  className="text-blue-600 hover:text-blue-800"
                >
                  {dc.state} ({dc.state_abb})
                </Link>
              </MetaRow>
              <MetaRow label="County">{dc.county}</MetaRow>
              {dc.operator && (
                <MetaRow label="Operator">
                  <Link
                    href={`/list?operator=${encodeURIComponent(dc.operator)}`}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    {dc.operator}
                  </Link>
                </MetaRow>
              )}
              <MetaRow label="OSM ID">
                <span className="font-mono text-xs">{dc.id}</span>
              </MetaRow>
              {dc.ref && (
                <MetaRow label="OSM Ref">
                  <span className="font-mono text-xs">{dc.ref}</span>
                </MetaRow>
              )}
              <MetaRow label="FID">{dc.fid}</MetaRow>
            </tbody>
          </table>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          <a
            href={osmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm bg-slate-700 text-white rounded-md hover:bg-slate-600 transition-colors"
          >
            View on OpenStreetMap ↗
          </a>
          <Link
            href={`/list`}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm border border-slate-300 rounded-md hover:bg-slate-50 transition-colors text-slate-700"
          >
            ← Back to table
          </Link>
        </div>
      </div>
    </div>
  );
}

function MetaRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <tr>
      <td className="px-5 py-3 text-slate-500 font-medium w-36 whitespace-nowrap bg-slate-50">{label}</td>
      <td className="px-5 py-3 text-slate-800">{children}</td>
    </tr>
  );
}
