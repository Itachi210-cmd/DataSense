# DataSense

A browser-based, no-code data analysis and cleaning platform built with Next.js and FastAPI.

Upload CSV or Excel spreadsheets to inspect schemas, clean messy rows, run statistical summaries and pivot tables, build interactive charts, and export results without writing code.

---

## What is DataSense?

DataSense is a web-based, no-code tool where you upload a CSV or Excel file and explore, clean, analyze, and visualize it in one workspace without writing code or spreadsheet formulas. It is built for students, analysts, small teams, and anyone working with messy spreadsheets who wants quick answers without opening Python or debugging complex Excel formulas.

Common use cases:
- Cleaning a messy CSV export (removing duplicates, filling or dropping nulls, fixing column types) before sharing it.
- Profiling an unfamiliar dataset to spot missing values, distinct counts, and numeric ranges.
- Running quick group-by aggregations or pivot tables across columns.
- Generating bar, line, pie, or scatter charts and exporting them as PNGs for a report.

---

## Features

### Upload & Profiling
- ✅ Drag-and-drop and file-picker upload for `.csv`, `.xlsx`, and `.xls` files (up to 50 MB) with automatic delimiter and encoding detection.
- ✅ Automatic column type inference (`Text`, `Number`, `Date`, `Boolean`) and Excel-style column lettering (`A`, `B`, `C`...).
- ✅ 1-click bundled demo dataset: **Anime Dataset 2023** (`anime-dataset-2023.csv`, 24,905 rows, 24 columns).
- ✅ Summary metric cards for total rows, total columns, missing cells (count and %), duplicate rows, memory usage, and file format.

### Preview & Inspector
- ✅ Server-paginated spreadsheet grid (`10`, `25`, `50`, or `100` rows per page) with sticky row numbers, sticky column headers, and visible `<null>` indicators.
- ✅ Cross-column search, single-column ascending/descending sort, and double-click inline cell editing.
- ✅ Slide-over column distribution inspector showing non-null count, missing count/%, unique count, sample values, and numeric min/max/mean/median.

### Data Cleaning
- ✅ Multi-condition row filtering (`all` / `any` match) and multi-column sorting.
- ✅ Missing-value handling per column (drop rows, fill with mean, median, mode, or a custom value).
- ✅ Duplicate row detection and removal (all columns or a selected subset, keeping first or last).
- ✅ Structural editing: rename columns, add columns, delete columns, delete rows, and convert column data types (`Text`, `Number`, `Date`, `Boolean`).
- ✅ One-click **Revert to Raw** to restore the original uploaded state.

### Analysis
- ✅ Per-column descriptive statistics (`sum`, `avg`, `count`, `min`, `max`, `median`, `std`).
- ✅ Multi-column Group By aggregations (`sum`, `avg`, `count`, `min`, `max`, `median`).
- ✅ Multi-dimensional Pivot Tables (`index` × `columns` × `values` with configurable aggregation and fill value).

### Charts
- ✅ Interactive Chart.js builder supporting Bar, Line, Pie, and Scatter charts with live preview, aggregation options, and color palettes.
- ✅ Saved charts library with create, edit, duplicate, delete, and automatic column-validity checks after cleaning edits.

### Export
- ✅ Download the active cleaned dataset as `.csv` or `.xlsx`.
- ✅ Export column statistics, Group By results, and Pivot Tables as `.csv` or `.xlsx`.
- ✅ Export saved charts as `.png` images (blocked automatically if referenced columns were deleted).

### Theme
- ✅ Light and dark mode toggle in both the landing page and dashboard header, persisted in `localStorage`.

---

## Coming soon

- 🔜 Recent Datasets section on the home screen (metadata is persisted to local SQLite via `/api/datasets`, but `RecentDatasets` is not yet rendered in the UI).
- 🔜 Cloud database (Supabase / PostgreSQL) and live production deployment.
- 🔜 AI dataset summary and auto-suggested cleaning actions.
- 🔜 Multi-chart Dashboard Builder.
- 🔜 PDF report export.
- 🔜 Undo / Redo history across cleaning operations.

---

## Tech stack

