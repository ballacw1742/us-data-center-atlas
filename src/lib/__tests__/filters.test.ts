import { describe, it, expect } from "vitest";
import { applyFilters, applySort } from "../filters";
import type { DataCenter, FilterState } from "../types";

const makeCenter = (overrides: Partial<DataCenter>): DataCenter => ({
  fid: 1,
  id: "test001",
  state: "California",
  state_abb: "CA",
  state_id: "06",
  county: "Los Angeles County",
  county_id: "037",
  operator: "Equinix",
  ref: null,
  name: "Equinix LA3",
  sqft: 50000,
  lon: -118.2437,
  lat: 34.0522,
  type: "building",
  layer: "building",
  ...overrides,
});

const sampleData: DataCenter[] = [
  makeCenter({ fid: 1, name: "Equinix LA3", operator: "Equinix", state_abb: "CA", layer: "building", sqft: 50000 }),
  makeCenter({ fid: 2, name: "CoreSite DC1", operator: "CoreSite", state_abb: "DC", layer: "point", sqft: null, state: "District of Columbia", county: "District of Columbia" }),
  makeCenter({ fid: 3, name: "Southwest Cyberport", operator: null, state_abb: "NM", layer: "point", sqft: null, state: "New Mexico", county: "Bernalillo County" }),
  makeCenter({ fid: 4, name: null, operator: "CyrusOne", state_abb: "TX", layer: "campus", sqft: 120000, state: "Texas", county: "Dallas County" }),
  makeCenter({ fid: 5, name: "Iron Mountain NYC", operator: null, state_abb: "NY", layer: "building", sqft: 80000, state: "New York", county: "New York County" }),
];

const emptyFilters: FilterState = {
  search: "",
  states: [],
  layers: [],
  hasOperator: null,
  hasSize: null,
};

describe("applyFilters", () => {
  it("returns all records when no filters are active", () => {
    expect(applyFilters(sampleData, emptyFilters)).toHaveLength(5);
  });

  it("free-text search matches by name (case-insensitive)", () => {
    const result = applyFilters(sampleData, { ...emptyFilters, search: "equinix" });
    expect(result).toHaveLength(1);
    expect(result[0].fid).toBe(1);
  });

  it("free-text search matches by operator", () => {
    const result = applyFilters(sampleData, { ...emptyFilters, search: "CoreSite" });
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe("CoreSite DC1");
  });

  it("free-text search matches by county", () => {
    const result = applyFilters(sampleData, { ...emptyFilters, search: "bernalillo" });
    expect(result).toHaveLength(1);
    expect(result[0].fid).toBe(3);
  });

  it("free-text search returns nothing for non-matching query", () => {
    const result = applyFilters(sampleData, { ...emptyFilters, search: "zzznomatch" });
    expect(result).toHaveLength(0);
  });

  it("state filter narrows correctly (single state)", () => {
    const result = applyFilters(sampleData, { ...emptyFilters, states: ["CA"] });
    expect(result).toHaveLength(1);
    expect(result[0].fid).toBe(1);
  });

  it("state filter narrows correctly (multiple states)", () => {
    const result = applyFilters(sampleData, { ...emptyFilters, states: ["CA", "TX"] });
    expect(result).toHaveLength(2);
    const fids = result.map((r) => r.fid).sort();
    expect(fids).toEqual([1, 4]);
  });

  it("layer filter narrows to building only", () => {
    const result = applyFilters(sampleData, { ...emptyFilters, layers: ["building"] });
    expect(result).toHaveLength(2);
    result.forEach((r) => expect(r.layer).toBe("building"));
  });

  it("layer filter narrows to point only", () => {
    const result = applyFilters(sampleData, { ...emptyFilters, layers: ["point"] });
    expect(result).toHaveLength(2);
    result.forEach((r) => expect(r.layer).toBe("point"));
  });

  it("layer filter narrows to campus only", () => {
    const result = applyFilters(sampleData, { ...emptyFilters, layers: ["campus"] });
    expect(result).toHaveLength(1);
    expect(result[0].fid).toBe(4);
  });

  it("hasOperator=true removes empty-operator rows", () => {
    const result = applyFilters(sampleData, { ...emptyFilters, hasOperator: true });
    expect(result.every((r) => r.operator && r.operator.trim() !== "")).toBe(true);
    // fid 3 (null operator) and fid 5 (null operator) should be excluded
    const fids = result.map((r) => r.fid).sort();
    expect(fids).toEqual([1, 2, 4]);
  });

  it("hasOperator=false returns only empty-operator rows", () => {
    const result = applyFilters(sampleData, { ...emptyFilters, hasOperator: false });
    expect(result.every((r) => !r.operator || r.operator.trim() === "")).toBe(true);
    const fids = result.map((r) => r.fid).sort();
    expect(fids).toEqual([3, 5]);
  });

  it("hasSize=true only includes sqft > 0 rows", () => {
    const result = applyFilters(sampleData, { ...emptyFilters, hasSize: true });
    expect(result.every((r) => r.sqft != null && r.sqft > 0)).toBe(true);
    const fids = result.map((r) => r.fid).sort();
    expect(fids).toEqual([1, 4, 5]);
  });

  it("hasSize=false returns only rows without size", () => {
    const result = applyFilters(sampleData, { ...emptyFilters, hasSize: false });
    expect(result.every((r) => r.sqft == null || r.sqft <= 0)).toBe(true);
    const fids = result.map((r) => r.fid).sort();
    expect(fids).toEqual([2, 3]);
  });

  it("combined filters work together", () => {
    // CA buildings with operator info
    const result = applyFilters(sampleData, {
      ...emptyFilters,
      states: ["CA"],
      layers: ["building"],
      hasOperator: true,
    });
    expect(result).toHaveLength(1);
    expect(result[0].fid).toBe(1);
  });
});

describe("applySort", () => {
  it("sorts by name ascending", () => {
    const result = applySort(sampleData, { column: "name", direction: "asc" });
    const names = result.map((r) => r.name ?? "");
    expect(names[0]).toBe(""); // null name sorts first as empty string
  });

  it("sorts by sqft descending", () => {
    // Only records with sqft: fid 1=50000, fid 4=120000, fid 5=80000
    // Without sqft get -1 and sort to bottom in desc? No: desc means largest first
    const result = applySort(sampleData, { column: "sqft", direction: "desc" });
    // First should be 120000 (fid 4)
    expect(result[0].fid).toBe(4);
  });
});
