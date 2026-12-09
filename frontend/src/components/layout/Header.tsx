"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDataset } from "@/lib/store";
import { useTheme } from "@/lib/theme";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Upload,
  FileSpreadsheet,
  HardDrive,
  Layers,
  ArrowRight,
  ChevronRight,
  Table2,
  Moon,
  Sun,
} from "lucide-react";

export default function Header() {
  const pathname = usePathname();
  const { activeDataset } = useDataset();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  // The navbar must never appear on the landing page (/)
  if (pathname === "/") {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur-sm px-4 sm:px-6 py-2.5">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Brand / Logo & Breadcrumb */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-foreground hover:opacity-90 transition-opacity"
          >
            <div className="size-8 rounded-lg bg-muted border border-border flex items-center justify-center text-foreground">
              <Table2 className="size-4" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-base tracking-tight text-foreground">
                DataSense
              </span>
              <Badge variant="secondary" className="text-[10px] font-mono h-4 px-1.5">
                v1.0
              </Badge>
            </div>
          </Link>

          {activeDataset && (
            <div className="hidden md:flex items-center gap-2 pl-3 border-l border-border text-sm">
              <ChevronRight className="size-4 text-muted-foreground" />
              <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-muted/50 border border-border">
                <FileSpreadsheet className="size-3.5 text-muted-foreground" />
                <span
                  className="font-medium text-foreground text-xs truncate max-w-[220px]"
                  title={activeDataset.name}
                >
                  {activeDataset.name}
                </span>
                <Badge variant="outline" className="text-[11px] font-mono h-5 px-1.5 gap-1">
                  <Layers />
                  <span>{activeDataset.row_count.toLocaleString()} rows</span>
                </Badge>
                <Badge variant="outline" className="text-[11px] font-mono h-5 px-1.5 gap-1">
                  <HardDrive />
                  <span>{activeDataset.memory_usage_formatted}</span>
                </Badge>
              </div>
            </div>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Light mode" : "Dark mode"}
          >
            {isDark ? <Sun /> : <Moon />}
          </Button>
          {activeDataset ? (
            <>
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                className="hidden sm:inline-flex"
                render={<Link href="/workspace" />}
              >
                <span>Workspace</span>
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button
                size="sm"
                nativeButton={false}
                render={<Link href="/upload" />}
              >
                <Upload data-icon="inline-start" />
                <span>Switch Dataset</span>
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              nativeButton={false}
              render={<Link href="/upload" />}
            >
              <Upload data-icon="inline-start" />
              <span>Upload Dataset</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
