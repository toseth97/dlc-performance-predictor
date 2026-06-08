#!/usr/bin/env python3
"""
Prediction script for the web API
Usage: python predict.py '{"age":22,"gender":"Male","entryScore":70,...}'
"""

import sys
import json
import joblib
import numpy as np

def predict(input_data):
    # Load model and preprocessing objects
    model = joblib.load('/workspace/dlc-performance-predictor/data/model.pkl')
    scaler = joblib.load('/workspace/dlc-performance-predictor/data/scaler.pkl')
    le_gender = joblib.load('/workspace/dlc-performance-predictor/data/le_gender.pkl')
    le_target = joblib.load('/workspace/dlc-performance-predictor/data/le_target.pkl')
    
    # Prepare features
    gender_encoded = le_gender.transform([input_data['gender']])[0]
    
    features = np.array([[
        input_data['age'],
        gender_encoded,
        input_data['entryScore'],
        input_data['attendance'],
        input_data['caScore'],
        input_data['assignmentRate'],
        input_data['lmsLogin'],
        input_data['studyHours'],
        input_data['prevGPA'],
    ]])
    
    # Normalize
    features_scaled = scaler.transform(features)
    
    # Predict
    prediction_encoded = model.predict(features_scaled)[0]
    prediction_label = le_target.inverse_transform([prediction_encoded])[0]
    
    # Get probabilities
    probabilities = model.predict_proba(features_scaled)[0]
    prob_dict = {}
    for i, cls in enumerate(le_target.classes_):
        prob_dict[cls] = round(float(probabilities[i]) * 100, 2)
    
    return {
        'prediction': prediction_label,
        'probabilities': prob_dict
    }

if __name__ == '__main__':
    input_json = sys.argv[1]
    input_data = json.loads(input_json)
    result = predict(input_data)
    print(json.dumps(result))