- **Frontend:** Next.js `16.3.4` (App Router, TypeScript), React `19.2.8`, Tailwind CSS `v4`, shadcn/ui (`^4.24.1`, `@base-ui/react` `^1.9.0`), `@tanstack/react-table` `^8.21.3`, `chart.js` `^4.5.1`, `framer-motion` `^13.4.6`, `lucide-react` `^1.40.0`.
- **Backend:** FastAPI (`>=0.109.0`), Uvicorn (`>=0.27.0`), Pandas (`>=2.1.0`), NumPy (`>=1.26.0`), OpenPyXL (`>=3.1.2`), PyArrow, Pydantic (`>=2.5.0`), Python-Multipart (`>=0.0.9`).
- **Database:** SQLite via Prisma ORM (`@prisma/client` / `prisma` `^6.19.3`) for dataset metadata and chart records.

---

## Capacity & Limits

Upload, parsing, and paginated preview were benchmarked against the local backend (`Windows 10`, `4 CPUs`, `7.65 GB` RAM, `Python 3.9.0`, `FastAPI 0.128.8`, `Pandas 2.3.1`, single-worker `Uvicorn 0.39.0`) using synthetic 6-column CSVs (`id`, `category`, `amount`, `score`, `created_date`, `notes` with numeric, text, date, and null values):

| Rows | CSV size | Upload + parse | Backend RSS after load | Preview page (25 rows) |
|---:|---:|---:|---:|---:|
| 10,000 | 0.39 MB | 0.165 s | 111 MB | 8 ms |
| 100,000 | 3.98 MB | 0.72 s | 144 MB | 6 ms |
| 500,000 | 20.31 MB | 3.54 s | 228 MB | 18 ms |
| 1,000,000 | 40.73 MB | 7.32 s | 335 MB | 33 ms |

- Upload, parse, and paginated preview were tested up to **1,000,000 rows** (`40.73 MB`) on narrow 6-column files. Filtering, search, sort, group by, and pivot operations were **not** benchmarked yet.
- **Hard limits in code:**
  - **50 MB** max upload file size (`HTTP 413` in `POST /api/upload`).
  - Preview grid page size: **10–100 rows** per page (default `25`).
  - Group By: max **500 groups** returned.
  - Pivot Table: max **250 rows × 50 columns** returned.
  - Charts: Scatter plots sample up to **1,000 points**; categorical charts show the top **15 categories** (default) plus `"Other"`.

---

## Known limitations

- Datasets are snapshotted to local Parquet files (`backend/app/storage/datasets/`) and restored after a restart, but the design is single-worker: each worker keeps its own in-memory cache, so multi-worker deployment can serve stale data.
- Raw and active DataFrames are both held in RAM and copied on read, so small-memory hosts (under 1 GB RAM) may struggle with large or multiple concurrent datasets.
- Search and sort run over the full DataFrame per request.

---

## Getting started

### Prerequisites
- Node.js 18+ and npm
- Python 3.9+ with `pip`

### Installation & local development

```bash
# 1. Install root dependencies (concurrently) & frontend packages
npm install
cd frontend && npm install && cd ..

# 2. Install backend Python dependencies
cd backend && pip install -r requirements.txt && cd ..

# 3. Initialize the local SQLite database schema
cd frontend && npx prisma db push && cd ..

# 4. Start both FastAPI backend (:8000) and Next.js frontend (:3000)
npm run dev
```

API docs are available at `http://localhost:8000/docs` and the frontend at `http://localhost:3000`.

### Running services individually

```bash
# FastAPI backend only
npm run dev:backend

# Next.js frontend only
npm run dev:frontend
```

### Running backend tests

```bash
python backend/test_backend.py
python backend/test_cleaning.py
python backend/test_analysis.py
python backend/test_visualization.py
python backend/test_export.py
```

---

## Screenshots

- TODO: Add landing page screenshot (`docs/screenshots/landing.png`)
- TODO: Add dataset preview & column inspector screenshot (`docs/screenshots/preview.png`)
- TODO: Add data cleaning & analysis screenshot (`docs/screenshots/cleaning-analysis.png`)
- TODO: Add chart builder screenshot (`docs/screenshots/charts.png`)
