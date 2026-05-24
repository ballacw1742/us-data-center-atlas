/**
 * Types for the IM3 Open Source Data Center Atlas dataset.
 * Source: Pacific Northwest National Laboratory (PNNL), 2025
 * License: Open Database License (ODbL)
 */

export type LayerType = "point" | "building" | "campus";

export interface DataCenter {
  fid: number;
  /** OSM ID string, e.g. "00751881301". The layer prefix is stripped in the dataset. */
  id: string;
  state: string;
  state_abb: string;
  state_id: string;
  county: string;
  county_id: string;
  /** Operator name; may be null/empty in crowdsourced OSM data. */
  operator: string | null;
  ref: string | null;
  /** Display name; may be null/empty. */
  name: string | null;
  /** Square footage — only populated for building/campus layer rows. */
  sqft: number | null;
  lon: number;
  lat: number;
  type: string;
  layer: LayerType;
}

export interface FilterState {
  search: string;
  states: string[];
  layers: LayerType[];
  hasOperator: boolean | null; // null = no filter, true = operator required, false = no operator
  hasSize: boolean | null;     // null = no filter, true = sqft > 0 required
}

export interface SortState {
  column: string;
  direction: "asc" | "desc";
}
