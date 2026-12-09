"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { fetchSampleDatasets, loadSampleDataset } from "@/lib/api";
import { useDataset } from "@/lib/store";
import { useTheme } from "@/lib/theme";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ArrowRight,
  BarChart3,
  Binary,
  Calendar,
  FileSpreadsheet,
  Filter,
  Hash,
  Loader2,
  Moon,
  Search,
  Sun,
  Table2,
  Type,
  Upload,
  X,
} from "lucide-react";

type ColumnKey = "order_id" | "customer" | "amount" | "order_date" | "verified";

interface PreviewColumn {
  key: ColumnKey;
  letter: string;
  label: string;
  dataType: "Text" | "Number" | "Date" | "Boolean";
  nullCount: number;
  uniqueCount: number;
  summary: string;
}

const PREVIEW_COLUMNS: PreviewColumn[] = [
  {
    key: "order_id",
    letter: "A",
    label: "order_id",
    dataType: "Text",
    nullCount: 0,
    uniqueCount: 6,
    summary: "100% unique identifiers",
  },
  {
    key: "customer",
    letter: "B",
    label: "customer",
    dataType: "Text",
    nullCount: 1,
    uniqueCount: 5,
    summary: "1 missing value • top: Acme Corp",
  },
  {
    key: "amount",
    letter: "C",
    label: "amount",
    dataType: "Number",
    nullCount: 1,
    uniqueCount: 5,
    summary: "min 640.25 • max 3,410.00 • mean 1,666.15",
  },
  {
    key: "order_date",
    letter: "D",
    label: "order_date",
    dataType: "Date",
    nullCount: 0,
    uniqueCount: 5,
    summary: "2026-03-14 to 2026-03-18",
  },
  {
    key: "verified",
    letter: "E",
    label: "verified",
    dataType: "Boolean",
    nullCount: 1,
    uniqueCount: 2,
    summary: "4 true • 1 false • 1 null",
  },
];

const RAW_ROWS = [
  { id: 1, order_id: "ORD-1042", customer: "Acme Corp", amount: "1,240.50", order_date: "2026-03-14", verified: "true" },
  { id: 2, order_id: "ORD-1043", customer: "Northwind", amount: null, order_date: "2026-03-15", verified: "true" },
  { id: 3, order_id: "ORD-1044", customer: "Globex", amount: "890.00", order_date: "2026-03-15", verified: "false" },
  { id: 4, order_id: "ORD-1045", customer: null, amount: "2,150.00", order_date: "2026-03-16", verified: "true" },
  { id: 5, order_id: "ORD-1046", customer: "Initech", amount: "640.25", order_date: "2026-03-17", verified: null },
  { id: 6, order_id: "ORD-1047", customer: "Umbrella", amount: "3,410.00", order_date: "2026-03-18", verified: "true" },
];

const CLEANED_ROWS = [
  { id: 1, order_id: "ORD-1042", customer: "Acme Corp", amount: "1,240.50", order_date: "2026-03-14", verified: "true" },
  { id: 2, order_id: "ORD-1043", customer: "Northwind", amount: "1,666.15", order_date: "2026-03-15", verified: "true" },
  { id: 3, order_id: "ORD-1044", customer: "Globex", amount: "890.00", order_date: "2026-03-15", verified: "false" },
  { id: 4, order_id: "ORD-1045", customer: "Unknown", amount: "2,150.00", order_date: "2026-03-16", verified: "true" },
  { id: 5, order_id: "ORD-1046", customer: "Initech", amount: "640.25", order_date: "2026-03-17", verified: "false" },
  { id: 6, order_id: "ORD-1047", customer: "Umbrella", amount: "3,410.00", order_date: "2026-03-18", verified: "true" },
];

const CHART_BARS = [
  { customer: "Umbrella", value: 3410.0, formatted: "$3,410.00", pct: 100, color: "var(--landing-accent-violet)" },
  { customer: "Unknown", value: 2150.0, formatted: "$2,150.00", pct: 63, color: "var(--landing-accent-blue)" },
  { customer: "Northwind", value: 1666.15, formatted: "$1,666.15", pct: 49, color: "var(--landing-accent-violet)" },
  { customer: "Acme Corp", value: 1240.5, formatted: "$1,240.50", pct: 36, color: "var(--landing-accent-blue)" },
  { customer: "Globex", value: 890.0, formatted: "$890.00", pct: 26, color: "var(--landing-accent-coral)" },
  { customer: "Initech", value: 640.25, formatted: "$640.25", pct: 19, color: "var(--landing-accent-coral)" },
];

