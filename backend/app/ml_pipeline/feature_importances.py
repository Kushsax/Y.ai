import os
import joblib
import pandas as pd
import numpy as np

data_dir = os.path.join(os.path.dirname(__file__), "data")
drop_model = joblib.load(os.path.join(data_dir, "kaggle_dropout_model.pkl"))
burn_model = joblib.load(os.path.join(data_dir, "kaggle_burnout_model.pkl"))

features = ['gender', 'region', 'highest_education', 'imd_band', 'age_band', 'disability', 'num_of_prev_attempts', 'studied_credits']

print("=== DROPOUT RISK FEATURE IMPORTANCE ===")
drop_imps = drop_model.feature_importances_
df_drop = pd.DataFrame({"Feature": features, "Importance": drop_imps}).sort_values(by="Importance", ascending=False)
print(df_drop.to_string(index=False))

print("\n=== BURNOUT DETECTION FEATURE IMPORTANCE ===")
burn_imps = burn_model.feature_importances_
df_burn = pd.DataFrame({"Feature": features, "Importance": burn_imps}).sort_values(by="Importance", ascending=False)
print(df_burn.to_string(index=False))
