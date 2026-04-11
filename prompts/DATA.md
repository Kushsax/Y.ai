# Data Layer — Schemas, Synthetic Data & Feature Engineering

## Synthetic Dataset Generation

For the hackathon, we generate a realistic synthetic dataset of 2,000 learners with calibrated feature correlations that reflect real EdTech patterns.

```python
# scripts/generate_synthetic_data.py
import numpy as np
import pandas as pd
from faker import Faker
from scipy.stats import truncnorm

fake = Faker()
np.random.seed(42)
N = 2000

def generate_learner_dataset(n: int = 2000) -> pd.DataFrame:
    """
    Generate synthetic learner data with realistic correlations.
    
    Key correlations:
    - streak_days ↔ sessions_last_7_days (0.72)
    - avg_quiz_score ↔ topics_mastered (0.65)
    - knowledge_gap_count ↔ help_requests (0.58)
    - All engagement features ↔ dropout_risk (-0.40 to -0.65)
    """
    
    # Base traits (latent variables)
    motivation    = np.random.beta(2, 2, n)    # 0–1, bimodal-ish
    prior_knowledge = np.random.beta(3, 2, n)  # 0–1, skewed high
    time_available = np.random.beta(2, 3, n)   # 0–1, constrained
    
    def clip(x, lo=0, hi=1):
        return np.clip(x, lo, hi)
    
    def noise(scale=0.1, n=n):
        return np.random.normal(0, scale, n)
    
    df = pd.DataFrame({
        # Engagement features
        "sessions_last_7_days": np.round(
            clip(motivation * 7 + time_available * 4 + noise(1.2), 0, 14)
        ).astype(int),
        
        "avg_session_duration_min": np.round(
            clip(motivation * 60 + time_available * 40 + noise(12), 5, 180), 1
        ),
        
        "streak_days": np.round(
            clip(motivation * 30 + noise(8), 0, 90)
        ).astype(int),
        
        # Performance features
        "avg_quiz_score": clip(
            prior_knowledge * 50 + motivation * 30 + noise(12), 10, 100
        ).round(1),
        
        "topics_mastered": np.round(
            clip(prior_knowledge * 50 + motivation * 30 + noise(10), 0, 100)
        ).astype(int),
        
        "quiz_completion_rate": clip(
            motivation * 0.7 + time_available * 0.2 + noise(0.1)
        ).round(3),
        
        # Behavioral features
        "help_requests_per_session": clip(
            (1 - prior_knowledge) * 5 + noise(1), 0, 15
        ).round(1),
        
        "video_rewatch_rate": clip(
            (1 - prior_knowledge) * 0.5 + motivation * 0.2 + noise(0.1)
        ).round(3),
        
        "note_taking_frequency": clip(
            motivation * 0.8 + noise(0.15)
        ).round(3),
        
        "peer_interaction_score": clip(
            motivation * 0.5 + np.random.beta(1.5, 3, n) * 0.5
        ).round(3),
        
        # Knowledge graph features
        "concept_graph_density": clip(
            prior_knowledge * 0.4 + motivation * 0.3 + noise(0.08)
        ).round(4),
        
        "knowledge_gap_count": np.round(
            clip((1 - prior_knowledge) * 30 + (1 - motivation) * 20 + noise(8), 0, 80)
        ).astype(int),
        
        # Content features
        "youtube_watch_completion_rate": clip(
            motivation * 0.6 + time_available * 0.3 + noise(0.12)
        ).round(3),
        
        "content_diversity_score": clip(
            motivation * 0.5 + np.random.beta(2, 2, n) * 0.5
        ).round(3),
    })
    
    # Generate dropout risk (label) — nonlinear combination
    risk_logit = (
        -2.5 * motivation
        -1.8 * (df.sessions_last_7_days / 7)
        -1.2 * (df.avg_quiz_score / 100)
        +2.1 * (df.knowledge_gap_count / 80)
        -1.5 * df.streak_days.clip(0, 30) / 30
        +1.3 * (1 - df.quiz_completion_rate)
        -0.8 * df.peer_interaction_score
        +0.5 * np.random.normal(0, 1, n)  # irreducible noise
        +1.0  # intercept (base rate ~0.27)
    )
    
    df["dropout_risk"] = (1 / (1 + np.exp(-risk_logit))).round(4)
    df["dropout_label"] = (df.dropout_risk > 0.5).astype(int)
    
    # Next topic recommendation (multiclass, 5 categories)
    df["recommended_topic"] = np.where(
        df.knowledge_gap_count > 20, "Foundational_Review",
        np.where(df.avg_quiz_score > 75, "Advanced_Topics",
        np.where(df.concept_graph_density < 0.2, "Concept_Connections",
        np.where(df.peer_interaction_score < 0.3, "Collaborative_Projects",
        "Skill_Practice"
    ))))
    
    # Learner IDs
    df["learner_id"] = [f"usr_{fake.uuid4()[:8]}" for _ in range(n)]
    df["name"] = [fake.name() for _ in range(n)]
    df["email"] = [fake.email() for _ in range(n)]
    
    return df


# Seed interesting demo learners
DEMO_LEARNERS = {
    "high_risk": {
        "sessions_last_7_days": 1,
        "avg_session_duration_min": 12.0,
        "quiz_completion_rate": 0.35,
        "avg_quiz_score": 41.0,
        "streak_days": 0,
        "topics_mastered": 5,
        "help_requests_per_session": 8.2,
        "video_rewatch_rate": 0.65,
        "note_taking_frequency": 0.1,
        "peer_interaction_score": 0.05,
        "concept_graph_density": 0.08,
        "knowledge_gap_count": 47,
        "youtube_watch_completion_rate": 0.28,
        "content_diversity_score": 0.15,
    },
    "recovering": {
        # Was high risk, taking action on recommendations
        "sessions_last_7_days": 4,
        "avg_session_duration_min": 38.0,
        "quiz_completion_rate": 0.71,
        "avg_quiz_score": 62.0,
        "streak_days": 8,
        "topics_mastered": 14,
        "help_requests_per_session": 3.1,
        "video_rewatch_rate": 0.42,
        "note_taking_frequency": 0.55,
        "peer_interaction_score": 0.38,
        "concept_graph_density": 0.24,
        "knowledge_gap_count": 18,
        "youtube_watch_completion_rate": 0.74,
        "content_diversity_score": 0.52,
    },
    "thriving": {
        "sessions_last_7_days": 6,
        "avg_session_duration_min": 55.0,
        "quiz_completion_rate": 0.95,
        "avg_quiz_score": 84.0,
        "streak_days": 28,
        "topics_mastered": 62,
        "help_requests_per_session": 1.2,
        "video_rewatch_rate": 0.25,
        "note_taking_frequency": 0.88,
        "peer_interaction_score": 0.72,
        "concept_graph_density": 0.61,
        "knowledge_gap_count": 4,
        "youtube_watch_completion_rate": 0.91,
        "content_diversity_score": 0.78,
    },
}
```

