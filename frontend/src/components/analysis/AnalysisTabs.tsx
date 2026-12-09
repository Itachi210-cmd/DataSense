"use client";

import React, { useState } from "react";
import { DatasetSummary } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatsPanel from "./StatsPanel";
import GroupByPanel from "./GroupByPanel";
import PivotPanel from "./PivotPanel";
import { Calculator, Layers, Table2, X } from "lucide-react";

interface AnalysisTabsProps {
  summary: DatasetSummary;
  initialTab?: string;
  onClose?: () => void;
}

export default function AnalysisTabs({
  summary,
  initialTab = "stats",
  onClose,
}: AnalysisTabsProps) {
  const [currentTab, setCurrentTab] = useState(initialTab);

  const TABS = [
    {
      id: "stats",
      label: "Column Statistics",
      icon: Calculator,
    },
    {
      id: "groupby",
      label: "Group By Aggregation",
      icon: Layers,
    },
    {
      id: "pivot",
      label: "Pivot Table",
      icon: Table2,
    },
  ];

  return (
    <Card className="overflow-hidden border-border bg-card py-0 gap-0">
      <CardHeader className="flex flex-row items-center justify-between px-5 py-4 border-b border-border bg-muted/30">
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-lg bg-muted border border-border text-foreground">
            <Calculator className="size-4" />
          </div>
          <div>
            <CardTitle className="text-sm font-semibold text-foreground">
              Data Analysis Studio
            </CardTitle>
            <CardDescription className="text-xs">
              Calculate summary statistics, multi-variable group aggregations, and pivot tables.
            </CardDescription>
          </div>
        </div>

        {onClose && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            title="Close analysis studio"
          >
            <X />
          </Button>
        )}
      </CardHeader>

      {/* Tabs Switcher */}
      <div className="flex items-center border-b border-border px-4 bg-muted/20 overflow-x-auto">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCurrentTab(tab.id)}
              className={`flex items-center gap-2 py-3 px-4 border-b-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                isActive
                  ? "border-[#6B2BEA] text-foreground bg-card"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon
                className={`size-4 ${
                  isActive ? "text-[#6B2BEA]" : "text-muted-foreground"
                }`}
              />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tab Body */}
      <CardContent className="p-5">
        {currentTab === "stats" && <StatsPanel summary={summary} />}
        {currentTab === "groupby" && <GroupByPanel summary={summary} />}
        {currentTab === "pivot" && <PivotPanel summary={summary} />}
      </CardContent>
    </Card>
  );
}
