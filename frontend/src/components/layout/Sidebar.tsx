"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDataset } from "@/lib/store";
import { cn } from "@/lib/utils";
import {
  Table2,
  Filter,
  ArrowUpDown,
  FileQuestion,
  CopyX,
  FileEdit,
  Binary,
  Calculator,
  PieChart,
  BarChart3,
  Layers,
  Download,
  ChevronLeft,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";

interface NavItem {
  name: string;
  href: string;
  icon: LucideIcon;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: "DATASET",
    items: [
      { name: "Preview & Stats", href: "/workspace", icon: Table2 },
    ],
  },
  {
    title: "DATA CLEANING",
    items: [
      { name: "Filter Rows", href: "/workspace?tab=filter", icon: Filter },
      { name: "Sort Data", href: "/workspace?tab=sort", icon: ArrowUpDown },
      { name: "Missing Values", href: "/workspace?tab=missing", icon: FileQuestion },
      { name: "Remove Duplicates", href: "/workspace?tab=duplicates", icon: CopyX },
      { name: "Edit Data", href: "/workspace?tab=edit", icon: FileEdit },
      { name: "Data Types", href: "/workspace?tab=types", icon: Binary },
    ],
  },
  {
    title: "DATA ANALYSIS",
    items: [
      { name: "Column Statistics", href: "/workspace/analysis/stats", icon: Calculator },
      { name: "Group By Aggregation", href: "/workspace/analysis/groupby", icon: Layers },
      { name: "Pivot Table", href: "/workspace/analysis/pivot", icon: Table2 },
    ],
  },
  {
    title: "VISUALIZATION",
    items: [
      { name: "Create Chart", href: "/workspace/charts/create", icon: BarChart3 },
      { name: "My Charts", href: "/workspace/charts", icon: PieChart },
    ],
  },
  {
    title: "EXPORT",
    items: [
      { name: "Export Cleaned Data", href: "/workspace/export", icon: Download },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { activeDataset } = useDataset();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "relative flex flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-all duration-200 z-30 min-h-[calc(100vh-53px)]",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Collapse Toggle Button */}
      <button
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-5 z-40 flex size-6 items-center justify-center rounded-full bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? (
          <ChevronRight className="size-3.5" />
        ) : (
          <ChevronLeft className="size-3.5" />
        )}
      </button>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto py-4 px-2.5 flex flex-col gap-5">
        {NAV_SECTIONS.map((section) => (
          <div key={section.title} className="flex flex-col gap-1">
            {!collapsed && (
              <p className="px-2.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                {section.title}
              </p>
            )}

            <div className="flex flex-col gap-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isCurrent = pathname === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-2.5 py-2 rounded-md text-xs font-medium transition-colors",
                      isCurrent
                        ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold"
                        : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/50",
                      collapsed && "justify-center"
                    )}
                    title={collapsed ? item.name : undefined}
                  >
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        isCurrent ? "text-foreground" : "text-muted-foreground"
                      )}
                    />
                    {!collapsed && (
                      <span className="truncate">{item.name}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Active Dataset Footer Summary */}
      {!collapsed && activeDataset && (
        <div className="p-3 border border-sidebar-border bg-card m-2.5 rounded-lg flex flex-col gap-2">
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span className="font-semibold uppercase tracking-wider">
              Loaded Session
            </span>
            <span className="text-[#3BA0E6] font-medium">Online</span>
          </div>
          <p
            className="text-xs font-semibold text-foreground truncate"
            title={activeDataset.name}
          >
            {activeDataset.name}
          </p>
          <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-2 border-t border-border font-mono">
            <span>{activeDataset.row_count.toLocaleString()} rows</span>
            <span>{activeDataset.column_count} cols</span>
          </div>
        </div>
      )}
    </aside>
  );
}
