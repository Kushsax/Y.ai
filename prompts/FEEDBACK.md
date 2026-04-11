# Human-in-the-Loop & Feedback Systems

## Overview

LearnOS treats human feedback as a first-class signal — not a nice-to-have. The feedback loop closes the system: explanations → human judgment → model refinement → better explanations.

Three types of feedback:
1. **Explanation rating** — "Was this explanation useful?"
2. **Correction** — "This factor isn't right" (learner contradicts the explanation)
3. **Behavioral signal** — Did the learner actually follow the recommended action?

---

## Feedback Data Model

```python
class FeedbackSignal(BaseModel):
    feedback_id: str = Field(default_factory=lambda: f"fb_{uuid4().hex[:12]}")
    
    # Context
    learner_id: str
    explanation_id: str
    prediction_id: str
    audience: Literal["learner", "instructor"]
    
    # Explicit feedback
    rating: int = Field(ge=1, le=5)               # 1–5 stars
    correction_text: str | None = None             # "Actually I study more than 2x/week"
    corrected_feature: str | None = None           # which feature they think is wrong
    corrected_value: float | None = None           # what they think the correct value is
    
    # Implicit behavioral signal (filled later by action tracker)
    action_recommended: str | None = None          # what action was suggested
    action_followed: bool | None = None            # did they do it? (T-7 days check)
    outcome_improved: bool | None = None           # did the metric improve?
    
    submitted_at: datetime = Field(default_factory=datetime.utcnow)
```

---

## Feedback UI Components

### Explanation Rating Widget

```tsx
// components/feedback/FeedbackWidget.tsx

interface FeedbackWidgetProps {
  explanationId: string;
  predictionId: string;
  audience: "learner" | "instructor";
}

export function FeedbackWidget({ explanationId, predictionId, audience }: FeedbackWidgetProps) {
  const [rating, setRating] = useState<number | null>(null);
  const [showCorrection, setShowCorrection] = useState(false);
  const [correctionText, setCorrectionText] = useState("");
  const [submitted, setSubmitted] = useState(false);
  
  return (
    <div className="feedback-container">
      {/* Star rating */}
      <p className="text-sm text-muted">Was this explanation helpful?</p>
      <StarRating value={rating} onChange={(r) => {
        setRating(r);
        if (r <= 2) setShowCorrection(true);  // auto-expand for low ratings
      }} />
      
      {/* Correction form (shown on low rating or "Something's wrong" click) */}
      {showCorrection && (
        <div className="correction-form">
          <p className="text-sm">What would you correct?</p>
          <FeatureSelector 
            features={FEATURE_NAMES}
            onSelect={(f) => setCorrectedFeature(f)}
          />
          <textarea
            placeholder="Tell us what seems wrong about this explanation..."
            value={correctionText}
            onChange={(e) => setCorrectionText(e.target.value)}
            rows={2}
          />
        </div>
      )}
      
      {!submitted ? (
        <Button onClick={handleSubmit} size="sm">
          Submit Feedback
        </Button>
      ) : (
        <p className="text-sm text-success">✓ Thanks — this helps improve the model</p>
      )}
    </div>
  );
}
```

### Instructor Correction Panel

```tsx
// More powerful version for instructors
// They can directly adjust feature values they believe are wrong

export function InstructorCorrectionPanel({ learnerId, features, explanation }) {
  return (
    <div className="instructor-correction">
      <h3 className="text-sm font-medium">Override Feature Values</h3>
      <p className="text-xs text-muted">
        These corrections are submitted as training signals, not applied directly.
      </p>
      
      {Object.entries(features).map(([feature, value]) => (
        <div key={feature} className="feature-correction-row">
          <span className="feature-label">{FEATURE_LABELS[feature]}</span>
          <span className="feature-model-value">Model: {value.toFixed(2)}</span>
          <input
            type="number"
            placeholder="Actual value"
            className="correction-input"
            onBlur={(e) => submitCorrection(feature, parseFloat(e.target.value))}
          />
          <span className="shap-indicator" style={{ color: explanation.shap_values[feature] > 0 ? 'coral' : 'teal' }}>
            SHAP: {explanation.shap_values[feature].toFixed(3)}
          </span>
        </div>
      ))}
    </div>
  );
}
```

---

## Behavioral Signal Tracking

```python
# backend/app/feedback/action_tracker.py

class ActionOutcomeTracker:
    """
    Tracks whether learners followed recommended actions
    and whether their metrics improved.
    
    Checked at T+7 days after action recommendation.
    """
    
    async def check_action_outcomes(self):
        """Celery beat task running daily at 00:00."""
        
        # Find feedback records where action was recommended 7+ days ago
        # and behavioral signal hasn't been recorded yet
        pending = await db.fetchall("""
            SELECT f.*, p.features as current_features, 
                   ph.features as historical_features
            FROM feedback f
            JOIN predictions p ON p.learner_id = f.learner_id
            JOIN feature_history ph ON ph.learner_id = f.learner_id 
                AND ph.captured_at = f.submitted_at
            WHERE f.action_followed IS NULL
              AND f.submitted_at < NOW() - INTERVAL '7 days'
        """)
        
        for record in pending:
            action = record.action_recommended
            feature = ACTION_TO_FEATURE[action]
            
            old_val = record.historical_features[feature]
            new_val = record.current_features[feature]
            
            # Did the learner actually change the feature?
            threshold = IMPROVEMENT_THRESHOLDS[feature]
            action_followed = (new_val - old_val) >= threshold
            
            # Did the target metric improve?
            old_risk = await self.get_risk_at(record.learner_id, record.submitted_at)
            new_risk = await self.get_risk_at(record.learner_id, datetime.utcnow())
            outcome_improved = new_risk < old_risk - 0.05
            
            await db.execute("""
                UPDATE feedback 
                SET action_followed = $2, outcome_improved = $3
                WHERE feedback_id = $1
            """, record.feedback_id, action_followed, outcome_improved)
```

