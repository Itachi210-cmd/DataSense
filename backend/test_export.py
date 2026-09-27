import io
import time
import os
import pandas as pd
from fastapi.testclient import TestClient
from app.main import app
from app.services.session_store import session_store

client = TestClient(app)

def run_tests():
    print("=" * 80)
    print("        DATASENSE PHASE 5: EXPORT VERIFICATION SUITE")
    print("=" * 80)

    # Load fresh anime dataset 2023
    load_res = client.post("/api/samples/anime_dataset/load")
    assert load_res.status_code == 200, load_res.text
    dataset_id = load_res.json()["id"]
    raw_summary = load_res.json()
    print(f"\n[INIT] Loaded real test dataset '{raw_summary['name']}' -> ID: {dataset_id}")
    print(f"       Raw Upload State: {raw_summary['row_count']} rows, {raw_summary['column_count']} columns")
    assert raw_summary["row_count"] == 24905
    assert raw_summary["column_count"] == 24

    # -------------------------------------------------------------------------
    # TEST 1: EXPORT CLEANED DATASET (ACTIVE STATE VS RAW UPLOAD)
    # -------------------------------------------------------------------------
    print("\n" + "-" * 80)
    print("TEST 1: EXPORT CLEANED DATASET (ACTIVE CLEANED STATE VS RAW UPLOAD)")
    print("-" * 80)

    # 1A. Apply cleaning operations to make active state distinct from raw
    # Filter to TV anime with Score >= 8.5 (exactly 90 rows)
    filter_res = client.post(f"/api/clean/{dataset_id}/filter", json={
        "conditions": [
            {"column": "Type", "operator": "equals", "value": "TV"},
            {"column": "Score", "operator": "gte", "value": 8.5}
        ],
        "match_type": "all"
    })
    assert filter_res.status_code == 200
    cleaned_rows = filter_res.json()["summary"]["row_count"]
    assert cleaned_rows == 90
    print(f"-> 1A. Applied Cleaning Filter: Active state reduced to {cleaned_rows} rows (from 24905).")

    # Also edit a cell in row #1 to prove active edits are exported
    edit_res = client.post(f"/api/clean/{dataset_id}/edit-cell", json={
        "row_index": 1,
        "column_name": "Name",
        "new_value": "Cowboy Bebop (Export Edition)"
    })
    assert edit_res.status_code == 200
    print(f"   In-cell edit applied to Row #1 Name: 'Cowboy Bebop (Export Edition)'")

    # 1B. Export Active Cleaned Dataset to CSV
    csv_res = client.get(f"/api/export/{dataset_id}/csv")
    assert csv_res.status_code == 200
    assert "text/csv" in csv_res.headers.get("content-type", "")
    assert "attachment" in csv_res.headers.get("content-disposition", "")
    csv_bytes = csv_res.content
    exported_csv_df = pd.read_csv(io.BytesIO(csv_bytes))

    print(f"\n-> 1B. Export Cleaned Dataset to CSV:")
    print(f"   Status Code:              {csv_res.status_code}")
    print(f"   Content-Disposition:      {csv_res.headers.get('content-disposition')}")
    print(f"   Exported File Size:       {len(csv_bytes)} bytes")
    print(f"   Exported CSV Row Count:   {len(exported_csv_df)} rows (Active state was {cleaned_rows}, NOT raw 24905)")
    print(f"   Exported CSV Col Count:   {len(exported_csv_df.columns)} columns")
    print(f"   Row #1 Name in CSV:       '{exported_csv_df.iloc[0]['Name']}'")
    assert len(exported_csv_df) == 90
    assert len(exported_csv_df.columns) == 24
    assert exported_csv_df.iloc[0]['Name'] == "Cowboy Bebop (Export Edition)"
    print("   [PASS] CSV export accurately reflects active cleaned state and cell edits.")

    # 1C. Export Active Cleaned Dataset to Excel (.xlsx)
    xlsx_res = client.get(f"/api/export/{dataset_id}/excel")
    assert xlsx_res.status_code == 200
    assert "openxmlformats" in xlsx_res.headers.get("content-type", "")
    xlsx_bytes = xlsx_res.content
    exported_xlsx_df = pd.read_excel(io.BytesIO(xlsx_bytes), engine="openpyxl")

    print(f"\n-> 1C. Export Cleaned Dataset to Excel (.xlsx):")
    print(f"   Status Code:              {xlsx_res.status_code}")
    print(f"   Content-Disposition:      {xlsx_res.headers.get('content-disposition')}")
    print(f"   Exported File Size:       {len(xlsx_bytes)} bytes")
    print(f"   Exported XLSX Row Count:  {len(exported_xlsx_df)} rows")
    print(f"   Exported XLSX Col Count:  {len(exported_xlsx_df.columns)} columns")
    print(f"   Row #1 Name in Excel:     '{exported_xlsx_df.iloc[0]['Name']}'")
    assert len(exported_xlsx_df) == 90
    assert len(exported_xlsx_df.columns) == 24
    assert exported_xlsx_df.iloc[0]['Name'] == "Cowboy Bebop (Export Edition)"
    print("   [PASS] Excel export accurately reflects active cleaned state and cell edits.")

    # -------------------------------------------------------------------------
    # TEST 2: EXPORT ANALYSIS (STATS SUMMARY, GROUPBY, PIVOT TABLE)
    # -------------------------------------------------------------------------
    print("\n" + "-" * 80)
    print("TEST 2: EXPORT ANALYSIS (STATS SUMMARY, GROUPBY, PIVOT TABLE)")
    print("-" * 80)

    # Reset dataset back to full data for comprehensive analysis export
    client.post(f"/api/clean/{dataset_id}/reset")
    full_df = session_store.get_dataset(dataset_id)
    assert len(full_df) == 24905

    # 2A. Export Column Stats Summary for 'Score' (CSV + Excel)
    stats_csv_res = client.post(f"/api/export/{dataset_id}/analysis/stats", json={
        "column": "Score",
        "format": "csv"
    })
    assert stats_csv_res.status_code == 200
    stats_csv_df = pd.read_csv(io.BytesIO(stats_csv_res.content))
    print(f"-> 2A. Export Column Stats Summary ('Score') to CSV:")
    print(f"   Exported Bytes:           {len(stats_csv_res.content)} bytes")
    print(f"   Summary Metrics Exported: {stats_csv_df['Metric'].tolist()}")
    print(f"   Calculated AVG:           {stats_csv_df.loc[stats_csv_df['Metric'] == 'AVG', 'Value'].values[0]}")
    print(f"   Calculated MEDIAN:        {stats_csv_df.loc[stats_csv_df['Metric'] == 'MEDIAN', 'Value'].values[0]}")
    print(f"   Null Rows Excluded:       {stats_csv_df.loc[stats_csv_df['Metric'] == 'AVG', 'Null_Rows_Excluded'].values[0]}")
    assert "AVG" in stats_csv_df['Metric'].values
    assert "MEDIAN" in stats_csv_df['Metric'].values
    assert stats_csv_df.loc[stats_csv_df['Metric'] == 'AVG', 'Null_Rows_Excluded'].values[0] == 9213

    stats_xlsx_res = client.post(f"/api/export/{dataset_id}/analysis/stats", json={
        "column": "Score",
        "format": "excel"
    })
    assert stats_xlsx_res.status_code == 200
    assert len(stats_xlsx_res.content) > 1000
    print(f"   Excel Stats Export Bytes: {len(stats_xlsx_res.content)} bytes")

    # 2B. Export GroupBy Aggregation (Type vs Score AVG)
    groupby_csv_res = client.post(f"/api/export/{dataset_id}/analysis/groupby", json={
        "group_by": ["Type"],
        "value_column": "Score",
        "aggregation": "avg",
        "format": "csv"
    })
    assert groupby_csv_res.status_code == 200
    raw_csv_lines = groupby_csv_res.text.strip().splitlines()
    print(f"\n-> 2B. Export GroupBy ('Type' vs AVG('Score')) to CSV:")
    print(f"   Exported Bytes:           {len(groupby_csv_res.content)} bytes")
    print(f"   Raw CSV File Lines (showing readable 'Unknown' for natural nulls):")
    for line in raw_csv_lines:
        print(f"     | {line}")
    gb_df = pd.read_csv(io.BytesIO(groupby_csv_res.content))
    print(f"   Categories Exported:      {gb_df['Type'].tolist()}")
    val_col = "Score_AVG" if "Score_AVG" in gb_df.columns else "Score"
    print(f"   Values:                   {gb_df[val_col].tolist()}")
    assert len(gb_df) >= 6
    assert "TV" in gb_df['Type'].values
    assert "Unknown" in gb_df['Type'].values
    print("   [PASS] Null/missing category correctly exported as readable 'Unknown' label (not empty or nan).")

    groupby_xlsx_res = client.post(f"/api/export/{dataset_id}/analysis/groupby", json={
        "group_by": ["Type"],
        "value_column": "Score",
        "aggregation": "avg",
        "format": "excel"
    })
    assert groupby_xlsx_res.status_code == 200
    gb_xlsx_df = pd.read_excel(io.BytesIO(groupby_xlsx_res.content), engine="openpyxl")
    assert len(gb_xlsx_df) >= 6
    print(f"   Excel GroupBy Rows:       {len(gb_xlsx_df)} rows ({len(groupby_xlsx_res.content)} bytes)")

    # 2C. Export Pivot Table (Index=Type, Columns=Rating, Values=Score AVG)
    pivot_csv_res = client.post(f"/api/export/{dataset_id}/analysis/pivot", json={
        "index": ["Type"],
        "columns": ["Rating"],
        "values": "Score",
        "aggregation": "avg",
        "format": "csv"
    })
    assert pivot_csv_res.status_code == 200
    pivot_df = pd.read_csv(io.BytesIO(pivot_csv_res.content))
    print(f"\n-> 2C. Export Pivot Table ('Type' x 'Rating' -> AVG('Score')) to CSV:")
    print(f"   Exported Bytes:           {len(pivot_csv_res.content)} bytes")
    print(f"   Pivot Table Shape:        {pivot_df.shape[0]} rows x {pivot_df.shape[1]} columns")
    print(f"   Pivot Columns:            {pivot_df.columns.tolist()[:4]}...")

    pivot_xlsx_res = client.post(f"/api/export/{dataset_id}/analysis/pivot", json={
        "index": ["Type"],
        "columns": ["Rating"],
        "values": "Score",
        "aggregation": "avg",
        "format": "excel"
    })
    assert pivot_xlsx_res.status_code == 200
    assert len(pivot_xlsx_res.content) > 1000

    # 2D. Regression Check on original Phase 3 analysis export routes
    regress_gb = client.post(f"/api/analysis/{dataset_id}/export-groupby", json={
        "group_by": ["Type"],
        "value_column": "Score",
        "aggregation": "avg"
    })
    assert regress_gb.status_code == 200
    assert len(regress_gb.content) > 50

    regress_pv = client.post(f"/api/analysis/{dataset_id}/export-pivot", json={
        "index": ["Type"],
        "columns": ["Rating"],
        "values": "Score",
        "aggregation": "avg"
    })
    assert regress_pv.status_code == 200
    assert len(regress_pv.content) > 50
    print("   [PASS] Analysis exports verified across stats, groupby, pivot with 0 regression.")

    # -------------------------------------------------------------------------
    # TEST 3: EXPORT CHARTS (PNG GENERATION ACROSS ALL 4 CHART TYPES)
    # -------------------------------------------------------------------------
    print("\n" + "-" * 80)
    print("TEST 3: EXPORT CHARTS (BAR, LINE, PIE, SCATTER PNG + PROACTIVE INVALID BLOCK)")
    print("-" * 80)

    # 3A. Bar Chart PNG Export
    bar_res = client.post(f"/api/export/{dataset_id}/chart/preview-png", json={
        "config": {
            "title": "Anime Type Score Distribution",
            "type": "bar",
            "x_column": "Type",
            "y_column": "Score",
            "aggregation": "avg",
            "show_grid": True
        }
    })
    assert bar_res.status_code == 200
    assert bar_res.headers.get("content-type") == "image/png"
    bar_magic = bar_res.content.startswith(b"\x89PNG\r\n\x1a\n")
    print(f"-> 3A. Bar Chart PNG Export:")
    print(f"   Chart Type:               BAR ('Type' vs AVG('Score'))")
    print(f"   HTTP Status:              {bar_res.status_code}")
    print(f"   Content-Type:             {bar_res.headers.get('content-type')}")
    print(f"   PNG Magic Bytes Valid:    {bar_magic} (\\x89PNG\\r\\n\\x1a\\n)")
    print(f"   Rendered File Size:       {len(bar_res.content):,} bytes")
    assert bar_magic is True

    # 3B. Line Chart PNG Export
    line_res = client.post(f"/api/export/{dataset_id}/chart/preview-png", json={
        "config": {
            "title": "Anime Release Timeline Trend",
            "type": "line",
            "x_column": "Premiered",
            "y_column": "Members",
            "aggregation": "sum",
            "max_categories": 15,
            "show_grid": True
        }
    })
    assert line_res.status_code == 200
    assert line_res.headers.get("content-type") == "image/png"
    line_magic = line_res.content.startswith(b"\x89PNG\r\n\x1a\n")
    print(f"\n-> 3B. Line Chart PNG Export:")
    print(f"   Chart Type:               LINE ('Premiered' vs SUM('Members'))")
    print(f"   HTTP Status:              {line_res.status_code}")
    print(f"   Content-Type:             {line_res.headers.get('content-type')}")
    print(f"   PNG Magic Bytes Valid:    {line_magic} (\\x89PNG\\r\\n\\x1a\\n)")
    print(f"   Rendered File Size:       {len(line_res.content):,} bytes")
    assert line_magic is True

    # 3C. Pie Chart PNG Export
    pie_res = client.post(f"/api/export/{dataset_id}/chart/preview-png", json={
        "config": {
            "title": "Anime Type Share Breakdown",
            "type": "pie",
            "x_column": "Type",
            "aggregation": "count",
            "include_other": True
        }
    })
    assert pie_res.status_code == 200
    assert pie_res.headers.get("content-type") == "image/png"
    pie_magic = pie_res.content.startswith(b"\x89PNG\r\n\x1a\n")
    print(f"\n-> 3C. Pie Chart PNG Export:")
    print(f"   Chart Type:               PIE ('Type' COUNT)")
    print(f"   HTTP Status:              {pie_res.status_code}")
    print(f"   Content-Type:             {pie_res.headers.get('content-type')}")
    print(f"   PNG Magic Bytes Valid:    {pie_magic} (\\x89PNG\\r\\n\\x1a\\n)")
    print(f"   Rendered File Size:       {len(pie_res.content):,} bytes")
    assert pie_magic is True

    # 3D. Scatter Plot PNG Export
    scatter_res = client.post(f"/api/export/{dataset_id}/chart/preview-png", json={
        "config": {
            "title": "Members vs Favorites Scatter Correlation",
            "type": "scatter",
            "x_column": "Members",
            "y_column": "Favorites",
            "show_grid": True
        }
    })
    assert scatter_res.status_code == 200
    assert scatter_res.headers.get("content-type") == "image/png"
    scatter_magic = scatter_res.content.startswith(b"\x89PNG\r\n\x1a\n")
    print(f"\n-> 3D. Scatter Plot PNG Export:")
    print(f"   Chart Type:               SCATTER ('Members' vs 'Favorites')")
    print(f"   HTTP Status:              {scatter_res.status_code}")
    print(f"   Content-Type:             {scatter_res.headers.get('content-type')}")
    print(f"   PNG Magic Bytes Valid:    {scatter_magic} (\\x89PNG\\r\\n\\x1a\\n)")
    print(f"   Rendered File Size:       {len(scatter_res.content):,} bytes")
    assert scatter_magic is True

    # 3E. Proactive Block/Warn on Export of Invalid Chart (is_valid: False)
    invalid_export_res = client.post(f"/api/export/{dataset_id}/chart/preview-png", json={
        "config": {
            "title": "Invalid Broken Chart",
            "type": "bar",
            "x_column": "Non_Existent_Column_X",
            "y_column": "Score",
            "aggregation": "avg"
        }
    })
    print(f"\n-> 3E. Proactive Invalid Chart Export Attempt:")
    print(f"   HTTP Status Code:         {invalid_export_res.status_code} (Expected 400 Bad Request)")
    print(f"   Error Detail Returned:    '{invalid_export_res.json().get('detail')}'")
    assert invalid_export_res.status_code == 400
    assert "Cannot export invalid chart" in invalid_export_res.json()["detail"]
    print("   [PASS] All 4 chart types (Bar, Line, Pie, Scatter) individually verified with real PNG magic bytes; invalid chart blocked.")


    # -------------------------------------------------------------------------
    # TEST 4: EDGE CASES
    # -------------------------------------------------------------------------
    print("\n" + "-" * 80)
    print("TEST 4: EDGE CASES (EMPTY DATASET, FORCE DTYPE CONVERSION, LARGE DATASET)")
    print("-" * 80)

    # 4A. Empty Dataset Export (0 rows remaining)
    # Filter dataset with impossible condition (Score > 1000)
    empty_filter_res = client.post(f"/api/clean/{dataset_id}/filter", json={
        "conditions": [{"column": "Score", "operator": "gt", "value": 1000}],
        "match_type": "all"
    })
    assert empty_filter_res.status_code == 200
    assert empty_filter_res.json()["summary"]["row_count"] == 0

    empty_csv_res = client.get(f"/api/export/{dataset_id}/csv")
    assert empty_csv_res.status_code == 200
    empty_csv_df = pd.read_csv(io.BytesIO(empty_csv_res.content))
    print(f"-> 4A. Empty Dataset (0 rows) Export:")
    print(f"   CSV Status Code:          {empty_csv_res.status_code}")
    print(f"   CSV File Size:            {len(empty_csv_res.content)} bytes (Contains headers only)")
    print(f"   CSV Parsed Rows:          {len(empty_csv_df)} rows")
    print(f"   CSV Parsed Columns:       {len(empty_csv_df.columns)} columns")
    assert len(empty_csv_df) == 0
    assert len(empty_csv_df.columns) == 24

    empty_xlsx_res = client.get(f"/api/export/{dataset_id}/excel")
    assert empty_xlsx_res.status_code == 200
    empty_xlsx_df = pd.read_excel(io.BytesIO(empty_xlsx_res.content), engine="openpyxl")
    print(f"   Excel Status Code:        {empty_xlsx_res.status_code}")
    print(f"   Excel Parsed Rows:        {len(empty_xlsx_df)} rows")
    assert len(empty_xlsx_df) == 0
    assert len(empty_xlsx_df.columns) == 24
    print("   [PASS] Empty dataset export handled gracefully (valid headers, 0 data rows, no crash).")

    # 4B. Export Right After a force=True Dtype Conversion (Nulls accurately preserved)
    # Reset back to full data
    client.post(f"/api/clean/{dataset_id}/reset")
    
    # In anime dataset, 'Aired' is text like 'Apr 3, 1998 to Apr 24, 1999'.
    # Converting 'Aired' to Number with force=True coerces 100% of values to NaN.
    conv_res = client.post(f"/api/clean/{dataset_id}/convert-dtype", json={
        "column_name": "Aired",
        "target_type": "Number",
        "force": True
    })
    assert conv_res.status_code == 200
    conv_data = conv_res.json()
    print(f"\n-> 4B. Export After force=True Dtype Conversion:")
    print(f"   Conversion Message:       '{conv_data['message']}'")
    print(f"   Success with Data Loss:   {conv_data['success_with_data_loss']}")
    print(f"   Values Nulled by Coercion: {conv_data.get('nulled_count')}")

    # Export to CSV and inspect nulls
    forced_csv_res = client.get(f"/api/export/{dataset_id}/csv")
    assert forced_csv_res.status_code == 200
    forced_csv_df = pd.read_csv(io.BytesIO(forced_csv_res.content))
    nulled_in_csv = int(forced_csv_df["Aired"].isna().sum())
    active_nulls = int(session_store.get_dataset(dataset_id)["Aired"].isna().sum())
    print(f"   Active In-Memory Nulls:   {active_nulls}")
    print(f"   Exported CSV Null Count:  {nulled_in_csv}")
    assert nulled_in_csv == active_nulls
    print("   [PASS] Nulls produced via forced dtype conversion accurately exported without data corruption.")

    # 4C. Large Dataset Export Speed & Performance (Full 24,905 anime dataset)
    client.post(f"/api/clean/{dataset_id}/reset")
    print(f"\n-> 4C. Large Dataset Performance Test (Full 24,905 rows, 24 columns):")

    t0 = time.time()
    large_csv_res = client.get(f"/api/export/{dataset_id}/csv")
    t_csv = time.time() - t0
    assert large_csv_res.status_code == 200
    print(f"   Full CSV Export:          {len(large_csv_res.content):,} bytes in {t_csv:.2f}s")
    assert t_csv < 5.0, f"CSV export took too long: {t_csv}s"

    t1 = time.time()
    large_xlsx_res = client.get(f"/api/export/{dataset_id}/excel")
    t_xlsx = time.time() - t1
    assert large_xlsx_res.status_code == 200
    print(f"   Full Excel Export:        {len(large_xlsx_res.content):,} bytes in {t_xlsx:.2f}s")
    assert t_xlsx < 25.0, f"Excel export took too long: {t_xlsx}s"
    print("   [PASS] Full 24,905-row dataset export completed well within timeout limits.")

    print("\n" + "=" * 80)
    print(">>> ALL PHASE 5 EXPORT VERIFICATION SUITE ITEMS PASSED! <<<")
    print("=" * 80)

if __name__ == "__main__":
    run_tests()
