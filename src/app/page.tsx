import fs from "fs";
import path from "path";
import Link from "next/link";
import type { DataCenter } from "@/lib/types";

function loadData(): DataCenter[] {
  const filePath = path.join(process.cwd(), "public", "data", "data_centers.json");
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as DataCenter[];
}

function formatNumber(n: number) {
  return n.toLocaleString("en-US");
}

export default function HomePage() {
  const data = loadData();

  const totalCount = data.length;
  const uniqueStates = new Set(data.map((d) => d.state_abb)).size;
  const totalSqft = data
    .filter((d) => d.sqft != null && d.sqft > 0)
    .reduce((sum, d) => sum + (d.sqft ?? 0), 0);

  // Top 10 states by count
  const stateCounts = new Map<string, number>();
  for (const dc of data) {
    stateCounts.set(dc.state_abb, (stateCounts.get(dc.state_abb) ?? 0) + 1);
  }
  const topStates = Array.from(stateCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);
  const maxStateCount = topStates[0]?.[1] ?? 1;

  // Top 10 operators by count
  const operatorCounts = new Map<string, number>();
  for (const dc of data) {
    if (dc.operator && dc.operator.trim()) {
      operatorCounts.set(dc.operator.trim(), (operatorCounts.get(dc.operator.trim()) ?? 0) + 1);
    }
  }
  const topOperators = Array.from(operatorCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);
  const maxOperatorCount = topOperators[0]?.[1] ?? 1;

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Hero */}
      <div className="bg-slate-900 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="mb-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300 uppercase tracking-widest">
              <span className="w-4 h-px bg-blue-400 inline-block" />
              Open Data · PNNL IM3 Atlas
            </span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
            US Data Center Atlas
          </h1>
          <p className="text-lg text-slate-300 max-w-2xl mb-10">
            Every existing US data center, derived from OpenStreetMap + PNNL&apos;s IM3 atlas.
            Search, filter, and map <strong className="text-white">{formatNumber(totalCount)}</strong> facilities
            across <strong className="text-white">{uniqueStates} states</strong>.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/list"
              className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-500 transition-colors"
            >
              View Table →
            </Link>
            <Link
              href="/map"
              className="px-6 py-3 bg-slate-700 text-white font-semibold rounded-md hover:bg-slate-600 transition-colors"
            >
              View Map →
            </Link>
            <Link
              href="/about"
              className="px-6 py-3 border border-slate-600 text-slate-300 font-semibold rounded-md hover:bg-slate-800 transition-colors"
            >
              About the Data
            </Link>
          </div>
        </div>
      </div>

      {/* Summary stats */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-12">
          <StatCard label="Total data centers" value={formatNumber(totalCount)} />
          <StatCard label="States covered" value={String(uniqueStates)} />
          <StatCard label="Total mapped sqft" value={formatNumber(totalSqft)} note="building + campus layers" />
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Top states */}
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">
              Top 10 States by Count
            </h2>
            <div className="space-y-2">
              {topStates.map(([abb, count]) => (
                <div key={abb} className="flex items-center gap-2">
                  <span className="w-8 text-xs font-semibold text-slate-600 font-mono">{abb}</span>
                  <div className="flex-1 bg-slate-100 rounded-sm h-5 relative overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 bg-blue-500 rounded-sm"
                      style={{ width: `${(count / maxStateCount) * 100}%` }}
                    />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-700">
                      {count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top operators */}
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">
              Top 10 Operators by Count
            </h2>
            <div className="space-y-2">
              {topOperators.map(([op, count]) => (
                <div key={op} className="flex items-center gap-2">
                  <span className="w-28 text-xs text-slate-600 truncate" title={op}>{op}</span>
                  <div className="flex-1 bg-slate-100 rounded-sm h-5 relative overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 bg-emerald-500 rounded-sm"
                      style={{ width: `${(count / maxOperatorCount) * 100}%` }}
                    />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-700">
                      {count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA cards */}
        <div className="grid sm:grid-cols-3 gap-4">
          <CtaCard
            href="/list"
            icon="📋"
            title="View Table"
            desc="Search, filter, sort, and export all 1,479 data centers with advanced filtering."
          />
          <CtaCard
            href="/map"
            icon="🗺️"
            title="View Map"
            desc="Interactive full-screen map with clustering. Click any marker for details."
          />
          <CtaCard
            href="/about"
            icon="📄"
            title="About the Data"
            desc="Data source, licensing, caveats, and PNNL acknowledgment."
          />
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5">
      <p className="text-2xl font-bold text-slate-900 tabular-nums">{value}</p>
      <p className="text-sm text-slate-600 mt-1">{label}</p>
      {note && <p className="text-xs text-slate-400 mt-0.5">{note}</p>}
    </div>
  );
}

function CtaCard({ href, icon, title, desc }: { href: string; icon: string; title: string; desc: string }) {
  return (
    <Link
      href={href}
      className="block bg-white border border-slate-200 rounded-lg p-6 hover:border-blue-400 hover:shadow-md transition-all group"
    >
      <span className="text-2xl mb-3 block">{icon}</span>
      <h3 className="font-semibold text-slate-900 mb-1 group-hover:text-blue-700">{title}</h3>
      <p className="text-sm text-slate-500">{desc}</p>
    </Link>
  );
}
