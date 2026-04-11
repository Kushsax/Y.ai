-- LearnOS PostgreSQL Init Script
-- Creates all required databases and tables

-- MLflow tracking database
CREATE DATABASE mlflow;

-- pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Learner profiles
CREATE TABLE IF NOT EXISTS learners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    name TEXT,
    role TEXT CHECK (role IN ('learner', 'instructor')) DEFAULT 'learner',
    google_id TEXT UNIQUE,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Feature snapshots (each prediction stores features)
CREATE TABLE IF NOT EXISTS feature_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    learner_id UUID REFERENCES learners(id) ON DELETE CASCADE,
    features JSONB NOT NULL,
    captured_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_feature_snapshots_learner ON feature_snapshots(learner_id, captured_at DESC);

-- Knowledge nodes (Zettelkasten)
CREATE TABLE IF NOT EXISTS knowledge_nodes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    learner_id UUID REFERENCES learners(id) ON DELETE CASCADE,
    concept TEXT NOT NULL,
    domain TEXT,
    mastery FLOAT DEFAULT 0.0,
    embedding vector(1536),
    sources JSONB DEFAULT '[]',
    backlinks UUID[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_knowledge_embedding ON knowledge_nodes USING ivfflat (embedding vector_cosine_ops);
CREATE INDEX IF NOT EXISTS idx_knowledge_learner ON knowledge_nodes(learner_id);

-- Feedback signals
CREATE TABLE IF NOT EXISTS feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    learner_id UUID REFERENCES learners(id) ON DELETE CASCADE,
    explanation_id TEXT NOT NULL,
    rating INT CHECK (rating BETWEEN 1 AND 5),
    correction_text TEXT,
    acted_on_recommendation BOOLEAN DEFAULT false,
    submitted_at TIMESTAMPTZ DEFAULT now()
);

-- Prediction cache (for auditing)
CREATE TABLE IF NOT EXISTS predictions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    learner_id UUID REFERENCES learners(id) ON DELETE CASCADE,
    prediction_hash TEXT NOT NULL,
    model_name TEXT NOT NULL,
    model_version TEXT,
    input_features JSONB NOT NULL,
    outputs JSONB NOT NULL,
    shap_values JSONB,
    created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_predictions_learner ON predictions(learner_id, created_at DESC);

-- Prompt templates (versioned, for A/B testing)
CREATE TABLE IF NOT EXISTS prompt_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    audience TEXT NOT NULL CHECK (audience IN ('learner', 'instructor')),
    template TEXT NOT NULL,
    version TEXT NOT NULL,
    ab_variant INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- LLM call tracking
CREATE TABLE IF NOT EXISTS llm_calls (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    explanation_id TEXT,
    audience TEXT,
    prompt_version TEXT,
    latency_ms FLOAT,
    input_tokens INT,
    output_tokens INT,
    started_at TIMESTAMPTZ DEFAULT now()
);

-- YouTube watch history (periodic fetch)
CREATE TABLE IF NOT EXISTS youtube_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    learner_id UUID REFERENCES learners(id) ON DELETE CASCADE,
    video_id TEXT NOT NULL,
    title TEXT,
    channel TEXT,
    description TEXT,
    category TEXT,
    is_educational BOOLEAN DEFAULT false,
    watch_completion FLOAT DEFAULT 0.0,
    fetched_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(learner_id, video_id)
);
CREATE INDEX IF NOT EXISTS idx_youtube_learner ON youtube_history(learner_id, fetched_at DESC);
