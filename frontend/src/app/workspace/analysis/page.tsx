"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDataset } from "@/lib/store";
import Sidebar from "@/components/layout/Sidebar";
import AnalysisTabs from "@/components/analysis/AnalysisTabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileSpreadsheet, Upload, ArrowLeft } from "lucide-react";

function AnalysisContent() {
  const searchParams = useSearchParams();
  const { activeDataset } = useDataset();
  const tab = searchParams.get("tab") || "stats";

  return (
    <div className="flex-1 flex flex-row min-h-[calc(100vh-53px)]">
      <Sidebar />
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6 max-w-7xl mx-auto w-full">
        {!activeDataset ? (
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-8 rounded-xl bg-card border border-border max-w-xl mx-auto my-12 gap-4">
            <div className="size-14 rounded-xl bg-muted border border-border text-muted-foreground flex items-center justify-center">
              <FileSpreadsheet className="size-7" />
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-bold text-foreground">
                No Dataset Loaded in Session
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Please upload a CSV or Excel file or load a demo dataset to perform data analysis.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <Button nativeButton={false} render={<Link href="/upload" />}>
                <Upload data-icon="inline-start" />
                <span>Upload Dataset</span>
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {/* Top Bar */}
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  nativeButton={false}
                  render={<Link href="/workspace" />}
                  title="Back to Preview & Data Table"
                >
                  <ArrowLeft />
                </Button>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[11px] uppercase tracking-wider">
                      Data Analysis Studio
                    </Badge>
                    <span className="text-[11px] text-muted-foreground font-mono">
                      {activeDataset.name}
                    </span>
                  </div>
                  <h1 className="text-2xl font-bold text-foreground tracking-tight">
                    Statistical Analysis, Group By &amp; Pivot
                  </h1>
                </div>
              </div>
            </div>

            {/* Analysis Tool Component */}
            <AnalysisTabs key={tab} summary={activeDataset} initialTab={tab} />
          </div>
        )}
      </div>
    </div>
  );
}

export default function AnalysisPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-muted-foreground text-xs">Loading analysis studio...</div>}>
      <AnalysisContent />
    </Suspense>
  );
}
