import pandas as pd
import pickle
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import r2_score, mean_absolute_error
import os

# -----------------------------
# LOAD DATA
# -----------------------------
df = pd.read_csv("data/momentum_dataset.csv")

X = df.drop("momentum_score", axis=1)
y = df["momentum_score"]

# -----------------------------
# TRAIN / TEST SPLIT
# -----------------------------
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# -----------------------------
# MODEL
# -----------------------------
model = GradientBoostingRegressor(
    n_estimators=250,
    learning_rate=0.05,
    max_depth=3,
    subsample=0.9,
    random_state=42
)

model.fit(X_train, y_train)

# -----------------------------
# EVALUATION
# -----------------------------
preds = model.predict(X_test)

print("R2 Score:", r2_score(y_test, preds))
print("MAE:", mean_absolute_error(y_test, preds))

# -----------------------------
# SAVE MODEL
# -----------------------------
os.makedirs("data", exist_ok=True)
with open("data/momentum_gbr.pkl", "wb") as f:
    pickle.dump(model, f)

print("Model saved to data/momentum_gbr.pkl")

# -----------------------------
# QUICK TEST
# -----------------------------
sample = X_test.iloc[0:1]
print("\nSample prediction:")
print("Predicted:", model.predict(sample)[0])
print("Actual:", y_test.iloc[0])