---

## Feedback → Model Refinement

```python
# backend/app/workers/retrain_worker.py

class FeedbackDrivenRefinement:
    """
    Aggregates correction signals.
    When enough corrections accumulate, triggers model retraining
    with corrected feature values injected as training signal.
    
    Two mechanisms:
    1. Feature correction: update feature values in training data
    2. Prediction correction: add corrected (features, label) pairs to training set
    """
    
    CORRECTION_THRESHOLD = 50  # corrections needed to trigger retraining
    
    async def process_feedback_batch(self):
        """Celery beat task running weekly."""
        
        corrections = await db.fetchall("""
            SELECT corrected_feature, corrected_value, learner_id, prediction_id
            FROM feedback
            WHERE corrected_feature IS NOT NULL
              AND processed = false
              AND submitted_at > NOW() - INTERVAL '7 days'
        """)
        
        if len(corrections) < self.CORRECTION_THRESHOLD:
            return  # not enough signal yet
        
        # Group corrections by feature
        feature_corrections = defaultdict(list)
        for c in corrections:
            feature_corrections[c.corrected_feature].append(c.corrected_value)
        
        # Compute correction statistics
        correction_summary = {
            feature: {
                "n_corrections": len(vals),
                "mean_corrected_value": np.mean(vals),
                "std": np.std(vals),
            }
            for feature, vals in feature_corrections.items()
        }
        
        # Trigger retraining with corrections injected
        await self.trigger_retraining(
            reason="feedback_corrections",
            correction_summary=correction_summary,
            correction_records=corrections,
        )
        
        # Mark corrections as processed
        await db.execute("""
            UPDATE feedback SET processed = true
            WHERE id = ANY($1)
        """, [c.id for c in corrections])
```

---

## Trust Score from Behavioral Data

```python
def compute_behavioral_trust_score(learner_id: str) -> BehavioralTrustScore:
    """
    Augments the fidelity/stability/completeness trust score with
    real-world behavioral evidence.
    
    High behavioral trust = explanations led to actions that improved outcomes.
    """
    
    feedback_records = db.fetchall("""
        SELECT rating, action_followed, outcome_improved
        FROM feedback
        WHERE learner_id = $1 AND action_recommended IS NOT NULL
        ORDER BY submitted_at DESC LIMIT 20
    """, learner_id)
    
    if not feedback_records:
        return None
    
    n = len(feedback_records)
    
    # Adoption rate: % of recommendations followed
    adoption_rate = sum(1 for r in feedback_records if r.action_followed) / n
    
    # Efficacy rate: % that led to improvement (conditional on following)
    followed = [r for r in feedback_records if r.action_followed]
    efficacy_rate = sum(1 for r in followed if r.outcome_improved) / len(followed) if followed else 0
    
    # Mean rating
    mean_rating = np.mean([r.rating for r in feedback_records]) / 5.0
    
    behavioral_score = (
        0.40 * adoption_rate +
        0.40 * efficacy_rate +
        0.20 * mean_rating
    )
    
    return BehavioralTrustScore(
        score=behavioral_score,
        adoption_rate=adoption_rate,
        efficacy_rate=efficacy_rate,
        mean_user_rating=mean_rating * 5,
        n_observations=n,
        label="High" if behavioral_score > 0.65 else "Medium" if behavioral_score > 0.40 else "Low",
    )
```

---

## Feedback Analytics (Instructor View)

```tsx
// Instructor dashboard section: "Explanation Quality Signals"

function ExplanationQualityPanel({ cohortId }) {
  const { data } = useQuery(["feedback-analytics", cohortId]);
  
  return (
    <div className="quality-panel">
      {/* Mean rating over time */}
      <LineChart data={data.ratingHistory} />
      
      {/* Most-corrected features (by count) */}
      <BarChart 
        data={data.correctionsByFeature}
        title="Most disputed explanation factors"
        tooltip="Features learners most often disagree with"
      />
      
      {/* Action adoption rate */}
      <Gauge 
        value={data.adoptionRate} 
        label="Recommendation adoption rate"
        thresholds={[0.2, 0.4]}  // red/amber/green
      />
      
      {/* A/B prompt comparison (if active) */}
      {data.abTest && (
        <ABTestComparison
          variantA={data.abTest.variantA}
          variantB={data.abTest.variantB}
          metric="mean_rating"
        />
      )}
    </div>
  );
}
```