const QUICK_STATS = [
  {
    value: "50 MB",
    label: "Max spreadsheet upload",
    detail: "CSV, XLSX, and XLS parsed directly via Pandas",
    accent: "var(--landing-accent-violet)",
  },
  {
    value: "4 types",
    label: "Automatic schema inference",
    detail: "Text, Number, Date, and Boolean detection per column",
    accent: "var(--landing-accent-blue)",
  },
  {
    value: "3 formats",
    label: "Export-ready outputs",
    detail: "Download cleaned CSV, Excel workbooks, or PNG charts",
    accent: "var(--landing-accent-coral)",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Inspect & profile",
    description:
      "Upload CSV or Excel files to inspect column types, missing-cell counts, duplicates, and per-column distributions.",
    details: [
      "Automatic type inference (Text, Number, Date, Boolean)",
      "Column distribution sheet with min, max, mean, and median",
      "Instant missing-value and duplicate-row counts",
    ],
    accent: "var(--landing-accent-violet)",
    icon: Search,
  },
  {
    step: "02",
    title: "Clean & transform",
    description:
      "Filter rows, sort columns, impute or drop nulls, deduplicate records, and edit individual cells inline.",
    details: [
      "Multi-condition row filtering and sorting",
      "Mean, median, mode, or custom null imputation",
      "Double-click inline cell editing with raw-state revert",
    ],
    accent: "var(--landing-accent-coral)",
    icon: Filter,
  },
  {
    step: "03",
    title: "Analyze & export",
    description:
      "Compute summary statistics, group-by aggregations, pivot tables, and interactive charts, then export CSV, XLSX, or PNG.",
    details: [
      "Group-by aggregations and multi-axis pivot tables",
      "Bar, line, pie, and scatter charts",
      "One-click export to CSV, XLSX, or PNG",
    ],
    accent: "var(--landing-accent-blue)",
    icon: BarChart3,
  },
];

function TypeIcon({ type }: { type: PreviewColumn["dataType"] }) {
  switch (type) {
    case "Number":
      return <Hash />;
    case "Date":
      return <Calendar />;
    case "Boolean":
      return <Binary />;
    default:
      return <Type />;
  }
}

