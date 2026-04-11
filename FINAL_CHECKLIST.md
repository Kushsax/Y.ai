# LearnOS / y.ai Master Checklist

This document tracks the completion of all features, models, and UI components specified in the original project documentation (`AGILE_PLAN.md`, `ARCH.md`, `BACKEND.md`, `CAUSAL_XAI.md`, `DATA.md`, `FRONTEND.md`).

## 1. UI & Theming (High-Grade Modern SaaS)
- [ ] Implement Luxury Dark/Gold Theme (AMS DERIVE style)
  - Colors: `#000000`, `#111111`, `#d4af37` (gold), `#888780`
  - Typography: Elegant serifs for headers, clean monospace/sans for data
- [ ] Revamp Navigation and Layout
- [ ] Main Dashboard (Real Data Integration)
- [ ] Recommendations UI (Real YouTube data)
- [ ] Causal DAG UI
- [ ] Knowledge Brain (Zettelkasten Graph)
- [ ] What-If Sandbox UI

## 2. Real Data & Pipelines
- [x] YouTube Data Ingestion Pipeline (Liked videos, subscriptions, playlists)
- [x] Educational Content Classification
- [x] Topic Clustering
- [x] EASE Recommendation System (Baseline)
- [ ] Wire up real data to ALL metrics (remove `generate_synthetic_data` from user paths)

## 3. Backend & Advanced Models
- [ ] DoWhy Causal Inference DAG Engine (`backend/app/xai/causal.py`)
- [ ] SHAP Feature Importance Engine (`backend/app/xai/shap_engine.py`)
- [ ] DiCE Counterfactual Generation (`backend/app/xai/counterfactual.py`)
- [ ] Model Registry & Comparison (GBT vs Logistic)
- [ ] EGNN / Graph Neural Network Explanations
- [ ] Integrated Gradients for Deep Models
- [ ] Trust Score & Consistency Tracker
- [ ] Celery/Flower Worker Setup for Heavy Compute

## 4. Final Delivery
- [ ] End-to-end testing of real data flow
- [ ] Polish animations and micro-interactions
