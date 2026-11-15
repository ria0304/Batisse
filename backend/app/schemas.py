"""API request/response schemas (geometry itself lives in ``app.geometry.schema``)."""
from __future__ import annotations

from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

from .geometry import FloorPlanGeometry
from .processing.pipeline import ProcessingReport


class ProjectCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    description: str = Field(default="", max_length=2000)

    @field_validator("name")
    @classmethod
    def _strip(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("name must not be blank")
        return v


class ProjectUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=120)
    description: Optional[str] = Field(default=None, max_length=2000)


class ProjectOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    description: str
    created_at: datetime
    updated_at: datetime
    upload_count: int = 0
    room_count: int = 0
    has_geometry: bool = False
    units: Optional[str] = None
    ready_for_3d: bool = False


class UploadOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    project_id: int
    original_name: str
    kind: str
    size_bytes: int
    page_count: int
    width: int
    height: int
    created_at: datetime


class ProcessRequest(BaseModel):
    upload_id: int
    page_index: int = Field(default=0, ge=0)
    replace_existing: bool = False


class ProcessResponse(BaseModel):
    run_id: int
    geometry: FloorPlanGeometry
    report: ProcessingReport


class GeometryResponse(BaseModel):
    geometry: FloorPlanGeometry
    revision: int
    ready_for_3d: bool
    has_plan_image: bool = False


LengthUnit = Literal["m", "cm", "mm", "ft", "in"]
UNIT_TO_M = {"m": 1.0, "cm": 0.01, "mm": 0.001, "ft": 0.3048, "in": 0.0254}


class ScaleReference(BaseModel):
    """Two points in the CURRENT plan coordinates and the real length between them."""
    p1: tuple[float, float]
    p2: tuple[float, float]
    length: float = Field(gt=0)
    unit: LengthUnit = "m"


class ScaleAccept(BaseModel):
    """Accept a scale directly (e.g. a detected proposal)."""
    meters_per_pixel: float = Field(gt=0)
    source: Literal["ocr_dimension", "vector", "user_reference", "manual"]
    confidence: float = Field(ge=0, le=1)
    note: Optional[str] = None


class GeometryRebuildRequest(BaseModel):
    geometry: FloorPlanGeometry
