"use client";

import React from "react";
import { ColumnMeta } from "@/lib/types";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Binary,
  Hash,
  Calendar,
  Type,
} from "lucide-react";

interface ColumnStatsProps {
  column: ColumnMeta | null;
  onClose: () => void;
}

export function getTypeBadgeConfig(type: string) {
  switch (type) {
    case "Number":
      return {
        className: "text-foreground border-border bg-muted/60",
        icon: Hash,
      };
    case "Date":
      return {
        className: "text-foreground border-border bg-muted/60",
        icon: Calendar,
      };
    case "Boolean":
      return {
        className: "text-foreground border-border bg-muted/60",
        icon: Binary,
      };
    default:
      return {
        className: "text-foreground border-border bg-muted/60",
        icon: Type,
      };
  }
}

export default function ColumnStats({ column, onClose }: ColumnStatsProps) {
  const badge = column ? getTypeBadgeConfig(column.data_type) : null;
  const TypeIcon = badge?.icon ?? Type;

  return (
    <Sheet
      open={Boolean(column)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
        {column && (
          <>
            <SheetHeader className="border-b border-border pb-4">
              <div className="flex items-center gap-2.5 pr-8">
                <span className="size-8 shrink-0 rounded-md bg-muted border border-border font-mono font-semibold text-sm text-foreground flex items-center justify-center">
                  {column.letter}
                </span>
                <div className="min-w-0 flex flex-col gap-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <SheetTitle className="text-base font-semibold text-foreground truncate">
                      {column.name}
                    </SheetTitle>
                    <Badge variant="outline" className={badge?.className}>
                      <TypeIcon />
                      {column.data_type}
                    </Badge>
                  </div>
                  <SheetDescription className="text-xs">
                    Index #{column.index + 1} • Original dtype:{" "}
                    <code className="text-foreground font-mono">
                      {column.original_dtype}
                    </code>
                  </SheetDescription>
                </div>
              </div>
            </SheetHeader>

            <div className="flex flex-col gap-5 p-4">
              {/* Core Distribution Metrics */}
              <div className="grid grid-cols-3 gap-2.5">
                <Card size="sm" className="text-center">
                  <CardHeader className="pb-0">
                    <CardTitle className="text-[10px] uppercase font-semibold text-muted-foreground">
                      Non-Null
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-base font-bold text-foreground">
                      {column.non_null_count.toLocaleString()}
                    </p>
                  </CardContent>
                </Card>

                <Card size="sm" className="text-center">
                  <CardHeader className="pb-0">
                    <CardTitle className="text-[10px] uppercase font-semibold text-muted-foreground">
                      Missing
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p
                      className={`text-sm font-bold ${
                        column.null_count > 0 ? "text-[#E8573A]" : "text-foreground"
                      }`}
                    >
                      {column.null_count.toLocaleString()} ({column.null_percentage}%)
                    </p>
                  </CardContent>
                </Card>

                <Card size="sm" className="text-center">
                  <CardHeader className="pb-0">
                    <CardTitle className="text-[10px] uppercase font-semibold text-muted-foreground">
                      Unique
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-base font-bold text-foreground">
                      {column.unique_count.toLocaleString()}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Numeric Statistics (if applicable) */}
              {column.data_type === "Number" && (
                <Card size="sm">
                  <CardHeader>
                    <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Statistical Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-2.5 rounded-md bg-muted/50 border border-border">
                        <span className="text-muted-foreground text-[10px] block">MIN</span>
                        <span className="font-semibold text-foreground font-mono">
                          {column.min_value ?? "N/A"}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-md bg-muted/50 border border-border">
                        <span className="text-muted-foreground text-[10px] block">MAX</span>
                        <span className="font-semibold text-foreground font-mono">
                          {column.max_value ?? "N/A"}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-md bg-muted/50 border border-border">
                        <span className="text-muted-foreground text-[10px] block">MEAN</span>
                        <span className="font-semibold text-foreground font-mono">
                          {column.mean_value ?? "N/A"}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-md bg-muted/50 border border-border">
                        <span className="text-muted-foreground text-[10px] block">MEDIAN</span>
                        <span className="font-semibold text-foreground font-mono">
                          {column.median_value ?? "N/A"}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Sample Values */}
              {column.sample_values && column.sample_values.length > 0 && (
                <div className="flex flex-col gap-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Sample Distinct Values
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {column.sample_values.map((val, idx) => (
                      <Badge
                        key={idx}
                        variant="secondary"
                        className="font-mono text-xs px-2.5 py-1 h-auto rounded-md"
                      >
                        {val === null || val === "" ? (
                          <span className="text-destructive italic">&lt;null&gt;</span>
                        ) : (
                          String(val)
                        )}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <SheetFooter className="border-t border-border">
              <Button variant="secondary" onClick={onClose} className="w-full sm:w-auto">
                Close Inspector
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
