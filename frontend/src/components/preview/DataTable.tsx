"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { DatasetSummary, PaginatedRows, ColumnMeta } from "@/lib/types";
import { fetchDatasetPreview, editDatasetCell } from "@/lib/api";
import { useDataset } from "@/lib/store";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import TablePagination from "./TablePagination";
import ColumnStats, { getTypeBadgeConfig } from "./ColumnStats";
import {
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Hash,
  Type,
  Calendar,
  Binary,
  RefreshCw,
} from "lucide-react";

interface DataTableProps {
  summary: DatasetSummary;
}

type RowRecord = Record<string, string | number | boolean | null>;

export default function DataTable({ summary }: DataTableProps) {
  const { loadAndSaveDataset } = useDataset();
  const [data, setData] = useState<PaginatedRows | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortColumn, setSortColumn] = useState<string | undefined>(undefined);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [selectedColumn, setSelectedColumn] = useState<ColumnMeta | null>(null);
  const [editingCell, setEditingCell] = useState<{
    rowIndex: number;
    colName: string;
    value: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchDatasetPreview(
        summary.id,
        page,
        pageSize,
        searchQuery,
        sortColumn,
        sortDirection
      );
      setData(res);
    } catch (err) {
      console.error("Failed to load table data", err);
    } finally {
      setLoading(false);
    }
  }, [summary.id, page, pageSize, searchQuery, sortColumn, sortDirection]);

  useEffect(() => {
    loadData();
  }, [loadData, summary]);

  const handleSort = useCallback(
    (colName: string) => {
      if (sortColumn === colName) {
        if (sortDirection === "asc") {
          setSortDirection("desc");
        } else {
          setSortColumn(undefined);
          setSortDirection("asc");
        }
      } else {
        setSortColumn(colName);
        setSortDirection("asc");
      }
      setPage(1);
    },
    [sortColumn, sortDirection]
  );

  const commitCellEdit = useCallback(
    async (
      cell: { rowIndex: number; colName: string; value: string },
      alertOnError: boolean
    ) => {
      try {
        const res = await editDatasetCell(summary.id, {
          row_index: cell.rowIndex,
          column_name: cell.colName,
          new_value: cell.value,
        });
        await loadAndSaveDataset(res.summary);
        setEditingCell(null);
        loadData();
      } catch (err: unknown) {
        if (alertOnError) {
          alert(err instanceof Error ? err.message : "Failed to update cell.");
        } else {
          setEditingCell(null);
        }
      }
    },
    [summary.id, loadAndSaveDataset, loadData]
  );

  const columns = useMemo<ColumnDef<RowRecord>[]>(() => {
    const rowIndexCol: ColumnDef<RowRecord> = {
      id: "_row_index",
      header: () => (
        <span className="text-[10px] uppercase font-mono font-bold text-muted-foreground">
          #
        </span>
      ),
      cell: ({ row }) => (
        <span className="text-muted-foreground text-[11px] font-mono">
          {row.original._row_index}
        </span>
      ),
      meta: { isRowIndex: true },
    };

    const dataCols: ColumnDef<RowRecord>[] = summary.columns.map((col) => {
      const typeConfig = getTypeBadgeConfig(col.data_type);
      const TypeIcon = typeConfig.icon;
      const isSorted = sortColumn === col.name;

      return {
        id: col.name,
        accessorFn: (row) => row[col.name],
        meta: { colMeta: col },
        header: () => (
          <div
            onClick={() => setSelectedColumn(col)}
            className="flex flex-col gap-1.5 w-full cursor-pointer select-none group"
            title="Click to inspect column distribution"
          >
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[10px] font-bold text-muted-foreground bg-muted px-1.5 py-0.5 rounded border border-border">
                  {col.letter}
                </span>
                <Badge variant="outline" className={`h-4 px-1.5 text-[10px] ${typeConfig.className}`}>
                  <TypeIcon />
                  {col.data_type}
                </Badge>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSort(col.name);
                }}
                className={`p-1 rounded hover:bg-accent transition-colors ${
                  isSorted ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
                title={`Sort by ${col.name}`}
              >
                {isSorted ? (
                  sortDirection === "asc" ? (
                    <ArrowUp className="size-3" />
                  ) : (
                    <ArrowDown className="size-3" />
                  )
                ) : (
                  <ArrowUpDown className="size-3" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span
                className="font-semibold text-foreground truncate max-w-[140px]"
                title={col.name}
              >
                {col.name}
              </span>
              {col.null_count > 0 && (
                <Badge
                  variant="outline"
                  className="h-4 px-1.5 text-[9px] font-mono bg-[#E8573A]/10 text-[#E8573A] border-[#E8573A]/30"
                  title={`${col.null_count} null values`}
                >
                  {col.null_count} nulls
                </Badge>
              )}
            </div>
          </div>
        ),
        cell: ({ row }) => {
          const val = row.original[col.name];
          const isNull = val === null || val === undefined;
          const isEditing =
            editingCell?.rowIndex === Number(row.original._row_index) &&
            editingCell?.colName === col.name;

          if (isEditing) {
            return (
              <Input
                type="text"
                autoFocus
                value={editingCell.value}
                onChange={(e) =>
                  setEditingCell({ ...editingCell, value: e.target.value })
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    commitCellEdit(editingCell, true);
                  } else if (e.key === "Escape") {
                    setEditingCell(null);
                  }
                }}
                onBlur={() => {
                  if (editingCell) {
                    commitCellEdit(editingCell, false);
                  }
                }}
                className="h-7 px-2 py-1 text-xs font-sans"
              />
            );
          }

          if (isNull) {
            return (
              <Badge
                variant="outline"
                className="h-5 px-1.5 text-[10px] font-mono text-destructive bg-destructive/10 border-destructive/25 italic"
              >
                &lt;null&gt;
              </Badge>
            );
          }

          return <span>{String(val)}</span>;
        },
      };
    });

    return [rowIndexCol, ...dataCols];
  }, [summary.columns, sortColumn, sortDirection, editingCell, handleSort, commitCellEdit]);

  const rows = useMemo(() => data?.rows ?? [], [data?.rows]);

  const table = useReactTable({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
  });

  return (
    <div className="flex flex-col rounded-xl border border-border bg-card overflow-hidden">
      {/* Top Table Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-b border-border bg-muted/30">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="text"
              placeholder="Search across all cells..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className="pl-9 text-xs"
            />
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={() => loadData()}
            title="Refresh Table"
          >
            <RefreshCw className={loading ? "animate-spin" : undefined} />
          </Button>
        </div>

        <div className="flex items-center gap-3 text-xs text-muted-foreground self-end sm:self-auto">
          <span className="hidden md:inline">
            Tip: Click column header to inspect distribution &amp; stats
          </span>
          <div className="flex items-center gap-1.5">
            <Badge variant="outline" className="text-[10px]">
              <Hash />
              Number
            </Badge>
            <Badge variant="outline" className="text-[10px]">
              <Type />
              Text
            </Badge>
            <Badge variant="outline" className="text-[10px]">
              <Calendar />
              Date
            </Badge>
            <Badge variant="outline" className="text-[10px]">
              <Binary />
              Boolean
            </Badge>
          </div>
        </div>
      </div>

      {/* Spreadsheet Viewport */}
      <Table
        containerClassName="max-h-[600px] min-h-[300px] overflow-auto bg-background"
        className="w-full text-left spreadsheet-table text-xs"
      >
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className="hover:bg-transparent border-0">
              {headerGroup.headers.map((header) => {
                const isRowIndex = header.column.id === "_row_index";
                return (
                  <TableHead
                    key={header.id}
                    className={
                      isRowIndex
                        ? "spreadsheet-header-cell left-0 z-20 w-14 min-w-[56px] text-center py-2 px-2 select-none"
                        : "spreadsheet-header-cell min-w-[160px] h-auto p-2.5 align-top hover:bg-accent/50 transition-colors"
                    }
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>

        <TableBody>
          {loading ? (
            Array.from({ length: Math.min(pageSize, 10) }).map((_, rIdx) => (
              <TableRow key={`skeleton-${rIdx}`}>
                <TableCell className="spreadsheet-row-index-cell text-center py-2 px-2">
                  <Skeleton className="h-4 w-6 mx-auto" />
                </TableCell>
                {summary.columns.map((col) => (
                  <TableCell key={col.index} className="spreadsheet-cell py-2 px-3">
                    <Skeleton className="h-4 w-full max-w-[120px]" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : table.getRowModel().rows.length > 0 ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                className="hover:bg-accent/30 transition-colors"
              >
                {row.getVisibleCells().map((cell) => {
                  const isRowIndex = cell.column.id === "_row_index";
                  const colMeta = (cell.column.columnDef.meta as { colMeta?: ColumnMeta } | undefined)?.colMeta;

                  if (isRowIndex) {
                    return (
                      <TableCell
                        key={cell.id}
                        className="spreadsheet-row-index-cell text-center py-2 px-2 select-none"
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    );
                  }

                  const val = row.original[cell.column.id];
                  const isNull = val === null || val === undefined;
                  const isEditing =
                    editingCell?.rowIndex === Number(row.original._row_index) &&
                    editingCell?.colName === cell.column.id;

                  return (
                    <TableCell
                      key={cell.id}
                      onDoubleClick={() => {
                        if (!colMeta) return;
                        setEditingCell({
                          rowIndex: Number(row.original._row_index),
                          colName: colMeta.name,
                          value: isNull ? "" : String(val),
                        });
                      }}
                      className={`spreadsheet-cell py-2 px-3 text-foreground truncate max-w-[240px] font-sans cursor-pointer ${
                        colMeta?.data_type === "Number" ? "font-mono text-right" : ""
                      } ${isEditing ? "p-1" : ""}`}
                      title={
                        isNull
                          ? "<null> (Double click to edit)"
                          : `${String(val)} (Double click to edit)`
                      }
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={summary.columns.length + 1}
                className="text-center py-12 text-muted-foreground"
              >
                No matching rows found for query &ldquo;{searchQuery}&rdquo;.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {/* Pagination Footer */}
      {data && (
        <TablePagination
          page={page}
          pageSize={pageSize}
          totalRows={data.total_rows}
          totalPages={data.total_pages}
          onPageChange={setPage}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize);
            setPage(1);
          }}
        />
      )}

      {/* Column Stats Inspector Sheet */}
      <ColumnStats
        column={selectedColumn}
        onClose={() => setSelectedColumn(null)}
      />
    </div>
  );
}
