/**
 * Pure filter, search, and sort functions for the data center dataset.
 * These are kept side-effect-free for easy unit testing.
 */

import type { DataCenter, FilterState, SortState } from "./types";

/**
 * Apply all active filters and search to the full dataset.
 * Returns a new filtered array; does NOT mutate the input.
 */
export function applyFilters(data: DataCenter[], filters: FilterState): DataCenter[] {
  let result = data;

  // Free-text search: name, operator, county (case-insensitive substring)
  if (filters.search.trim()) {
    const q = filters.search.trim().toLowerCase();
    result = result.filter((dc) => {
      const name = (dc.name ?? "").toLowerCase();
      const operator = (dc.operator ?? "").toLowerCase();
      const county = (dc.county ?? "").toLowerCase();
      return name.includes(q) || operator.includes(q) || county.includes(q);
    });
  }

  // State filter (multi-select — empty array = no filter)
  if (filters.states.length > 0) {
    const stateSet = new Set(filters.states);
    result = result.filter((dc) => stateSet.has(dc.state_abb));
  }

  // Layer filter (multi-select — empty array = no filter)
  if (filters.layers.length > 0) {
    const layerSet = new Set(filters.layers);
    result = result.filter((dc) => layerSet.has(dc.layer));
  }

  // Has operator toggle
  if (filters.hasOperator === true) {
    result = result.filter((dc) => dc.operator && dc.operator.trim() !== "");
  } else if (filters.hasOperator === false) {
    result = result.filter((dc) => !dc.operator || dc.operator.trim() === "");
  }

  // Has size toggle
  if (filters.hasSize === true) {
    result = result.filter((dc) => dc.sqft != null && dc.sqft > 0);
  } else if (filters.hasSize === false) {
    result = result.filter((dc) => dc.sqft == null || dc.sqft <= 0);
  }

  return result;
}

/**
 * Sort a filtered array by the given column.
 */
export function applySort(data: DataCenter[], sort: SortState): DataCenter[] {
  if (!sort.column) return data;
  const dir = sort.direction === "asc" ? 1 : -1;

  return [...data].sort((a, b) => {
    let av: string | number | null;
    let bv: string | number | null;

    switch (sort.column) {
      case "name":
        av = a.name ?? "";
        bv = b.name ?? "";
        break;
      case "operator":
        av = a.operator ?? "";
        bv = b.operator ?? "";
        break;
      case "state":
        av = a.state_abb;
        bv = b.state_abb;
        break;
      case "county":
        av = a.county;
        bv = b.county;
        break;
      case "sqft":
        av = a.sqft ?? -1;
        bv = b.sqft ?? -1;
        return (av - bv) * dir;
      case "layer":
        av = a.layer;
        bv = b.layer;
        break;
      default:
        return 0;
    }

    // String comparison
    const as = String(av).toLowerCase();
    const bs = String(bv).toLowerCase();
    if (as < bs) return -1 * dir;
    if (as > bs) return 1 * dir;
    return 0;
  });
}

/**
 * Get state counts from a dataset.
 */
export function getStateCounts(data: DataCenter[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const dc of data) {
    counts.set(dc.state_abb, (counts.get(dc.state_abb) ?? 0) + 1);
  }
  return counts;
}

/**
 * Convert filtered data to a CSV string for export.
 */
export function toCSV(data: DataCenter[]): string {
  const headers = ["fid", "id", "name", "operator", "layer", "county", "state", "state_abb", "sqft", "lat", "lon", "ref"];
  const escape = (v: string | number | null | undefined) => {
    if (v == null) return "";
    const s = String(v);
    if (s.includes(",") || s.includes('"') || s.includes("\n")) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const rows = [
    headers.join(","),
    ...data.map((dc) =>
      headers.map((h) => escape((dc as unknown as Record<string, unknown>)[h] as string | number | null)).join(",")
    ),
  ];
  return rows.join("\n");
}
