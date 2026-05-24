"use client";

import { useCallback, useState } from "react";
import type { DataCenter, FilterState, LayerType } from "@/lib/types";

interface Props {
  allData: DataCenter[];
  filters: FilterState;
  onChange: (filters: FilterState) => void;
}

const ALL_LAYERS: LayerType[] = ["point", "building", "campus"];

export default function FilterBar({ allData, filters, onChange }: Props) {
  const [stateDropdownOpen, setStateDropdownOpen] = useState(false);

  // Compute sorted state list with counts from all data
  const stateMap = new Map<string, { name: string; count: number }>();
  for (const dc of allData) {
    const existing = stateMap.get(dc.state_abb);
    if (existing) {
      existing.count++;
    } else {
      stateMap.set(dc.state_abb, { name: dc.state, count: 1 });
    }
  }
  const sortedStates = Array.from(stateMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]));

  const toggleState = useCallback(
    (abb: string) => {
      const next = filters.states.includes(abb)
        ? filters.states.filter((s) => s !== abb)
        : [...filters.states, abb];
      onChange({ ...filters, states: next });
    },
    [filters, onChange]
  );

  const toggleLayer = useCallback(
    (layer: LayerType) => {
      const next = filters.layers.includes(layer)
        ? filters.layers.filter((l) => l !== layer)
        : [...filters.layers, layer];
      onChange({ ...filters, layers: next });
    },
    [filters, onChange]
  );

  const clearAll = () => {
    onChange({ search: "", states: [], layers: [], hasOperator: null, hasSize: null });
  };

  const hasAnyFilter =
    filters.search.trim() ||
    filters.states.length > 0 ||
    filters.layers.length > 0 ||
    filters.hasOperator !== null ||
    filters.hasSize !== null;

  return (
    <div className="bg-white border-b border-slate-200">
      {/* Search + primary controls */}
      <div className="max-w-full px-4 py-3 flex flex-wrap gap-3 items-center">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search name, operator, county…"
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
          />
          {filters.search && (
            <button
              onClick={() => onChange({ ...filters, search: "" })}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              ×
            </button>
          )}
        </div>

        {/* State multi-select */}
        <div className="relative">
          <button
            onClick={() => setStateDropdownOpen((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-2 text-sm rounded-md border transition-colors ${
              filters.states.length > 0
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
            }`}
          >
            State
            {filters.states.length > 0 && (
              <span className="bg-white text-blue-700 rounded-full px-1.5 py-0.5 text-xs font-bold leading-none">
                {filters.states.length}
              </span>
            )}
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {stateDropdownOpen && (
            <div className="absolute top-full left-0 mt-1 z-50 w-64 max-h-80 overflow-y-auto bg-white border border-slate-200 rounded-md shadow-lg">
              <div className="sticky top-0 bg-white border-b border-slate-100 px-3 py-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">States</span>
                <button
                  onClick={() => {
                    onChange({ ...filters, states: [] });
                    setStateDropdownOpen(false);
                  }}
                  className="text-xs text-blue-600 hover:text-blue-800"
                >
                  Clear
                </button>
              </div>
              {sortedStates.map(([abb, { name, count }]) => (
                <label
                  key={abb}
                  className="flex items-center gap-2 px-3 py-1.5 hover:bg-slate-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={filters.states.includes(abb)}
                    onChange={() => toggleState(abb)}
                    className="rounded border-slate-300 text-blue-600"
                  />
                  <span className="text-sm text-slate-700 flex-1">{name}</span>
                  <span className="text-xs text-slate-400 font-mono">{count}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Layer chips */}
        <div className="flex items-center gap-1">
          {ALL_LAYERS.map((layer) => (
            <button
              key={layer}
              onClick={() => toggleLayer(layer)}
              className={`px-2.5 py-1.5 text-xs rounded-md border font-medium transition-colors ${
                filters.layers.includes(layer)
                  ? layer === "point"
                    ? "bg-blue-600 text-white border-blue-600"
                    : layer === "building"
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-violet-600 text-white border-violet-600"
                  : "bg-white text-slate-600 border-slate-300 hover:bg-slate-50"
              }`}
            >
              {layer}
            </button>
          ))}
        </div>

        {/* Operator / Size toggles */}
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              onChange({ ...filters, hasOperator: filters.hasOperator === true ? null : true })
            }
            className={`px-2.5 py-1.5 text-xs rounded-md border font-medium transition-colors ${
              filters.hasOperator === true
                ? "bg-slate-700 text-white border-slate-700"
                : "bg-white text-slate-600 border-slate-300 hover:bg-slate-50"
            }`}
          >
            Has operator
          </button>
          <button
            onClick={() =>
              onChange({ ...filters, hasSize: filters.hasSize === true ? null : true })
            }
            className={`px-2.5 py-1.5 text-xs rounded-md border font-medium transition-colors ${
              filters.hasSize === true
                ? "bg-slate-700 text-white border-slate-700"
                : "bg-white text-slate-600 border-slate-300 hover:bg-slate-50"
            }`}
          >
            Has size
          </button>
        </div>

        {hasAnyFilter && (
          <button
            onClick={clearAll}
            className="text-xs text-red-600 hover:text-red-800 underline underline-offset-2 ml-auto"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Active filters bar */}
      {hasAnyFilter && (
        <div className="px-4 pb-2 flex flex-wrap gap-1.5 items-center">
          <span className="text-xs text-slate-500 font-medium">Active:</span>
          {filters.search.trim() && (
            <ActiveChip
              label={`"${filters.search.trim()}"`}
              onRemove={() => onChange({ ...filters, search: "" })}
            />
          )}
          {filters.states.map((s) => (
            <ActiveChip key={s} label={s} onRemove={() => toggleState(s)} />
          ))}
          {filters.layers.map((l) => (
            <ActiveChip key={l} label={l} onRemove={() => toggleLayer(l)} />
          ))}
          {filters.hasOperator !== null && (
            <ActiveChip
              label={filters.hasOperator ? "Has operator" : "No operator"}
              onRemove={() => onChange({ ...filters, hasOperator: null })}
            />
          )}
          {filters.hasSize !== null && (
            <ActiveChip
              label={filters.hasSize ? "Has size" : "No size"}
              onRemove={() => onChange({ ...filters, hasSize: null })}
            />
          )}
        </div>
      )}

      {/* Close dropdown on outside click */}
      {stateDropdownOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setStateDropdownOpen(false)}
        />
      )}
    </div>
  );
}

function ActiveChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700">
      {label}
      <button onClick={onRemove} className="text-blue-500 hover:text-blue-800 font-bold leading-none">
        ×
      </button>
    </span>
  );
}
