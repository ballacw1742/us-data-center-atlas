"use client";

import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import type { DataCenter, FilterState } from "@/lib/types";
import { applyFilters } from "@/lib/filters";
import FilterBar from "@/components/FilterBar";
import DataTable from "@/components/DataTable";

const INITIAL_FILTERS: FilterState = {
  search: "",
  states: [],
  layers: [],
  hasOperator: null,
  hasSize: null,
};

export default function ListPage() {
  const [allData, setAllData] = useState<DataCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    fetch("/data/data_centers.json")
      .then((r) => r.json())
      .then((d: DataCenter[]) => {
        setAllData(d);
        setLoading(false);
      })
      .catch((e: unknown) => {
        setError(String(e));
        setLoading(false);
      });
  }, []);

  const handleFilterChange = useCallback((next: FilterState) => {
    // Debounce the search field only
    if (next.search !== filters.search) {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
      searchTimeout.current = setTimeout(() => {
        setDebouncedSearch(next.search);
      }, 200);
    } else {
      setDebouncedSearch(next.search);
    }
    setFilters(next);
  }, [filters.search]);

  const filteredData = useMemo(() => {
    if (allData.length === 0) return [];
    return applyFilters(allData, { ...filters, search: debouncedSearch });
  }, [allData, filters, debouncedSearch]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-500">Loading data centers…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="text-center text-red-600">
          <p className="font-semibold">Failed to load data</p>
          <p className="text-sm mt-1">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col" style={{ minHeight: "calc(100vh - 56px - 56px)" }}>
      <div className="border-b border-slate-200 bg-white px-4 py-4">
        <h1 className="text-xl font-bold text-slate-900">Data Center Table</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Browse, search, and filter all US data centers from the IM3 Atlas dataset.
        </p>
      </div>
      <FilterBar allData={allData} filters={filters} onChange={handleFilterChange} />
      <div className="flex-1 overflow-hidden">
        <DataTable data={filteredData} totalCount={allData.length} />
      </div>
    </div>
  );
}
