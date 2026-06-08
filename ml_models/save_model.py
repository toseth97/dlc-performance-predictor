#!/usr/bin/env python3
"""
Save trained models for use in prediction API
"""

import joblib
import json
import numpy as np
import pandas as pd
from sklearn.preprocessing import LabelEncoder, MinMaxScaler

# Load the dataset
df = pd.read_csv('/workspace/dlc-performance-predictor/data/dataset.csv')

# Encode categorical variables
le_gender = LabelEncoder()
df['Gender'] = le_gender.fit_transform(df['Gender'])

# Encode target variable
le_target = LabelEncoder()
df['Academic_Performance_Encoded'] = le_target.fit_transform(df['Academic_Performance'])

# Feature columns
feature_cols = ['Age', 'Gender', 'Entry_Qualification_Score', 'Attendance_Percentage',
                'Continuous_Assessment_Score', 'Assignment_Submission_Rate',
                'LMS_Login_Frequency', 'Study_Hours_per_Week', 'Previous_Semester_GPA']

X = df[feature_cols]
y = df['Academic_Performance_Encoded']

# Normalize features
scaler = MinMaxScaler()
X_scaled = scaler.fit_transform(X)

# Train the best model (SVM)
from sklearn.svm import SVC
model = SVC(random_state=42, kernel='rbf', probability=True)
model.fit(X_scaled, y)

# Save model and preprocessing objects
joblib.dump(model, '/workspace/dlc-performance-predictor/data/model.pkl')
joblib.dump(scaler, '/workspace/dlc-performance-predictor/data/scaler.pkl')
joblib.dump(le_gender, '/workspace/dlc-performance-predictor/data/le_gender.pkl')
joblib.dump(le_target, '/workspace/dlc-performance-predictor/data/le_target.pkl')

# Save feature order
with open('/workspace/dlc-performance-predictor/data/features.json', 'w') as f:
    json.dump(feature_cols, f)

print("Model and preprocessing objects saved successfully!")
print(f"Model accuracy: {model.score(X_scaled, y) * 100:.2f}%")