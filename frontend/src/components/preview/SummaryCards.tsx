"use client";

import React from "react";
import { DatasetSummary } from "@/lib/types";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Layers,
  Columns,
  AlertTriangle,
  CopyCheck,
  HardDrive,
  FileText,
} from "lucide-react";

interface SummaryCardsProps {
  summary: DatasetSummary;
}

export function SummaryCardsSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {Array.from({ length: 6 }).map((_, idx) => (
        <Card key={idx} size="sm">
          <CardHeader>
            <Skeleton className="h-3.5 w-20" />
            <CardAction>
              <Skeleton className="size-7 rounded-lg" />
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-1.5">
            <Skeleton className="h-6 w-16" />
            <Skeleton className="h-3 w-24" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function SummaryCards({ summary }: SummaryCardsProps) {
  const cards = [
    {
      title: "Total Rows",
      value: summary.row_count.toLocaleString(),
      subtitle: `${summary.columns.length} columns loaded`,
      icon: Layers,
      iconClass: "bg-muted text-muted-foreground border-border",
    },
    {
      title: "Total Columns",
      value: summary.column_count.toString(),
      subtitle: "Features / Attributes",
      icon: Columns,
      iconClass: "bg-muted text-muted-foreground border-border",
    },
    {
      title: "Missing Values",
      value: summary.missing_cells_count.toLocaleString(),
      subtitle: `${summary.missing_cells_percentage}% of all cells`,
      icon: AlertTriangle,
      iconClass:
        summary.missing_cells_count > 0
          ? "bg-[#E8573A]/10 text-[#E8573A] border-[#E8573A]/30"
          : "bg-muted text-muted-foreground border-border",
    },
    {
      title: "Duplicate Rows",
      value: summary.duplicate_rows_count.toLocaleString(),
      subtitle:
        summary.duplicate_rows_count > 0
          ? "Potential redundancy"
          : "No duplicates found",
      icon: CopyCheck,
      iconClass:
        summary.duplicate_rows_count > 0
          ? "bg-destructive/10 text-destructive border-destructive/20"
          : "bg-muted text-muted-foreground border-border",
    },
    {
      title: "Memory Size",
      value: summary.memory_usage_formatted,
      subtitle: `Disk: ${summary.file_size_formatted}`,
      icon: HardDrive,
      iconClass: "bg-muted text-muted-foreground border-border",
    },
    {
      title: "File Format",
      value: summary.file_type.toUpperCase(),
      subtitle: "Parsed via Pandas Engine",
      icon: FileText,
      iconClass: "bg-muted text-muted-foreground border-border",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {cards.map((c, idx) => {
        const Icon = c.icon;
        return (
          <Card key={idx} size="sm" className="justify-between">
            <CardHeader className="items-center">
              <CardTitle className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                {c.title}
              </CardTitle>
              <CardAction>
                <div className={`p-1.5 rounded-md border ${c.iconClass}`}>
                  <Icon className="size-3.5" />
                </div>
              </CardAction>
            </CardHeader>

            <CardContent className="flex flex-col gap-0.5">
              <div className="text-xl font-bold tracking-tight text-foreground">
                {c.value}
              </div>
              <CardDescription className="text-[11px] truncate">
                {c.subtitle}
              </CardDescription>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
