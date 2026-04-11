"""
Drift Detection Module — Feature & Explanation drift monitoring.
Implements PSI (Population Stability Index) and SHAP rank shift detection.
"""
import numpy as np
from dataclasses import dataclass, field
from typing import Optional
import logging

logger = logging.getLogger("drift")


@dataclass
class DriftReport:
    feature_psi: dict = field(default_factory=dict)
    critical_features: list = field(default_factory=list)
    severity: str = "info"
    message: str = ""


@dataclass
class ExplanationDriftReport:
    shap_drift: dict = field(default_factory=dict)
    global_consistency_score: float = 1.0
    top3_changed: bool = False


PSI_THRESHOLDS = {
    "info": 0.10,
    "warning": 0.20,
    "critical": 0.25,
}


def compute_psi(expected: np.ndarray, actual: np.ndarray, n_bins: int = 10) -> float:
    """Population Stability Index: 0 = no change, 0.25+ = critical."""
    if len(expected) < n_bins or len(actual) < n_bins:
        return 0.0

    bins = np.percentile(expected, np.arange(0, 110, 10))
    bins[0] = -np.inf
    bins[-1] = np.inf

    exp_pct = np.histogram(expected, bins)[0] / len(expected)
    act_pct = np.histogram(actual, bins)[0] / len(actual)

    # Avoid log(0)
    exp_pct = np.where(exp_pct == 0, 1e-10, exp_pct)
    act_pct = np.where(act_pct == 0, 1e-10, act_pct)

    return float(np.sum((act_pct - exp_pct) * np.log(act_pct / exp_pct)))


def classify_severity(psi: float) -> str:
    if psi >= PSI_THRESHOLDS["critical"]:
        return "critical"
    elif psi >= PSI_THRESHOLDS["warning"]:
        return "warning"
    elif psi >= PSI_THRESHOLDS["info"]:
        return "info"
    return "none"


def detect_feature_drift(
    baseline_features: dict[str, np.ndarray],
    current_features: dict[str, np.ndarray],
) -> DriftReport:
    """Compare current feature distributions against training baseline."""
    feature_psi = {}
    for feature in baseline_features:
        if feature not in current_features:
            continue
        psi = compute_psi(baseline_features[feature], current_features[feature])
        feature_psi[feature] = {
            "psi": round(psi, 4),
            "severity": classify_severity(psi),
            "baseline_mean": round(float(np.mean(baseline_features[feature])), 4),
            "current_mean": round(float(np.mean(current_features[feature])), 4),
        }

    critical = [f for f, v in feature_psi.items() if v["severity"] == "critical"]
    warning = [f for f, v in feature_psi.items() if v["severity"] == "warning"]

    severity = "critical" if critical else ("warning" if warning else "info")
    message = ""
    if critical:
        message = f"Critical drift in: {', '.join(critical)}"
    elif warning:
        message = f"Warning drift in: {', '.join(warning)}"

    return DriftReport(
        feature_psi=feature_psi,
        critical_features=critical,
        severity=severity,
        message=message,
    )


def detect_explanation_drift(
    baseline_shap: dict[str, np.ndarray],
    current_shap: dict[str, np.ndarray],
) -> ExplanationDriftReport:
    """Monitor SHAP value distributions for explanation drift."""
    shap_drift = {}
    for feature in baseline_shap:
        if feature not in current_shap:
            continue
        psi = compute_psi(baseline_shap[feature], current_shap[feature])
        shap_drift[feature] = {
            "psi": round(psi, 4),
            "severity": classify_severity(psi),
        }

    # Check top-3 stability
    baseline_top3 = sorted(
        baseline_shap, key=lambda f: abs(np.mean(baseline_shap[f])), reverse=True
    )[:3]
    current_top3 = sorted(
        current_shap, key=lambda f: abs(np.mean(current_shap[f])), reverse=True
    )[:3]

    consistency = len(set(baseline_top3) & set(current_top3)) / 3

    return ExplanationDriftReport(
        shap_drift=shap_drift,
        global_consistency_score=round(consistency, 4),
        top3_changed=set(baseline_top3) != set(current_top3),
    )
