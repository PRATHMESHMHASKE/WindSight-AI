from database import turbines
from flask import Flask, jsonify, request
from flask_cors import CORS
import joblib
import pandas as pd

# Flask App
app = Flask(__name__)
CORS(app)

# Load ML Model
model = joblib.load("models/model.pkl")


@app.route("/")
def home():
    return "WindSight AI Backend Running"


# Get Latest Sensor Data from MongoDB
@app.route("/api/latest")
def latest():

    latest_data = turbines.find_one(
        sort=[("_id", -1)]
    )

    if not latest_data:
        return jsonify({"error": "No data found"})

    latest_data["_id"] = str(latest_data["_id"])

    return jsonify(latest_data)


# Predict using Latest MongoDB Data
@app.route("/api/predict-live")
def predict_live():

    latest = turbines.find_one(
        sort=[("_id", -1)]
    )

    if not latest:
        return jsonify({"error": "No data found"})

    input_data = pd.DataFrame([{
        "temperature": latest["temperature"],
        "vibration": latest["vibration"],
        "wind_speed": latest["wind_speed"],
        "rpm": latest["rpm"],
        "power_output": latest["power_output"]
    }])

    prediction = model.predict(input_data)[0]

    result = (
        "Fault Detected"
        if prediction == 1
        else "Normal"
    )

    return jsonify({
        "prediction": result,
        "temperature": latest["temperature"],
        "vibration": latest["vibration"],
        "wind_speed": latest["wind_speed"],
        "rpm": latest["rpm"],
        "power_output": latest["power_output"]
    })


# Manual Prediction from Frontend
@app.route("/api/predict", methods=["POST"])
def predict():

    data = request.json

    input_data = pd.DataFrame([{
        "temperature": data["temperature"],
        "vibration": data["vibration"],
        "wind_speed": data["wind_speed"],
        "rpm": data["rpm"],
        "power_output": data["power_output"]
    }])

    prediction = model.predict(input_data)[0]

    result = (
        "Fault Detected"
        if prediction == 1
        else "Normal"
    )

    return jsonify({
        "prediction": result
    })


# ML Test Endpoint
@app.route("/api/test")
def test():

    sample = pd.DataFrame([{
        "temperature": 70,
        "vibration": 5.0,
        "wind_speed": 25,
        "rpm": 1800,
        "power_output": 400
    }])

    prediction = model.predict(sample)[0]

    result = (
        "Fault Detected"
        if prediction == 1
        else "Normal"
    )

    return jsonify({
        "prediction": result
    })


# Dashboard Sample Data
@app.route("/api/turbine")
def turbine():

    latest = turbines.find_one(
        sort=[("_id", -1)]
    )

    if not latest:
        return jsonify({"error": "No data found"})

    prediction = model.predict(pd.DataFrame([{
        "temperature": latest["temperature"],
        "vibration": latest["vibration"],
        "wind_speed": latest["wind_speed"],
        "rpm": latest["rpm"],
        "power_output": latest["power_output"]
    }]))[0]

    health = 95 if prediction == 0 else 45

    return jsonify({
        "temperature": latest["temperature"],
        "wind_speed": latest["wind_speed"],
        "rpm": latest["rpm"],
        "vibration": latest["vibration"],
        "health": health,
        "prediction": "Normal" if prediction == 0 else "Fault Detected"
    })


if __name__ == "__main__":
    app.run(debug=True)