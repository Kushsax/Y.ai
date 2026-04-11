# ML Pipeline Tracking: y.ai DERIVE Platform

**Objective:** Implement predictive models for:
1. **Short-Term Dropout Risk** (Classification)
2. **Burnout Detection** (Classification)

---

## 📊 Input Features Tracker

All input features are categorized and validated below before being strictly pushed through our training pipeline.

### ✅ Session Features
- `[ ]` `days_since_last_session`
- `[ ]` `active_days_last_7`
- `[ ]` `active_days_last_14`
- `[ ]` `avg_sessions_per_week`
- `[ ]` `watch_time_last_7_days`
- `[ ]` `watch_time_trend_7d`

### ✅ Engagement Features
- `[ ]` `video_completion_rate_last_10`
- `[ ]` `skip_rate`
- `[ ]` `rewatch_ratio`

### ✅ Performance Features
- `[ ]` `quiz_accuracy_last_5`
- `[ ]` `performance_trend_7d`

### ✅ Burnout Features
- `[ ]` `avg_daily_study_time`
- `[ ]` `max_session_duration`
- `[ ]` `late_night_activity_ratio`
- `[ ]` `consecutive_high_intensity_days`
- `[ ]` `increase_in_retries`
- `[ ]` `inactivity_after_long_sessions`

---

## 🎯 Model & Target Requirements

### Dropout Risk Pipeline
**Primary Architecture:** Gradient Boosting Classifier
**Baseline Benchmark:** Logistic Regression
- **Targets Required:**
  - `[ ]` Implement Train/Test Split logic.
  - `[ ]` Apply class weights to offset target imbalance.
  - `[ ]` Calculate evaluation metrics: **AUC-ROC** and **Precision-Recall**.
- **Outputs:** `dropout_probability` *(float)*

### Burnout Detection Pipeline
**Primary Architecture:** Gradient Boosting Classifier
**Baseline Benchmark:** Logistic Regression
- **Targets Required:**
  - `[ ]` Implement Train/Test Split logic.
  - `[ ]` Apply class weights to offset target imbalance.
  - `[ ]` Calculate evaluation metrics: **AUC-ROC** and **Precision-Recall**.
- **Outputs:** `burnout_probability` *(float)*

---

## 🧠 Explainable AI (xAI) Integration
- `[ ]` Integrate SHAP (SHapley Additive exPlanations) values.
- `[ ]` Calculate Top 5 contributing features per pipeline prediction.
- `[ ]` Record SHAP Base Values for baseline drift mapping.
- `[ ]` Render Local Feature Importance Explanation matrices or explicit feature inference plots.

---

> **Status Pipeline Verification:** All initial feature ingestion steps must be validated for missing tensors or outlier bounds before dropping into the `.fit()` pipelines to guarantee reproducibility.
