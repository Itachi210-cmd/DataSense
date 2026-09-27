import re
import urllib.parse
from typing import Optional
from fastapi import APIRouter, HTTPException, Query, Response, status
import pandas as pd

from ..models.analysis import GroupByRequest, PivotRequest
from ..models.chart import ChartConfig
from ..models.export import StatsExportRequest, GroupByExportRequest, PivotExportRequest, ChartExportRequest
from ..services.data_engine import data_engine
from ..services.session_store import session_store

router = APIRouter(prefix="/api/export", tags=["Export Operations"])


def _get_active_dataset_and_summary(dataset_id: str):
    df = session_store.get_dataset(dataset_id)
    summary = session_store.get_summary(dataset_id)
    if df is None or summary is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dataset not found or session has expired.",
        )
    return df, summary


def _sanitize_filename(name: str) -> str:
    """Sanitize dataset or chart name for safe HTTP header filename."""
    clean = re.sub(r'[^a-zA-Z0-9_\-\. ]', '_', name).strip()
    return clean or "export"


@router.get("/{dataset_id}/csv")
async def export_dataset_csv(dataset_id: str):
    """Export the current ACTIVE cleaned dataset state as CSV (preserves active rows, edits, nulls)."""
    df, summary = _get_active_dataset_and_summary(dataset_id)
    content_bytes, media_type, ext = data_engine.export_dataframe(df, "csv")
    base_name = _sanitize_filename(summary.name.rsplit(".", 1)[0])
    filename = f"{base_name}_cleaned.csv"

    return Response(
        content=content_bytes,
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/{dataset_id}/excel")
async def export_dataset_excel(dataset_id: str):
    """Export the current ACTIVE cleaned dataset state as Excel (.xlsx)."""
    df, summary = _get_active_dataset_and_summary(dataset_id)
    content_bytes, media_type, ext = data_engine.export_dataframe(df, "excel")
    base_name = _sanitize_filename(summary.name.rsplit(".", 1)[0])
    filename = f"{base_name}_cleaned.xlsx"

    return Response(
        content=content_bytes,
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.post("/{dataset_id}/analysis/stats")
async def export_analysis_stats(
    dataset_id: str,
    req: Optional[StatsExportRequest] = None,
    format: str = Query("csv", pattern="^(csv|excel|xlsx)$"),
):
    """Export summary statistics for a specific column or all numeric columns as CSV or Excel."""
    df, summary = _get_active_dataset_and_summary(dataset_id)
    col = req.column if req else None
    fmt = req.format if (req and req.format) else format

    try:
        content_bytes, media_type, ext = data_engine.export_stats_summary(df, col, fmt)
        base_name = _sanitize_filename(summary.name.rsplit(".", 1)[0])
        col_suffix = f"_{col}" if col else "_all_columns"
        filename = f"{base_name}_stats{col_suffix}.{ext}"

        return Response(
            content=content_bytes,
            media_type=media_type,
            headers={"Content-Disposition": f'attachment; filename="{filename}"'},
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/{dataset_id}/analysis/groupby")
async def export_analysis_groupby(
    dataset_id: str,
    req: GroupByExportRequest,
):
    """Export group by aggregation results as CSV or Excel."""
    df, summary = _get_active_dataset_and_summary(dataset_id)
    try:
        result = data_engine.calculate_groupby(
            df,
            group_by_cols=req.group_by,
            value_col=req.value_column,
            aggregation=req.aggregation,
        )
        res_df = pd.DataFrame(result["rows"])
        for col in req.group_by:
            if col in res_df.columns:
                res_df[col] = res_df[col].fillna("Unknown").replace({"": "Unknown"})
        content_bytes, media_type, ext = data_engine.export_dataframe(res_df, req.format)

        base_name = _sanitize_filename(summary.name.rsplit(".", 1)[0])
        cols_str = "_".join(req.group_by)[:30]
        filename = f"{base_name}_groupby_{cols_str}.{ext}"

        return Response(
            content=content_bytes,
            media_type=media_type,
            headers={"Content-Disposition": f'attachment; filename="{filename}"'},
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/{dataset_id}/analysis/pivot")
async def export_analysis_pivot(
    dataset_id: str,
    req: PivotExportRequest,
):
    """Export pivot table results as CSV or Excel."""
    df, summary = _get_active_dataset_and_summary(dataset_id)
    try:
        result = data_engine.calculate_pivot(
            df,
            index_cols=req.index,
            col_cols=req.columns,
            value_col=req.values,
            aggregation=req.aggregation,
            fill_value=req.fill_value if req.fill_value is not None else 0.0,
        )
        res_df = pd.DataFrame(result["rows"])
        content_bytes, media_type, ext = data_engine.export_dataframe(res_df, req.format)
        base_name = _sanitize_filename(summary.name.rsplit(".", 1)[0])
        filename = f"{base_name}_pivot.{ext}"

        return Response(
            content=content_bytes,
            media_type=media_type,
            headers={"Content-Disposition": f'attachment; filename="{filename}"'},
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.get("/{dataset_id}/chart/{chart_id}/png")
async def export_chart_png(dataset_id: str, chart_id: str):
    """Export saved chart reflecting current config to high-resolution PNG. Blocks on invalid charts."""
    df, summary = _get_active_dataset_and_summary(dataset_id)
    chart = session_store.get_chart(dataset_id, chart_id)
    if not chart:
        raise HTTPException(status_code=404, detail=f"Chart '{chart_id}' not found.")

    try:
        png_bytes = data_engine.export_chart_png(df, chart.config)
        chart_title = _sanitize_filename(chart.title or f"chart_{chart_id}")
        filename = f"{chart_title}.png"

        return Response(
            content=png_bytes,
            media_type="image/png",
            headers={"Content-Disposition": f'attachment; filename="{filename}"'},
        )
    except ValueError as e:
        # Block/warn on export of invalid charts
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Chart PNG export failed: {str(e)}")


@router.post("/{dataset_id}/chart/preview-png")
async def export_chart_preview_png(dataset_id: str, req: ChartExportRequest):
    """Export chart preview from config to high-resolution PNG. Blocks on invalid charts."""
    df, summary = _get_active_dataset_and_summary(dataset_id)
    try:
        png_bytes = data_engine.export_chart_png(df, req.config)
        chart_title = _sanitize_filename(req.config.title or f"{req.config.x_column}_chart")
        filename = f"{chart_title}.png"

        return Response(
            content=png_bytes,
            media_type="image/png",
            headers={"Content-Disposition": f'attachment; filename="{filename}"'},
        )
    except ValueError as e:
        # Block/warn on export of invalid charts
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Chart PNG export failed: {str(e)}")
