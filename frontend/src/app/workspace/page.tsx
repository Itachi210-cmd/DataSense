"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDataset } from "@/lib/store";
import { getExportUrl, resetDataset } from "@/lib/api";
import Sidebar from "@/components/layout/Sidebar";
import SummaryCards, { SummaryCardsSkeleton } from "@/components/preview/SummaryCards";
import { Skeleton } from "@/components/ui/skeleton";
import DataTable from "@/components/preview/DataTable";
import CleaningTabs from "@/components/cleaning/CleaningTabs";
import AnalysisTabs from "@/components/analysis/AnalysisTabs";
import { Button } from "@/components/ui/button";
import {
  FileSpreadsheet, 
  Upload, 
  Download, 
  Filter, 
  Calculator, 
  RotateCcw,
  CheckCircle2
} from "lucide-react";

function WorkspaceContent() {
  const searchParams = useSearchParams();
  const { activeDataset, loadAndSaveDataset } = useDataset();
  const [showCleaning, setShowCleaning] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [activeTab, setActiveTab] = useState("filter");
  const [analysisTab, setAnalysisTab] = useState("stats");
  const [isResetting, setIsResetting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Check if query parameter specifies a cleaning or analysis tab
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab) {
      if (["stats", "groupby", "pivot"].includes(tab)) {
        setAnalysisTab(tab);
        setShowAnalysis(true);
        setShowCleaning(false);
      } else {
        setActiveTab(tab);
        setShowCleaning(true);
        setShowAnalysis(false);
      }
    }
  }, [searchParams]);


  const handleReset = async () => {
    if (!activeDataset) return;
    if (!confirm(`Revert dataset '${activeDataset.name}' back to its original uploaded state? All cleaning operations will be undone.`)) return;

    setIsResetting(true);
    try {
      const res = await resetDataset(activeDataset.id);
      await loadAndSaveDataset(res.summary);
      setFeedback(res.message);
      setTimeout(() => setFeedback(null), 5000);
    } catch (e: any) {
      alert(e.message || "Failed to reset dataset.");
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="flex-1 flex flex-row min-h-[calc(100vh-57px)]">
      {/* Persistent Sidebar */}
      <Sidebar />

      {/* Main Content Viewport */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
        {!activeDataset ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-8 rounded-xl bg-card border border-border max-w-xl mx-auto my-12 gap-4">
            <div className="size-14 rounded-xl bg-muted border border-border text-muted-foreground flex items-center justify-center">
              <FileSpreadsheet className="size-7" />
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-bold text-foreground">
                No Dataset Loaded in Session
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Please upload a CSV or Excel file or load a demo dataset to preview and clean data.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <Button nativeButton={false} render={<Link href="/upload" />}>
                <Upload data-icon="inline-start" />
                <span>Upload Dataset</span>
              </Button>
              <Button variant="outline" nativeButton={false} render={<Link href="/" />}>
                <span>Choose Demo</span>
              </Button>
            </div>
          </div>
        ) : (
          /* Active Dataset Loaded View */
          <div className="space-y-6">
            {/* Top Workspace Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-border">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <span className="font-semibold uppercase tracking-wider">
                    Data Analysis
                  </span>
                  <span>•</span>
                  <span className="font-mono font-medium text-foreground">
                    {activeDataset.columns.length} columns • {activeDataset.row_count.toLocaleString()} rows
                  </span>
                  <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded border border-border">
                    On-Disk Persistence Online
                  </span>
                </div>
                <h1 className="text-2xl font-bold text-foreground tracking-tight">
                  {activeDataset.name}
                </h1>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleReset}
                  disabled={isResetting}
                  title="Revert to original uploaded file"
                >
                  <RotateCcw
                    data-icon="inline-start"
                    className={isResetting ? "animate-spin" : undefined}
                  />
                  <span>Revert to Raw</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  nativeButton={false}
                  render={<a href={getExportUrl(activeDataset.id)} download />}
                  title="Download current data as CSV"
                >
                  <Download data-icon="inline-start" />
                  <span>Export CSV</span>
                </Button>

                <Button
                  variant={showCleaning ? "secondary" : "outline"}
                  size="sm"
                  onClick={() => {
                    setShowCleaning(!showCleaning);
                    if (!showCleaning) setShowAnalysis(false);
                  }}
                >
                  <Filter data-icon="inline-start" />
                  <span>{showCleaning ? "Hide Cleaning" : "Clean Data"}</span>
                </Button>

                <Button
                  variant={showAnalysis ? "default" : "secondary"}
                  size="sm"
                  onClick={() => {
                    setShowAnalysis(!showAnalysis);
                    if (!showAnalysis) setShowCleaning(false);
                  }}
                >
                  <Calculator data-icon="inline-start" />
                  <span>{showAnalysis ? "Hide Analysis" : "Analyze Data"}</span>
                </Button>
              </div>
            </div>

            {/* Live Feedback Banner */}
            {feedback && (
              <div className="p-3 rounded-xl bg-[#3BA0E6]/10 border border-[#3BA0E6]/30 text-foreground text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#3BA0E6] shrink-0" />
                <span>{feedback}</span>
              </div>
            )}

            {/* Analysis Toolkit Panel */}
            {showAnalysis && (
              <AnalysisTabs
                key={analysisTab}
                summary={activeDataset}
                initialTab={analysisTab}
                onClose={() => setShowAnalysis(false)}
              />
            )}

            {/* Cleaning Toolkit Panel */}
            {showCleaning && (
              <CleaningTabs
                key={activeTab}
                summary={activeDataset}
                initialTab={activeTab}
                onClose={() => setShowCleaning(false)}
              />
            )}


            {/* Summary Stat Cards */}
            <SummaryCards summary={activeDataset} />

            {/* Interactive Spreadsheet Data Table */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
                  Spreadsheet Data Grid
                </h2>
                <span className="text-xs text-slate-400">
                  Tip: Double-click any cell to edit inline • Press Enter to save
                </span>
              </div>
              <DataTable summary={activeDataset} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function WorkspacePage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full flex flex-col gap-6">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
            <div className="flex flex-col gap-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-8 w-64" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-8 w-28 rounded-xl" />
              <Skeleton className="h-8 w-28 rounded-xl" />
            </div>
          </div>
          <SummaryCardsSkeleton />
          <Skeleton className="h-[420px] w-full rounded-2xl" />
        </div>
      }
    >
      <WorkspaceContent />
    </Suspense>
  );
}
