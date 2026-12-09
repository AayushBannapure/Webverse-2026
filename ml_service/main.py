"""
MONSOONWATCH Modular Predictive AI & Geospatial Intelligence Service (FastAPI)
Provides transparent, modular hazard susceptibility, time-to-impact estimation,
and cascading disaster analysis endpoints.
"""

from datetime import datetime, timedelta, timezone
from typing import List, Optional
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(
    title="MonsoonWatch Intelligence Service",
    version="1.2.0",
    description="Modular multi-hazard susceptibility, forecasting, and cascade engine",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class ScenarioInput(BaseModel):
    zone_id: str
    zone_name: str
    rainfall_intensity_mm_hr: float = Field(ge=0, le=250)
    rainfall_accumulation_24h_mm: float = Field(ge=0, le=800)
    forecast_duration_hrs: int = Field(ge=1, le=72)
    drainage_capacity_index: float = Field(ge=0.1, le=1.0, default=0.5)
    elevation_m: float = Field(default=14.0)
    slope_deg: float = Field(ge=0, le=60, default=4.0)


class FactorContribution(BaseModel):
    factor: str
    weight: float
    detail: str


class RiskPredictionOutput(BaseModel):
    zone_id: str
    hazard_type: str
    risk_level: str
    probability: Optional[float]
    confidence: str
    impact_window_label: str
    estimated_impact_start: Optional[str]
    estimated_impact_end: Optional[str]
    model_version: str
    data_provenance: str
    contributing_factors: List[FactorContribution]
    limitations: str


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "monsoonwatch-ml-service",
        "model_version": "mw-hydro-rule-v1.2",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.post("/predict/flood-scenario", response_model=RiskPredictionOutput)
def predict_flood_scenario(payload: ScenarioInput):
    """
    Transparent physical-hydrological & susceptibility scoring model.
    Uses rainfall intensity, 24h accumulation, drainage index, and elevation
    without claiming calibrated ML accuracy where historical labels are absent.
    """
    intensity_score = min(payload.rainfall_intensity_mm_hr / 65.0, 1.0) * 0.40
    accum_score = min(payload.rainfall_accumulation_24h_mm / 220.0, 1.0) * 0.30
    drainage_penalty = (1.0 - payload.drainage_capacity_index) * 0.20
    low_lying_penalty = (1.0 if payload.elevation_m < 18 else 0.3) * 0.10

    composite = round(min(intensity_score + accum_score + drainage_penalty + low_lying_penalty, 0.96), 2)

    if composite >= 0.72:
        risk_level = "SEVERE"
    elif composite >= 0.52:
        risk_level = "HIGH"
    elif composite >= 0.30:
        risk_level = "MODERATE"
    else:
        risk_level = "LOW"

    now = datetime.now(timezone.utc)
    if payload.rainfall_intensity_mm_hr >= 15:
        lead_start_h = max(1, round(3 - (payload.rainfall_intensity_mm_hr / 50)))
        lead_end_h = lead_start_h + 2
        impact_start = (now + timedelta(hours=lead_start_h)).isoformat()
        impact_end = (now + timedelta(hours=lead_end_h)).isoformat()
        window_label = f"Potential impact window: {lead_start_h}–{lead_end_h} hours"
        confidence = "MODERATE"
    else:
        impact_start = None
        impact_end = None
        window_label = "Impact time unavailable (insufficient convective intensity)"
        confidence = "LOW"

    factors = [
        FactorContribution(
            factor="Rainfall Intensity",
            weight=round(intensity_score, 2),
            detail=f"{payload.rainfall_intensity_mm_hr:.1f} mm/hr",
        ),
        FactorContribution(
            factor="24h Accumulation",
            weight=round(accum_score, 2),
            detail=f"{payload.rainfall_accumulation_24h_mm:.1f} mm",
        ),
        FactorContribution(
            factor="Drainage Deficit",
            weight=round(drainage_penalty, 2),
            detail=f"Capacity index {payload.drainage_capacity_index:.2f}",
        ),
        FactorContribution(
            factor="Terrain Elevation",
            weight=round(low_lying_penalty, 2),
            detail=f"{payload.elevation_m:.1f} m ASL",
        ),
    ]

    return RiskPredictionOutput(
        zone_id=payload.zone_id,
        hazard_type="urban_flooding",
        risk_level=risk_level,
        probability=composite,
        confidence=confidence,
        impact_window_label=window_label,
        estimated_impact_start=impact_start,
        estimated_impact_end=impact_end,
        model_version="mw-hydro-rule-v1.2 (Physical Susceptibility + Threshold Heuristic)",
        data_provenance="MODEL_DERIVED_OUTPUT",
        contributing_factors=factors,
        limitations=(
            "Rule-based hydrological susceptibility model. Does not replace official "
            "CWC/IMD flood warnings or site-specific hydrodynamic simulations."
        ),
    )