export default function HomePage() {
  const router = useRouter();
  const { loadAndSaveDataset } = useDataset();
  const { theme, toggleTheme } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();

  const darkMode = theme === "dark";
  const [previewMode, setPreviewMode] = useState<"raw" | "cleaned" | "chart">("raw");
  const [selectedColumn, setSelectedColumn] = useState<PreviewColumn | null>(
    PREVIEW_COLUMNS[2]
  );
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [demoNotice, setDemoNotice] = useState<string | null>(null);

  const activeRows = previewMode === "raw" ? RAW_ROWS : CLEANED_ROWS;

  const handleOneClickDemo = async () => {
    setLoadingDemo(true);
    setDemoNotice(null);
    try {
      const samples = await fetchSampleDatasets();
      if (samples.length > 0) {
        const summary = await loadSampleDataset(samples[0].id);
        await loadAndSaveDataset(summary);
        router.push("/workspace");
        return;
      }
      setDemoNotice("No active backend sample found — opening demo selector...");
      setTimeout(() => router.push("/upload#demos"), 600);
    } catch {
      setDemoNotice("Backend offline — opening demo selector...");
      setTimeout(() => router.push("/upload#demos"), 600);
    } finally {
      setLoadingDemo(false);
    }
  };

  const revealProps = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 16 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.2 },
        transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <div
      data-mode={darkMode ? "dark" : "light"}
      className="landing-theme flex-1 flex flex-col min-h-screen transition-colors duration-200"
    >
      {/* Top Bar */}
      <header className="w-full border-b border-[var(--landing-border)] bg-[var(--landing-bg)]/95 backdrop-blur-sm sticky top-0 z-40 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 sm:gap-3 text-[var(--landing-text-primary)] rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--landing-accent-violet)] shrink-0"
          >
            <div className="size-9 sm:size-10 rounded-full bg-[var(--landing-cta-bg)] text-[var(--landing-cta-text)] flex items-center justify-center transition-colors duration-200">
              <Table2 className="size-4 sm:size-5" />
            </div>
            <span className="font-semibold text-[16px] sm:text-[18px] tracking-tight">
              DataSense
            </span>
          </Link>

          <nav className="flex items-center gap-1.5 sm:gap-3" aria-label="Primary">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              title={darkMode ? "Light mode" : "Dark mode"}
              className="size-9 sm:size-10 rounded-full border border-[var(--landing-border)] bg-[var(--landing-surface)] text-[var(--landing-text-primary)] hover:border-[var(--landing-text-primary)] flex items-center justify-center transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--landing-accent-violet)]"
            >
              {darkMode ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
            <Button
              variant="ghost"
              nativeButton={false}
              className="rounded-full px-3 sm:px-5 h-9 sm:h-11 text-[14px] sm:text-[16px] font-medium text-[var(--landing-text-primary)] hover:bg-[var(--landing-surface)] focus-visible:ring-2 focus-visible:ring-[var(--landing-accent-violet)]"
              render={<Link href="/workspace" />}
            >
              <span>Workspace</span>
            </Button>
            <Button
              nativeButton={false}
              className="rounded-full px-4 sm:px-6 h-9 sm:h-11 text-[14px] sm:text-[16px] font-medium bg-[var(--landing-cta-bg)] text-[var(--landing-cta-text)] hover:bg-[var(--landing-accent-violet)] hover:text-[var(--landing-text-light)] transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[var(--landing-accent-violet)]"
              render={<Link href="/upload" />}
            >
              <Upload data-icon="inline-start" />
              <span>Upload</span>
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 py-12 sm:py-20 flex flex-col gap-16 sm:gap-20">
        {/* Hero Section */}
        <section
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
          aria-labelledby="hero-heading"
        >
          <motion.div
            className="lg:col-span-6 flex flex-col gap-6"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="rounded-full px-4 py-1.5 h-auto text-[14px] font-medium border-[var(--landing-border)] bg-[var(--landing-surface)] text-[var(--landing-text-primary)]"
              >
                No-code data workspace
              </Badge>
            </div>

            <h1
              id="hero-heading"
              className="text-[44px] sm:text-[64px] xl:text-[80px] font-semibold tracking-[-0.03em] text-[var(--landing-text-primary)] leading-[1.04]"
            >
              Clean, analyze, and chart messy spreadsheets.
            </h1>

            <p className="text-[18px] leading-[1.6] text-[var(--landing-text-secondary)] max-w-xl font-normal">
              Take raw CSV or Excel files from messy nulls and duplicates to
              profiled tables, aggregations, and export-ready charts without
              writing formulas.
            </p>

            <div className="flex flex-col gap-2.5 pt-2">
              <div className="flex flex-wrap items-center gap-4">
                <Button
                  size="lg"
                  nativeButton={false}
                  className="rounded-full h-14 px-8 text-[16px] font-semibold bg-[var(--landing-cta-bg)] text-[var(--landing-cta-text)] hover:bg-[var(--landing-accent-violet)] hover:text-[var(--landing-text-light)] transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[var(--landing-accent-violet)]"
                  render={<Link href="/upload" id="upload-file-button" />}
                >
                  <Upload data-icon="inline-start" />
                  <span>Upload file</span>
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleOneClickDemo}
                  disabled={loadingDemo}
                  id="try-demo-button"
                  className="rounded-full h-14 px-8 text-[16px] font-semibold bg-[var(--landing-surface)] text-[var(--landing-text-primary)] border-[var(--landing-border)] hover:border-[var(--landing-text-primary)] transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[var(--landing-accent-violet)]"
                >
                  {loadingDemo ? (
                    <>
                      <Loader2 data-icon="inline-start" className="animate-spin" />
                      <span>Loading demo...</span>
                    </>
                  ) : (
                    <>
                      <FileSpreadsheet data-icon="inline-start" />
                      <span>Try demo</span>
                    </>
                  )}
                </Button>
              </div>
              {demoNotice && (
                <p
                  role="status"
                  className="text-[14px] text-[var(--landing-text-secondary)]"
                >
                  {demoNotice}
                </p>
              )}
            </div>
          </motion.div>

          {/* Interactive Product Preview Card */}
          <motion.div
            className="lg:col-span-6"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <Card className="rounded-[32px] overflow-hidden border border-[var(--landing-border)] bg-[var(--landing-surface)] ring-0 shadow-[var(--landing-shadow-sm)] py-0 gap-0 transition-colors duration-200">
              <CardHeader className="border-b border-[var(--landing-border)] bg-[var(--landing-surface)] px-5 sm:px-6 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="size-8 rounded-full bg-[var(--landing-bg)] border border-[var(--landing-border)] flex items-center justify-center text-[var(--landing-text-primary)] shrink-0">
                      {previewMode === "chart" ? (
                        <BarChart3 className="size-4" />
                      ) : (
                        <FileSpreadsheet className="size-4" />
                      )}
                    </div>
                    <CardTitle className="text-[16px] font-semibold text-[var(--landing-text-primary)] truncate">
                      {previewMode === "raw"
                        ? "q1_orders_raw.csv"
                        : previewMode === "cleaned"
                        ? "q1_orders_cleaned.csv"
                        : "amount by customer"}
                    </CardTitle>
                  </div>

                  {/* Raw / Cleaned / Chart Toggle */}
                  <div
                    className="inline-flex items-center rounded-full bg-[var(--landing-bg)] border border-[var(--landing-border)] p-1 gap-1"
                    role="group"
                    aria-label="Preview mode"
                  >
                    {(["raw", "cleaned", "chart"] as const).map((mode) => {
                      const active = previewMode === mode;
                      const label =
                        mode === "raw"
                          ? "Raw"
                          : mode === "cleaned"
                          ? "Cleaned"
                          : "Chart";
                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setPreviewMode(mode)}
                          className={`rounded-full px-3 sm:px-3.5 py-1 text-[14px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--landing-accent-violet)] ${
                            active
                              ? mode === "raw"
                                ? "bg-[var(--landing-cta-bg)] text-[var(--landing-cta-text)]"
                                : "bg-[var(--landing-accent-violet)] text-[var(--landing-text-light)]"
                              : "text-[var(--landing-text-secondary)] hover:text-[var(--landing-text-primary)]"
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-0">
                <AnimatePresence mode="wait">
                  {previewMode === "chart" ? (
                    <motion.div
                      key="chart-view"
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="p-6 flex flex-col gap-5"
                    >
                      <div className="flex items-center justify-between text-[14px]">
                        <span className="font-medium text-[var(--landing-text-primary)]">
                          Order revenue distribution (cleaned)
                        </span>
                        <span className="text-[var(--landing-text-secondary)]">
                          Total: $9,996.90
                        </span>
                      </div>

                      <div className="flex flex-col gap-3.5">
                        {CHART_BARS.map((bar, idx) => (
                          <div key={bar.customer} className="flex flex-col gap-1.5">
                            <div className="flex items-center justify-between text-[14px]">
                              <span className="font-medium text-[var(--landing-text-primary)]">
                                {bar.customer}
                              </span>
                              <span className="text-[var(--landing-text-secondary)]">
                                {bar.formatted}
                              </span>
                            </div>
                            <div className="w-full h-3 rounded-full bg-[var(--landing-bg)] border border-[var(--landing-border)] overflow-hidden">
                              <motion.div
                                className="h-full rounded-full"
                                style={{ backgroundColor: bar.color }}
                                initial={
                                  prefersReducedMotion
                                    ? { width: `${bar.pct}%` }
                                    : { width: 0 }
                                }
                                animate={{ width: `${bar.pct}%` }}
                                transition={{
                                  duration: 0.45,
                                  delay: prefersReducedMotion ? 0 : idx * 0.05,
                                  ease: [0.22, 1, 0.36, 1],
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={previewMode}
                      initial={prefersReducedMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                      transition={{ duration: 0.18 }}
                    >
                      <Table className="text-[14px] min-w-[560px]">
                        <TableHeader>
                          <TableRow className="hover:bg-transparent border-b border-[var(--landing-border)] bg-[var(--landing-bg)]">
                            <TableHead className="w-11 text-center font-medium text-[14px] text-[var(--landing-text-secondary)] border-r border-[var(--landing-border)]">
                              #
                            </TableHead>
                            {PREVIEW_COLUMNS.map((col, idx) => {
                              const isSelected = selectedColumn?.key === col.key;
                              const isLast = idx === PREVIEW_COLUMNS.length - 1;
                              return (
                                <TableHead
                                  key={col.key}
                                  onClick={() => setSelectedColumn(col)}
                                  className={`py-3 px-4 cursor-pointer transition-colors ${
                                    isLast ? "" : "border-r border-[var(--landing-border)]"
                                  } ${
                                    isSelected
                                      ? "bg-[var(--landing-surface)]"
                                      : "hover:bg-[var(--landing-surface)]/70"
                                  }`}
                                  title={`Inspect ${col.label} distribution`}
                                >
                                  <div className="flex flex-col gap-1.5">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-[14px] font-medium text-[var(--landing-text-secondary)]">
                                        {col.letter}
                                      </span>
                                      <Badge
                                        variant="outline"
                                        className="rounded-full h-6 px-2.5 text-[14px] font-normal border-[var(--landing-border)] bg-[var(--landing-surface)] text-[var(--landing-text-primary)]"
                                      >
                                        <TypeIcon type={col.dataType} />
                                        {col.dataType}
                                      </Badge>
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-semibold text-[14px] text-[var(--landing-text-primary)]">
                                        {col.label}
                                      </span>
                                      {isSelected && (
                                        <span
                                          className="size-2 rounded-full shrink-0"
                                          style={{
                                            backgroundColor: "var(--landing-accent-violet)",
                                          }}
                                        />
                                      )}
                                    </div>
                                  </div>
                                </TableHead>
                              );
                            })}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {activeRows.map((row) => (
                            <TableRow
                              key={row.id}
                              className="border-b border-[var(--landing-border)] hover:bg-[var(--landing-bg)]/60 transition-colors"
                            >
                              <TableCell className="text-center text-[14px] text-[var(--landing-text-secondary)] py-3 px-2 border-r border-[var(--landing-border)] bg-[var(--landing-bg)]/50">
                                {row.id}
                              </TableCell>
                              <TableCell className="py-3 px-4 text-[14px] font-medium text-[var(--landing-text-primary)] border-r border-[var(--landing-border)]">
                                {row.order_id}
                              </TableCell>
                              <TableCell className="py-3 px-4 text-[14px] text-[var(--landing-text-primary)] border-r border-[var(--landing-border)]">
                                {row.customer ?? (
                                  <Badge
                                    variant="outline"
                                    className="rounded-full h-6 px-2.5 text-[14px] font-medium border-[var(--landing-accent-coral)] text-[var(--landing-accent-coral)] bg-[var(--landing-surface)]"
                                  >
                                    &lt;null&gt;
                                  </Badge>
                                )}
                              </TableCell>
                              <TableCell className="py-3 px-4 text-[14px] text-right text-[var(--landing-text-primary)] border-r border-[var(--landing-border)]">
                                {row.amount ?? (
                                  <Badge
                                    variant="outline"
                                    className="rounded-full h-6 px-2.5 text-[14px] font-medium border-[var(--landing-accent-coral)] text-[var(--landing-accent-coral)] bg-[var(--landing-surface)]"
                                  >
                                    &lt;null&gt;
                                  </Badge>
                                )}
                              </TableCell>
                              <TableCell className="py-3 px-4 text-[14px] text-[var(--landing-text-secondary)] border-r border-[var(--landing-border)]">
                                {row.order_date}
                              </TableCell>
                              <TableCell className="py-3 px-4 text-[14px] text-[var(--landing-text-secondary)]">
                                {row.verified ?? (
                                  <Badge
                                    variant="outline"
                                    className="rounded-full h-6 px-2.5 text-[14px] font-medium border-[var(--landing-accent-coral)] text-[var(--landing-accent-coral)] bg-[var(--landing-surface)]"
                                  >
                                    &lt;null&gt;
                                  </Badge>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>

                      {/* Inline Column Inspector Bar */}
                      {selectedColumn && (
                        <div className="px-6 py-3.5 bg-[var(--landing-bg)] border-t border-[var(--landing-border)] flex flex-wrap items-center justify-between gap-3 text-[14px]">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <Badge
                              variant="outline"
                              className="rounded-full px-3 py-0.5 h-auto text-[14px] font-medium border-[var(--landing-border)] bg-[var(--landing-surface)] text-[var(--landing-text-primary)]"
                            >
                              Column {selectedColumn.letter}: {selectedColumn.label}
                            </Badge>
                            <span className="text-[var(--landing-text-secondary)]">
                              {previewMode === "cleaned"
                                ? `0 nulls • ${selectedColumn.uniqueCount} unique`
                                : `${selectedColumn.summary} • ${selectedColumn.uniqueCount} unique`}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedColumn(null)}
                            className="text-[var(--landing-text-secondary)] hover:text-[var(--landing-text-primary)] rounded-full p-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--landing-accent-violet)]"
                            aria-label="Dismiss column summary"
                          >
                            <X className="size-4" />
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </motion.div>
        </section>

        {/* Quick-Stats Strip */}
        <motion.section
          {...revealProps}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
          aria-label="Platform highlights"
        >
          {QUICK_STATS.map((stat) => (
            <Card
              key={stat.label}
              className="rounded-[24px] bg-[var(--landing-surface)] border border-[var(--landing-border)] ring-0 p-2 transition-colors duration-200"
            >
              <CardHeader className="gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[36px] font-semibold tracking-[-0.02em] leading-[1.1] text-[var(--landing-text-primary)]">
                    {stat.value}
                  </span>
                  <span
                    className="size-3 rounded-full shrink-0"
                    style={{ backgroundColor: stat.accent }}
                  />
                </div>
                <CardTitle className="text-[18px] font-semibold text-[var(--landing-text-primary)]">
                  {stat.label}
                </CardTitle>
                <CardDescription className="text-[14px] text-[var(--landing-text-secondary)]">
                  {stat.detail}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </motion.section>

        {/* High-Contrast Workflow Band */}
        <motion.section
          {...revealProps}
          className="rounded-[32px] bg-[var(--landing-band-bg)] text-[var(--landing-band-text)] border border-[var(--landing-border)] p-8 sm:p-14 flex flex-col gap-10 transition-colors duration-200"
          aria-labelledby="workflow-heading"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex flex-col gap-3 max-w-2xl">
              <p className="text-[14px] font-medium text-[var(--landing-text-secondary)]">
                Workflow
              </p>
              <h2
                id="workflow-heading"
                className="text-[36px] sm:text-[50px] font-semibold tracking-[-0.02em] leading-[1.12] text-[var(--landing-band-text)]"
              >
                From raw upload to clean output
              </h2>
            </div>
            <p className="text-[18px] text-[var(--landing-text-secondary)] max-w-md leading-[1.5]">
              Three focused steps inside one spreadsheet workspace.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {WORKFLOW_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.4,
                    delay: prefersReducedMotion ? 0 : idx * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <Card className="h-full rounded-[24px] bg-[var(--landing-surface)] text-[var(--landing-text-primary)] border border-[var(--landing-border)] ring-0 p-2 justify-between transition-colors duration-200">
                    <CardHeader className="gap-3">
                      <div className="flex items-center justify-between">
                        <span
                          className="inline-flex items-center justify-center rounded-full px-3 py-1 text-[14px] font-semibold text-[var(--landing-text-light)]"
                          style={{ backgroundColor: item.accent }}
                        >
                          Step {item.step}
                        </span>
                        <div className="size-10 rounded-full bg-[var(--landing-bg)] border border-[var(--landing-border)] flex items-center justify-center text-[var(--landing-text-primary)]">
                          <Icon className="size-4" />
                        </div>
                      </div>
                      <CardTitle className="text-[28px] font-semibold tracking-[-0.02em] leading-[1.25] text-[var(--landing-text-primary)]">
                        {item.title}
                      </CardTitle>
                      <CardDescription className="text-[16px] leading-[1.6] text-[var(--landing-text-secondary)]">
                        {item.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-4 border-t border-[var(--landing-border)]">
                      <ul className="flex flex-col gap-2.5 text-[14px] text-[var(--landing-text-primary)]">
                        {item.details.map((detail) => (
                          <li key={detail} className="flex items-start gap-2.5">
                            <span
                              className="mt-2 size-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: item.accent }}
                            />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        {/* Footer CTA */}
        <motion.footer
          {...revealProps}
          className="rounded-[32px] bg-[var(--landing-surface)] border border-[var(--landing-border)] p-8 sm:p-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 transition-colors duration-200"
        >
          <div className="flex flex-col gap-2 max-w-xl">
            <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.02em] leading-[1.2] text-[var(--landing-text-primary)]">
              Ready to inspect your dataset?
            </h2>
            <p className="text-[18px] text-[var(--landing-text-secondary)]">
              Upload a CSV or Excel file or start with a built-in sample.
            </p>
          </div>

          <Button
            size="lg"
            nativeButton={false}
            className="rounded-full h-14 px-8 text-[16px] font-semibold bg-[var(--landing-cta-bg)] text-[var(--landing-cta-text)] hover:bg-[var(--landing-accent-violet)] hover:text-[var(--landing-text-light)] transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[var(--landing-accent-violet)] shrink-0"
            render={<Link href="/upload" id="try-now-button" />}
          >
            <span>Open uploader</span>
            <ArrowRight data-icon="inline-end" />
          </Button>
        </motion.footer>
      </main>
    </div>
  );
}
