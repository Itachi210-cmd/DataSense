"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useDataset } from "@/lib/store";
import Sidebar from "@/components/layout/Sidebar";
import {
  exportCleanedDataset,
  exportAnalysisStats,
  exportChartPng,
  fetchCharts,
} from "@/lib/api";
import { ChartRecord } from "@/lib/types";
import {
  Download,
  FileSpreadsheet,
  FileText,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Sparkles,
  Table2,
  Layers,
  Upload,
  Clock,
  HardDrive,
} from "lucide-react";

function ExportDashboardContent() {
  const { activeDataset } = useDataset();
  const [charts, setCharts] = useState<ChartRecord[]>([]);
  const [loadingCharts, setLoadingCharts] = useState(false);

  // Export loading states
  const [exportingCsv, setExportingCsv] = useState(false);
  const [exportingExcel, setExportingExcel] = useState(false);
  const [exportingStats, setExportingStats] = useState(false);
  const [selectedStatsCol, setSelectedStatsCol] = useState<string>("");
  const [statsFormat, setStatsFormat] = useState<"csv" | "excel">("csv");
  const [exportingChartId, setExportingChartId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  useEffect(() => {
    if (activeDataset?.id) {
      setLoadingCharts(true);
      fetchCharts(activeDataset.id)
        .then((data) => setCharts(data))
        .catch(() => setCharts([]))
        .finally(() => setLoadingCharts(false));
    }
  }, [activeDataset?.id]);

  const handleExportDataset = async (format: "csv" | "excel") => {
    if (!activeDataset) return;
    if (format === "csv") setExportingCsv(true);
    else setExportingExcel(true);

    try {
      await exportCleanedDataset(activeDataset.id, format, activeDataset.name);
      showToast(`Cleaned dataset successfully exported as ${format.toUpperCase()}`);
    } catch (err: any) {
      alert("Export failed: " + err.message);
    } finally {
      if (format === "csv") setExportingCsv(false);
      else setExportingExcel(false);
    }
  };

  const handleExportStats = async () => {
    if (!activeDataset) return;
    setExportingStats(true);
    try {
      await exportAnalysisStats(
        activeDataset.id,
        selectedStatsCol || undefined,
        statsFormat,
        activeDataset.name
      );
      showToast(`Summary statistics exported as ${statsFormat.toUpperCase()}`);
    } catch (err: any) {
      alert("Stats export failed: " + err.message);
    } finally {
      setExportingStats(false);
    }
  };

  const handleExportChart = async (chart: ChartRecord) => {
    if (!activeDataset) return;
    if (chart.data_payload && !chart.data_payload.is_valid) {
      alert(`Cannot export chart: ${chart.data_payload.warning || "Referenced columns no longer exist."}`);
      return;
    }
    setExportingChartId(chart.id);
    try {
      await exportChartPng(activeDataset.id, chart.id, chart.title);
      showToast(`Chart '${chart.title}' exported as high-resolution PNG`);
    } catch (err: any) {
      alert("Chart export failed: " + err.message);
    } finally {
      setExportingChartId(null);
    }
  };

  return (
    <div className="flex-1 flex flex-row min-h-[calc(100vh-57px)]">
      <Sidebar />
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto w-full">
        {!activeDataset ? (
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-8 rounded-2xl bg-slate-900/30 border border-slate-800/60 max-w-xl mx-auto my-12 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <FileSpreadsheet className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-slate-100">
                No Dataset Loaded in Session
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Please upload a CSV or Excel file or load a demo dataset to export cleaned data, summaries, and charts.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <Link
                href="/upload"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/20 transition-all"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Dataset</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Notification Toast */}
            {toastMessage && (
              <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900/95 border border-emerald-500/30 text-emerald-300 shadow-2xl shadow-emerald-500/10 backdrop-blur-md animate-in fade-in slide-in-from-bottom-3 duration-200">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                <span className="text-xs font-medium">{toastMessage}</span>
              </div>
            )}

            {/* Header / Breadcrumb */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    Phase 5 Active • Export Hub
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {activeDataset.name}
                  </span>
                </div>
                <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
                  <Download className="w-6 h-6 text-emerald-400" />
                  <span>Export Center</span>
                </h1>
                <p className="text-xs text-slate-400 mt-0.5">
                  Download production-ready cleaned datasets, analytical tables, and publication-quality chart figures.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href="/workspace"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-medium border border-slate-800 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Data Table</span>
                </Link>
                <Link
                  href="/workspace/charts"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-medium border border-slate-800 transition-colors"
                >
                  <BarChart3 className="w-3.5 h-3.5 text-indigo-400" />
                  <span>View Charts</span>
                </Link>
              </div>
            </div>

            {/* SECTION 1: CLEANED DATASET EXPORT */}
            <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 backdrop-blur-md relative overflow-hidden space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    <HardDrive className="w-4 h-4 text-emerald-400" />
                    <span>Active Cleaned Dataset</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-100">
                    Export Full Active Dataset
                  </h2>
                  <p className="text-xs text-slate-400 mt-1 max-w-xl">
                    Downloads the exact active cleaned state including applied filters, removed duplicates, handled nulls, cell edits, and type conversions.
                  </p>
                </div>

                <div className="flex items-center gap-4 text-xs">
                  <div className="px-3.5 py-2 rounded-xl bg-slate-950/60 border border-slate-800/80">
                    <span className="text-slate-400 block text-[10px] uppercase font-mono">Active Rows</span>
                    <span className="text-slate-100 font-bold font-mono text-sm">
                      {activeDataset.row_count.toLocaleString()}
                    </span>
                  </div>
                  <div className="px-3.5 py-2 rounded-xl bg-slate-950/60 border border-slate-800/80">
                    <span className="text-slate-400 block text-[10px] uppercase font-mono">Columns</span>
                    <span className="text-slate-100 font-bold font-mono text-sm">
                      {activeDataset.column_count}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {/* CSV Download Card */}
                <div className="p-5 rounded-xl bg-slate-950/50 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between space-y-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">CSV Format (.csv)</h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Universal comma-separated text file, ideal for data science pipelines, Pandas, and R.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleExportDataset("csv")}
                    disabled={exportingCsv}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-lg shadow-emerald-600/20 transition-all disabled:opacity-50"
                  >
                    <Download className={`w-4 h-4 ${exportingCsv ? "animate-bounce" : ""}`} />
                    <span>{exportingCsv ? "Preparing CSV..." : "Download Cleaned CSV"}</span>
                  </button>
                </div>

                {/* Excel Download Card */}
                <div className="p-5 rounded-xl bg-slate-950/50 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between space-y-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center flex-shrink-0">
                      <FileSpreadsheet className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">Excel Workbook (.xlsx)</h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Native Microsoft Excel spreadsheet formatted with active columns and types.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleExportDataset("excel")}
                    disabled={exportingExcel}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/20 transition-all disabled:opacity-50"
                  >
                    <Download className={`w-4 h-4 ${exportingExcel ? "animate-bounce" : ""}`} />
                    <span>{exportingExcel ? "Generating Excel..." : "Download Cleaned Excel"}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* SECTION 2: EXPORT ANALYSIS & PIVOT */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Column Stats Export */}
              <div className="lg:col-span-1 p-5 rounded-2xl bg-slate-900/40 border border-slate-800/80 backdrop-blur-md flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    <Table2 className="w-4 h-4 text-indigo-400" />
                    <span>Statistical Summary</span>
                  </div>
                  <h2 className="text-sm font-bold text-slate-100">
                    Export Column Statistics
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Export calculated metrics (AVG, SUM, MEDIAN, MIN, MAX, STD) as CSV or Excel.
                  </p>

                  <div className="space-y-3 mt-4">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-300 mb-1">
                        Target Column
                      </label>
                      <select
                        value={selectedStatsCol}
                        onChange={(e) => setSelectedStatsCol(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="">All Numeric Columns Summary</option>
                        {activeDataset.columns.map((c) => (
                          <option key={c.name} value={c.name}>
                            {c.name} ({c.data_type})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-300 mb-1">
                        Format
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setStatsFormat("csv")}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                            statsFormat === "csv"
                              ? "bg-indigo-600/20 border-indigo-500 text-indigo-300"
                              : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          CSV
                        </button>
                        <button
                          type="button"
                          onClick={() => setStatsFormat("excel")}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                            statsFormat === "excel"
                              ? "bg-indigo-600/20 border-indigo-500 text-indigo-300"
                              : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          Excel (.xlsx)
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleExportStats}
                  disabled={exportingStats}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold border border-slate-700 transition-all disabled:opacity-50"
                >
                  <Download className={`w-3.5 h-3.5 ${exportingStats ? "animate-bounce" : ""}`} />
                  <span>{exportingStats ? "Exporting..." : "Export Stats"}</span>
                </button>
              </div>

              {/* GroupBy & Pivot Quick Links */}
              <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900/40 border border-slate-800/80 backdrop-blur-md flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    <Layers className="w-4 h-4 text-indigo-400" />
                    <span>Aggregations & Pivots</span>
                  </div>
                  <h2 className="text-sm font-bold text-slate-100">
                    Export Aggregations & Pivot Tables
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Export high-cardinality multi-group aggregations and cross-tabulated pivot tables directly from their interactive builders.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                    <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 flex flex-col justify-between space-y-3">
                      <div>
                        <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Group By Aggregation</span>
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-1">
                          Group by any dimensions with SUM, AVG, COUNT, MIN, MAX aggregations and download CSV/Excel.
                        </p>
                      </div>
                      <Link
                        href="/workspace/analysis/groupby"
                        className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
                      >
                        <span>Open Group By Builder</span>
                        <span>→</span>
                      </Link>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 flex flex-col justify-between space-y-3">
                      <div>
                        <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                          <Table2 className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Pivot Table</span>
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-1">
                          Multi-dimensional cross-tabulations with custom fill values and instant CSV export.
                        </p>
                      </div>
                      <Link
                        href="/workspace/analysis/pivot"
                        className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
                      >
                        <span>Open Pivot Builder</span>
                        <span>→</span>
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 italic">
                  * Aggregations apply automatic cardinality protection and null exclusion before export.
                </div>
              </div>
            </div>

            {/* SECTION 3: EXPORT CHARTS AS PNG */}
            <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 backdrop-blur-md space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    <BarChart3 className="w-4 h-4 text-indigo-400" />
                    <span>Visualizations</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-100">
                    Export Charts as High-Resolution PNG
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Download crisp, publication-ready PNG charts matching your active configuration.
                  </p>
                </div>

                <Link
                  href="/workspace/charts/create"
                  className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-medium"
                >
                  <span>+ Create New Chart</span>
                </Link>
              </div>

              {loadingCharts ? (
                <div className="text-center py-8 text-xs text-slate-400">Loading saved charts...</div>
              ) : charts.length === 0 ? (
                <div className="text-center py-10 px-4 rounded-xl border border-dashed border-slate-800 bg-slate-950/30">
                  <BarChart3 className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                  <p className="text-xs text-slate-400">No saved charts found for this dataset.</p>
                  <Link
                    href="/workspace/charts/create"
                    className="inline-block mt-3 px-3.5 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 text-xs font-semibold border border-indigo-500/30 transition-colors"
                  >
                    Build your first chart
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {charts.map((chart) => {
                    const isValid = chart.data_payload?.is_valid !== false;
                    const isExporting = exportingChartId === chart.id;

                    return (
                      <div
                        key={chart.id}
                        className={`p-4 rounded-xl bg-slate-950/60 border ${
                          isValid ? "border-slate-800 hover:border-slate-700" : "border-amber-500/30 bg-amber-500/5"
                        } flex flex-col justify-between space-y-3 transition-all`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                              {chart.type}
                            </span>
                            {!isValid && (
                              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1">
                                <AlertTriangle className="w-2.5 h-2.5" />
                                Invalid
                              </span>
                            )}
                          </div>
                          <h4 className="text-xs font-bold text-white truncate" title={chart.title}>
                            {chart.title}
                          </h4>
                          <p className="text-[11px] text-slate-400 mt-0.5 font-mono truncate">
                            {chart.config.x_column} {chart.config.y_column ? `× ${chart.config.y_column}` : ""}
                          </p>

                          {!isValid && (
                            <div className="mt-2 p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[10px] text-amber-300 leading-tight">
                              Referenced column was deleted or renamed. Export blocked.
                            </div>
                          )}
                        </div>

                        <button
                          onClick={() => handleExportChart(chart)}
                          disabled={!isValid || isExporting}
                          className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                            isValid
                              ? "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 shadow-sm"
                              : "bg-slate-900 text-slate-600 border border-slate-800 cursor-not-allowed"
                          }`}
                        >
                          <Download className={`w-3.5 h-3.5 ${isExporting ? "animate-bounce" : ""}`} />
                          <span>{isExporting ? "Rendering PNG..." : isValid ? "Export PNG" : "Export Blocked"}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ExportDashboardPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-400 text-xs">Loading Export Center...</div>}>
      <ExportDashboardContent />
    </Suspense>
  );
}
