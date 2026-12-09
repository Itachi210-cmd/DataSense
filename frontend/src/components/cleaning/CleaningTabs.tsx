"use client";

import React, { useState } from "react";
import { DatasetSummary } from "@/lib/types";
import { resetDataset } from "@/lib/api";
import { useDataset } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import FilterPanel from "./FilterPanel";
import SortPanel from "./SortPanel";
import MissingPanel from "./MissingPanel";
import DuplicatePanel from "./DuplicatePanel";
import EditDataPanel from "./EditDataPanel";
import DataTypePanel from "./DataTypePanel";
import {
  Filter,
  ArrowUpDown,
  FileQuestion,
  CopyCheck,
  FileEdit,
  Binary,
  RotateCcw,
  CheckCircle2,
  X,
} from "lucide-react";

interface CleaningTabsProps {
  summary: DatasetSummary;
  initialTab?: string;
  onClose?: () => void;
}

export default function CleaningTabs({
  summary,
  initialTab = "filter",
  onClose,
}: CleaningTabsProps) {
  const { loadAndSaveDataset } = useDataset();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  const handleSuccess = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => {
      setFeedback(null);
    }, 6000);
  };

  const handleReset = async () => {
    if (
      !confirm(
        `Revert dataset '${summary.name}' back to its original uploaded state? All cleaning steps will be undone.`
      )
    )
      return;
    setIsResetting(true);
    try {
      const res = await resetDataset(summary.id);
      await loadAndSaveDataset(res.summary);
      handleSuccess(res.message);
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Failed to reset dataset.");
    } finally {
      setIsResetting(false);
    }
  };

  const tabs = [
    { id: "filter", label: "Filter", icon: Filter, count: null },
    { id: "sort", label: "Sort", icon: ArrowUpDown, count: null },
    {
      id: "missing",
      label: "Missing Values",
      icon: FileQuestion,
      count: summary.missing_cells_count,
    },
    {
      id: "duplicates",
      label: "Duplicates",
      icon: CopyCheck,
      count: summary.duplicate_rows_count,
    },
    { id: "edit", label: "Edit Structure", icon: FileEdit, count: null },
    { id: "types", label: "Data Types", icon: Binary, count: null },
  ];

  return (
    <Card className="border-border bg-card">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 pb-3 border-b border-border">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-[#6B2BEA]" />
          <CardTitle className="text-sm sm:text-base font-semibold text-foreground">
            Data Cleaning Toolkit
          </CardTitle>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleReset}
            disabled={isResetting}
            title="Revert to original raw upload"
          >
            <RotateCcw
              data-icon="inline-start"
              className={isResetting ? "animate-spin" : undefined}
            />
            <span>Revert to Raw</span>
          </Button>

          {onClose && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onClose}
              title="Close cleaning panel"
            >
              <X />
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4 pt-4">
        {/* Tabs navigation */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <Button
                key={tab.id}
                type="button"
                variant={isActive ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveTab(tab.id)}
                className={
                  isActive
                    ? "bg-[#6B2BEA] text-white hover:bg-[#6B2BEA]/90 border-transparent"
                    : "text-muted-foreground hover:text-foreground"
                }
              >
                <Icon data-icon="inline-start" />
                <span>{tab.label}</span>
                {tab.count !== null && tab.count > 0 && (
                  <Badge
                    variant="outline"
                    className={
                      isActive
                        ? "ml-1 h-4 px-1.5 text-[10px] font-mono border-white/30 text-white bg-white/15"
                        : "ml-1 h-4 px-1.5 text-[10px] font-mono border-[#E8573A]/30 text-[#E8573A] bg-[#E8573A]/10"
                    }
                  >
                    {tab.count}
                  </Badge>
                )}
              </Button>
            );
          })}
        </div>

        {/* Live Feedback Message */}
        {feedback && (
          <div className="p-3 rounded-lg bg-[#3BA0E6]/10 border border-[#3BA0E6]/30 text-foreground text-xs flex items-center gap-2">
            <CheckCircle2 className="size-4 text-[#3BA0E6] shrink-0" />
            <span className="font-medium">{feedback}</span>
            <span className="text-[11px] text-muted-foreground ml-auto font-mono">
              Cleaned state auto-saved to disk
            </span>
          </div>
        )}

        {/* Active Tab Panel */}
        <div>
          {activeTab === "filter" && (
            <FilterPanel summary={summary} onSuccess={handleSuccess} />
          )}
          {activeTab === "sort" && (
            <SortPanel summary={summary} onSuccess={handleSuccess} />
          )}
          {activeTab === "missing" && (
            <MissingPanel summary={summary} onSuccess={handleSuccess} />
          )}
          {activeTab === "duplicates" && (
            <DuplicatePanel summary={summary} onSuccess={handleSuccess} />
          )}
          {activeTab === "edit" && (
            <EditDataPanel summary={summary} onSuccess={handleSuccess} />
          )}
          {activeTab === "types" && (
            <DataTypePanel summary={summary} onSuccess={handleSuccess} />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
