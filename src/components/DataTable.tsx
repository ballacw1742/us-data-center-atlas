"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import type { DataCenter } from "@/lib/types";
import LayerPill from "./LayerPill";
import { toCSV } from "@/lib/filters";

const PAGE_SIZE = 50;

const columnHelper = createColumnHelper<DataCenter>();

interface Props {
  data: DataCenter[];
  totalCount: number;
}

export default function DataTable({ data, totalCount }: Props) {
  const [page, setPage] = useState(0);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [showColMenu, setShowColMenu] = useState(false);

  const columns = useMemo(
    () => [
      columnHelper.accessor("name", {
        header: "Name",
        cell: (info) => (
          <span className="font-medium text-slate-800">
            {info.getValue() ?? <span className="text-slate-400 italic">Unnamed</span>}
          </span>
        ),
      }),
      columnHelper.accessor("operator", {
        header: "Operator",
        cell: (info) =>
          info.getValue() ? (
            <span>{info.getValue()}</span>
          ) : (
            <span className="text-slate-400 italic">Unknown operator</span>
          ),
      }),
      columnHelper.accessor(
        (row) => `${row.county}, ${row.state_abb}`,
        {
          id: "location",
          header: "County, State",
          enableSorting: false,
        }
      ),
      columnHelper.accessor("sqft", {
        header: "Sqft",
        cell: (info) => {
          const val = info.getValue();
          return val != null && val > 0 ? (
            <span className="tabular-nums font-mono text-xs">{val.toLocaleString()}</span>
          ) : (
            <span className="text-slate-300">—</span>
          );
        },
      }),
      columnHelper.accessor("layer", {
        header: "Layer",
        cell: (info) => <LayerPill layer={info.getValue()} small />,
      }),
      columnHelper.accessor(
        (row) => `${row.lat.toFixed(5)}, ${row.lon.toFixed(5)}`,
        {
          id: "coordinates",
          header: "Coordinates",
          enableSorting: false,
          cell: (info) => (
            <span className="font-mono text-xs text-slate-500">{info.getValue()}</span>
          ),
        }
      ),
      columnHelper.accessor("fid", {
        header: "",
        id: "detail",
        enableSorting: false,
        enableHiding: false,
        cell: (info) => (
          <Link
            href={`/centers/${info.row.original.id}`}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium whitespace-nowrap"
          >
            →
          </Link>
        ),
      }),
    ],
    []
  );

  const table = useReactTable({
    data,
    columns,
    state: { sorting, columnVisibility },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const allRows = table.getRowModel().rows;
  const totalPages = Math.ceil(allRows.length / PAGE_SIZE);
  const pagedRows = allRows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const handleExportCSV = () => {
    const csv = toCSV(data);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data_centers_filtered.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-slate-200 gap-3 flex-wrap">
        <p className="text-sm text-slate-600">
          Showing{" "}
          <span className="font-semibold text-slate-900">{data.length.toLocaleString()}</span> of{" "}
          <span className="font-semibold text-slate-900">{totalCount.toLocaleString()}</span> data centers
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-slate-700 text-white rounded hover:bg-slate-600 transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export CSV
          </button>

          {/* Column visibility */}
          <div className="relative">
            <button
              onClick={() => setShowColMenu((v) => !v)}
              className="flex items-center gap-1 px-3 py-1.5 text-xs border border-slate-300 rounded hover:bg-slate-50"
            >
              Columns
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {showColMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowColMenu(false)} />
                <div className="absolute right-0 mt-1 z-50 bg-white border border-slate-200 rounded shadow-lg min-w-[160px]">
                  {table
                    .getAllColumns()
                    .filter((col) => col.getCanHide())
                    .map((col) => (
                      <label key={col.id} className="flex items-center gap-2 px-3 py-1.5 hover:bg-slate-50 cursor-pointer text-sm">
                        <input
                          type="checkbox"
                          checked={col.getIsVisible()}
                          onChange={col.getToggleVisibilityHandler()}
                          className="rounded border-slate-300"
                        />
                        {typeof col.columnDef.header === "string" ? col.columnDef.header : col.id}
                      </label>
                    ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto flex-1">
        <table className="min-w-full text-sm border-collapse">
          <thead className="sticky-thead">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    onClick={header.column.getToggleSortingHandler()}
                    className={`px-4 py-3 text-left text-xs font-semibold text-slate-200 uppercase tracking-wider whitespace-nowrap select-none ${
                      header.column.getCanSort() ? "cursor-pointer hover:bg-slate-700" : ""
                    }`}
                  >
                    <span className="flex items-center gap-1">
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getIsSorted() === "asc" && " ↑"}
                      {header.column.getIsSorted() === "desc" && " ↓"}
                    </span>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pagedRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center text-slate-400">
                  No data centers match your filters.
                </td>
              </tr>
            ) : (
              pagedRows.map((row, i) => (
                <tr
                  key={row.id}
                  className={`${i % 2 === 0 ? "bg-white" : "bg-slate-50"} hover:bg-blue-50 transition-colors`}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-2.5 text-slate-700">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 bg-white border-t border-slate-200">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="px-3 py-1.5 text-sm border border-slate-300 rounded disabled:opacity-40 hover:bg-slate-50"
          >
            ← Previous
          </button>
          <span className="text-sm text-slate-600">
            Page {page + 1} of {totalPages}
            {" · "}
            rows {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, allRows.length)} of {allRows.length}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="px-3 py-1.5 text-sm border border-slate-300 rounded disabled:opacity-40 hover:bg-slate-50"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
