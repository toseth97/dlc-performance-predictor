#!/usr/bin/env python3
"""
Generate detailed classification reports for Chapter 4
"""

import numpy as np
import pandas as pd
import json
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, MinMaxScaler
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.naive_bayes import GaussianNB
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score
import warnings
warnings.filterwarnings('ignore')

np.random.seed(42)

# Load dataset
df = pd.read_csv('/workspace/dlc-performance-predictor/data/dataset.csv')

# Preprocess
le_gender = LabelEncoder()
df['Gender'] = le_gender.fit_transform(df['Gender'])
le_target = LabelEncoder()
df['Academic_Performance_Encoded'] = le_target.fit_transform(df['Academic_Performance'])

feature_cols = ['Age', 'Gender', 'Entry_Qualification_Score', 'Attendance_Percentage',
                'Continuous_Assessment_Score', 'Assignment_Submission_Rate',
                'LMS_Login_Frequency', 'Study_Hours_per_Week', 'Previous_Semester_GPA']

X = df[feature_cols]
y = df['Academic_Performance_Encoded']

scaler = MinMaxScaler()
X_scaled = scaler.fit_transform(X)
X_scaled = pd.DataFrame(X_scaled, columns=feature_cols)

X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2, random_state=42, stratify=y)

# Detailed classification reports
models = {
    'Decision Tree': DecisionTreeClassifier(random_state=42, max_depth=10),
    'Random Forest': RandomForestClassifier(random_state=42, n_estimators=100),
    'SVM': SVC(random_state=42, kernel='rbf'),
    'Naive Bayes': GaussianNB()
}

print("=" * 80)
print("DETAILED CLASSIFICATION REPORTS FOR CHAPTER 4")
print("=" * 80)

print(f"\nDataset: {len(df)} total | {X_train.shape[0]} training | {X_test.shape[0]} testing")
print(f"Classes: {list(le_target.classes_)}")
print(f"Class mapping: {dict(zip(range(len(le_target.classes_)), le_target.classes_))}")

# Class distribution in train/test
print(f"\nTraining set class distribution:")
for cls in range(len(le_target.classes_)):
    count = sum(y_train == cls)
    print(f"  {le_target.classes_[cls]}: {count}")

print(f"\nTesting set class distribution:")
for cls in range(len(le_target.classes_)):
    count = sum(y_test == cls)
    print(f"  {le_target.classes_[cls]}: {count}")

for name, model in models.items():
    print(f"\n{'='*60}")
    print(f"MODEL: {name}")
    print(f"{'='*60}")
    
    model.fit(X_train, y_train)
    y_pred = model.predict(X_test)
    
    print(f"\nOverall Accuracy: {accuracy_score(y_test, y_pred)*100:.2f}%")
    print(f"\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=le_target.classes_, zero_division=0))
    
    print(f"Confusion Matrix:")
    cm = confusion_matrix(y_test, y_pred)
    print(cm)
    
    # Per-class accuracy
    for i, cls in enumerate(le_target.classes_):
        cls_total = sum(y_test == i)
        cls_correct = cm[i][i]
        cls_accuracy = (cls_correct / cls_total * 100) if cls_total > 0 else 0
        print(f"  {cls}: {cls_correct}/{cls_total} correct = {cls_accuracy:.1f}% accuracy")

# Correlation analysis
print(f"\n{'='*60}")
print("CORRELATION ANALYSIS")
print(f"{'='*60}")

df_original = pd.read_csv('/workspace/dlc-performance-predictor/data/dataset.csv')
df_corr = df_original.copy()
le_g = LabelEncoder()
df_corr['Gender'] = le_g.fit_transform(df_corr['Gender'])
le_t = LabelEncoder()
df_corr['Performance_Encoded'] = le_t.fit_transform(df_corr['Academic_Performance'])

corr_with_target = df_corr[feature_cols + ['Performance_Encoded']].corr()['Performance_Encoded'].drop('Performance_Encoded').sort_values(ascending=False)
print("\nCorrelation with Academic Performance:")
for feat, corr in corr_with_target.items():
    print(f"  {feat}: {corr:.4f}")

print("\nDone!")