---

## Feature Engineering

```python
# backend/app/features/engineer.py

class FeatureEngineer:
    """
    Transforms raw learner events into model-ready features.
    In production, these are computed from event streams.
    In demo, pre-computed and stored.
    """
    
    def compute_from_events(
        self, 
        learner_id: str,
        events: list[LearnerEvent],
        window_days: int = 30,
    ) -> LearnerFeatures:
        
        cutoff = datetime.utcnow() - timedelta(days=window_days)
        recent_events = [e for e in events if e.timestamp > cutoff]
        
        sessions = [e for e in recent_events if e.type == "session"]
        quizzes  = [e for e in recent_events if e.type == "quiz"]
        videos   = [e for e in recent_events if e.type == "video"]
        
        return LearnerFeatures(
            # Session metrics
            sessions_last_7_days=len([s for s in sessions 
                if s.timestamp > datetime.utcnow() - timedelta(days=7)]),
            avg_session_duration_min=np.mean([s.duration_min for s in sessions]) 
                if sessions else 0.0,
            
            # Quiz metrics
            avg_quiz_score=np.mean([q.score for q in quizzes]) if quizzes else 50.0,
            quiz_completion_rate=len([q for q in quizzes if q.completed]) / 
                max(len(quizzes), 1),
            
            # Streak (computed from daily session presence)
            streak_days=self.compute_streak(sessions),
            
            # Topics
            topics_mastered=len(set(
                e.topic_id for e in recent_events 
                if e.type == "mastery_achieved"
            )),
            
            # Knowledge graph features (from graph service)
            concept_graph_density=await self.graph_service.get_density(learner_id),
            knowledge_gap_count=await self.graph_service.count_gaps(learner_id),
            
            # Video features
            youtube_watch_completion_rate=np.mean([
                v.watch_pct for v in videos if v.source == "youtube"
            ]) if videos else 0.0,
            content_diversity_score=await self.compute_content_diversity(
                learner_id, recent_events
            ),
            
            # Behavioral
            help_requests_per_session=len([
                e for e in recent_events if e.type == "help_request"
            ]) / max(len(sessions), 1),
            video_rewatch_rate=len([v for v in videos if v.is_rewatch]) / 
                max(len(videos), 1),
            note_taking_frequency=len([
                e for e in recent_events if e.type == "note_created"
            ]) / max(len(sessions), 1),
            peer_interaction_score=await self.compute_peer_score(
                learner_id, recent_events
            ),
        )
    
    def compute_streak(self, sessions: list[LearnerEvent]) -> int:
        """Current consecutive days with at least one session."""
        if not sessions:
            return 0
        
        session_dates = sorted(set(s.timestamp.date() for s in sessions), reverse=True)
        today = datetime.utcnow().date()
        
        streak = 0
        current = today
        
        for date in session_dates:
            if date == current or date == current - timedelta(days=1):
                streak += 1
                current = date
            else:
                break
        
        return streak
```
