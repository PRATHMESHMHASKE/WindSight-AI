import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
import joblib

df = pd.read_csv("data/turbine_data.csv")

X = df[[
    "temperature",
    "vibration",
    "wind_speed",
    "rpm",
    "power_output"
]]

y = df["fault"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

model = RandomForestClassifier()

model.fit(X_train, y_train)

joblib.dump(model, "models/model.pkl")

print("Model Saved Successfully")