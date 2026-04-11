import pandas as pd
import dice_ml
from dice_ml import Data, Model, Dice
from sklearn.ensemble import RandomForestRegressor
import logging

logger = logging.getLogger(__name__)

class CounterfactualEngine:
    def __init__(self):
        self.model = RandomForestRegressor(random_state=42)
        self.dice_exp = None
        self.dice_data = None
        self.dice_model = None

    def fit(self, df: pd.DataFrame, target_col: str, continuous_features: list):
        if df.empty or len(df) < 10:
             return
             
        X = df[continuous_features].fillna(0)
        y = df[target_col].fillna(0)
        self.model.fit(X, y)

        self.dice_data = Data(
            dataframe=df[continuous_features + [target_col]].fillna(0),
            continuous_features=continuous_features,
            outcome_name=target_col
        )
        
        self.dice_model = Model(model=self.model, backend="sklearn", model_type="regressor")
        self.dice_exp = Dice(self.dice_data, self.dice_model, method="random")
        logger.info("DiCE Engine fitted successfully.")

    def generate_counterfactuals(self, instance: dict, desired_range: list, total_CFs: int = 3) -> list:
        if not self.dice_exp:
            return []
            
        instance_df = pd.DataFrame([instance])
        try:
            dice_res = self.dice_exp.generate_counterfactuals(
                instance_df, 
                total_CFs=total_CFs, 
                desired_range=desired_range
            )
            
            cfs_df = dice_res.cf_examples_list[0].final_cfs_df
            if cfs_df is None or cfs_df.empty:
                return []
                
            return cfs_df.to_dict(orient="records")
        except Exception as e:
            logger.error(f"Failed to generate CFs: {e}")
            return []
