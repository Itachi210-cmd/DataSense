from typing import Optional, List
from pydantic import BaseModel, Field
from .chart import ChartConfig

class StatsExportRequest(BaseModel):
    column: Optional[str] = Field(None, description="Specific column to export stats for. If None, exports summary for all columns.")
    format: str = Field("csv", description="File format: 'csv' or 'excel'")

class GroupByExportRequest(BaseModel):
    group_by: List[str]
    value_column: str
    aggregation: str = "sum"
    format: str = Field("csv", description="File format: 'csv' or 'excel'")

class PivotExportRequest(BaseModel):
    index: List[str]
    columns: List[str]
    values: str
    aggregation: str = "sum"
    fill_value: Optional[float] = 0.0
    format: str = Field("csv", description="File format: 'csv' or 'excel'")

class ChartExportRequest(BaseModel):
    config: ChartConfig
