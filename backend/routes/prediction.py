from flask import Blueprint, request, jsonify
import pickle
import numpy as np
import os

prediction_bp = Blueprint('prediction', __name__)

# Load Model
model_path = os.path.join(os.path.dirname(__file__), '../model/risk_model.pkl')
try:
    with open(model_path, 'rb') as f:
        model = pickle.load(f)
except FileNotFoundError:
    model = None
    print("Error: risk_model.pkl not found. Train the model first.")

@prediction_bp.route('/predict-risk', methods=['POST'])
def predict_risk():
    if not model:
        return jsonify({"error": "Model not loaded"}), 500
    
    data = request.get_json()
    
    try:
        features = [
            float(data['age']),
            float(data['systolic_bp']),
            float(data['diastolic_bp']),
            float(data['cholesterol']),
            float(data['sugar']),
            float(data['bmi']),
            float(data['heart_rate']),
            int(data['smoker']),
            int(data['diabetic'])
        ]
        
        prediction = model.predict([features])[0]
        
        risk_levels = {0: 'Low', 1: 'Moderate', 2: 'High'}
        risk = risk_levels.get(prediction, "Unknown")
        
        return jsonify({"risk": risk, "risk_level": int(prediction)}), 200
        
    except (KeyError, ValueError) as e:
        return jsonify({"error": f"Invalid input: {str(e)}"}), 400
