"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SampleDatasetInfo } from "@/lib/types";
import { fetchSampleDatasets, loadSampleDataset } from "@/lib/api";
import { useDataset } from "@/lib/store";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ShoppingBag,
  AlertTriangle,
  Loader2,
  ArrowRight,
  Layers,
  Columns,
  Database,
} from "lucide-react";

export default function DemoSelector() {
  const router = useRouter();
  const { loadAndSaveDataset } = useDataset();
  const [samples, setSamples] = useState<SampleDatasetInfo[]>([]);
  const [loadingSampleId, setLoadingSampleId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSampleDatasets()
      .then(setSamples)
      .catch((err) => {
        console.warn("Could not fetch samples from FastAPI", err);
      });
  }, []);

  const handleLoadSample = async (sampleId: string) => {
    setLoadingSampleId(sampleId);
    setError(null);
    try {
      const summary = await loadSampleDataset(sampleId);
      await loadAndSaveDataset(summary);
      router.push("/workspace");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to load sample dataset"
      );
      setLoadingSampleId(null);
    }
  };

  if (samples.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Database className="size-4 text-muted-foreground" />
        <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Try with Demo Datasets (Instant 1-Click Load)
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {samples.map((s) => {
          const isMessy = s.id.includes("messy");
          const isLoading = loadingSampleId === s.id;

          return (
            <Card
              key={s.id}
              onClick={() => !loadingSampleId && handleLoadSample(s.id)}
              className="group cursor-pointer hover:border-foreground/30 transition-colors justify-between"
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg border border-border bg-muted text-foreground">
                      {isMessy ? (
                        <AlertTriangle className="size-4 text-[#E8573A]" />
                      ) : (
                        <ShoppingBag className="size-4 text-[#6B2BEA]" />
                      )}
                    </div>
                    <div>
                      <CardTitle className="text-sm font-semibold text-foreground">
                        {s.name}
                      </CardTitle>
                      <span className="text-[11px] text-muted-foreground uppercase font-mono">
                        .{s.file_type}
                      </span>
                    </div>
                  </div>

                  <Badge
                    variant="outline"
                    className={
                      isMessy
                        ? "text-[10px] uppercase font-semibold border-[#E8573A]/30 text-[#E8573A] bg-[#E8573A]/10"
                        : "text-[10px] uppercase font-semibold border-[#6B2BEA]/30 text-[#6B2BEA] bg-[#6B2BEA]/10"
                    }
                  >
                    {isMessy ? "Messy Demo" : "Clean Demo"}
                  </Badge>
                </div>
                <CardDescription className="text-xs line-clamp-2 pt-1">
                  {s.description}
                </CardDescription>
              </CardHeader>

              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {s.tags.map((tag, idx) => (
                    <Badge key={idx} variant="secondary" className="text-[10px]">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>

              <CardFooter className="justify-between text-xs py-3">
                <div className="flex items-center gap-3 text-muted-foreground">
                  <span className="flex items-center gap-1 font-medium">
                    <Layers className="size-3.5" />
                    {s.row_count.toLocaleString()} rows
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 font-medium">
                    <Columns className="size-3.5" />
                    {s.column_count} columns
                  </span>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={Boolean(loadingSampleId)}
                  className="text-xs font-semibold text-foreground"
                >
                  {isLoading ? (
                    <>
                      <Loader2 data-icon="inline-start" className="animate-spin" />
                      <span>Loading...</span>
                    </>
                  ) : (
                    <>
                      <span>Load Demo</span>
                      <ArrowRight data-icon="inline-end" />
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {error && (
        <p className="text-xs text-destructive mt-2">
          Error: {error}
        </p>
      )}
    </div>
  );
}
