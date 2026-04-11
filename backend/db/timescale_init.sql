-- LearnOS TimescaleDB Init Script
-- Creates hypertables for time-series explanation tracking

CREATE EXTENSION IF NOT EXISTS timescaledb CASCADE;

-- Explanation history (time-series)
CREATE TABLE IF NOT EXISTS explanation_history (
    learner_id UUID NOT NULL,
    prediction_id TEXT NOT NULL,
    top_3_features TEXT[] NOT NULL,
    shap_values JSONB,
    consistency_score FLOAT,
    is_flagged BOOLEAN DEFAULT false,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
SELECT create_hypertable('explanation_history', 'recorded_at', if_not_exists => TRUE);
CREATE INDEX IF NOT EXISTS idx_explanation_learner ON explanation_history (learner_id, recorded_at DESC);

-- SHAP distribution snapshots (for drift detection)
CREATE TABLE IF NOT EXISTS shap_distributions (
    feature_name TEXT NOT NULL,
    mean_shap FLOAT,
    std_shap FLOAT,
    p10 FLOAT,
    p50 FLOAT,
    p90 FLOAT,
    sample_count INT,
    window_start TIMESTAMPTZ NOT NULL DEFAULT now()
);
SELECT create_hypertable('shap_distributions', 'window_start', if_not_exists => TRUE);

-- Model metrics over time
CREATE TABLE IF NOT EXISTS model_metrics (
    model_name TEXT NOT NULL,
    metric_name TEXT NOT NULL,
    metric_value FLOAT NOT NULL,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
SELECT create_hypertable('model_metrics', 'recorded_at', if_not_exists => TRUE);

-- Drift alerts
CREATE TABLE IF NOT EXISTS drift_alerts (
    id SERIAL,
    alert_type TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('info', 'warning', 'critical')),
    affected_features TEXT[],
    message TEXT,
    recommendation TEXT,
    resolved BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
SELECT create_hypertable('drift_alerts', 'created_at', if_not_exists => TRUE);
