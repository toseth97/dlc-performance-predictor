#!/usr/bin/env python3
"""
ML Model Training for DLC Student Performance Prediction
Generates simulated dataset, trains 4 models, and saves results for Chapter 4
"""

import numpy as np
import pandas as pd
import json
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, MinMaxScaler
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.naive_bayes import GaussianNB
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, classification_report, confusion_matrix
import warnings
warnings.filterwarnings('ignore')

# Set random seed for reproducibility
np.random.seed(42)

print("=" * 60)
print("DLC Student Performance Prediction - ML Model Training")
print("=" * 60)

# ─────────────────────────────────────────────
# 1. Generate Simulated Dataset
# ─────────────────────────────────────────────
print("\n[1] Generating simulated dataset...")

n_samples = 500

# Generate features based on realistic distributions
data = {
    'Age': np.random.randint(18, 45, n_samples),
    'Gender': np.random.choice(['Male', 'Female'], n_samples),
    'Entry_Qualification_Score': np.random.uniform(50, 95, n_samples),
    'Attendance_Percentage': np.random.uniform(40, 100, n_samples),
    'Continuous_Assessment_Score': np.random.uniform(30, 95, n_samples),
    'Assignment_Submission_Rate': np.random.uniform(30, 100, n_samples),
    'LMS_Login_Frequency': np.random.randint(5, 100, n_samples),
    'Study_Hours_per_Week': np.random.uniform(2, 25, n_samples),
    'Previous_Semester_GPA': np.random.uniform(1.5, 5.0, n_samples),
}

df = pd.DataFrame(data)

# Generate target variable based on feature patterns
# Higher scores in academic and engagement factors lead to better performance
performance_score = (
    df['Entry_Qualification_Score'] * 0.15 +
    df['Attendance_Percentage'] * 0.15 +
    df['Continuous_Assessment_Score'] * 0.20 +
    df['Assignment_Submission_Rate'] * 0.10 +
    df['LMS_Login_Frequency'] * 0.10 +
    df['Study_Hours_per_Week'] * 0.15 +
    df['Previous_Semester_GPA'] * 20 * 0.15
)

# Add some random noise
performance_score += np.random.normal(0, 5, n_samples)

# Classify into performance categories
def classify_performance(score):
    if score < 55:
        return 'Low Performance'
    elif score < 75:
        return 'Average Performance'
    else:
        return 'High Performance'

df['Academic_Performance'] = performance_score.apply(classify_performance)

print(f"Dataset generated with {n_samples} samples")
print(f"Class distribution:\n{df['Academic_Performance'].value_counts()}")

# Save raw dataset
df.to_csv('/workspace/dlc-performance-predictor/data/dataset.csv', index=False)
print("Dataset saved to data/dataset.csv")

# ─────────────────────────────────────────────
# 2. Data Preprocessing
# ─────────────────────────────────────────────
print("\n[2] Preprocessing data...")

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
X_scaled = pd.DataFrame(X_scaled, columns=feature_cols)

# Split data
X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2, random_state=42, stratify=y)

print(f"Training set: {X_train.shape[0]} samples")
print(f"Testing set: {X_test.shape[0]} samples")

# ─────────────────────────────────────────────
# 3. Train Models
# ─────────────────────────────────────────────
print("\n[3] Training machine learning models...")

models = {
    'Decision Tree': DecisionTreeClassifier(random_state=42, max_depth=10),
    'Random Forest': RandomForestClassifier(random_state=42, n_estimators=100),
    'Support Vector Machine': SVC(random_state=42, kernel='rbf', probability=True),
    'Naive Bayes': GaussianNB()
}

results = {}
confusion_matrices = {}

for name, model in models.items():
    print(f"  Training {name}...")
    model.fit(X_train, y_train)
    y_pred = model.predict(X_test)
    
    # Calculate metrics
    accuracy = accuracy_score(y_test, y_pred)
    precision = precision_score(y_test, y_pred, average='weighted')
    recall = recall_score(y_test, y_pred, average='weighted')
    f1 = f1_score(y_test, y_pred, average='weighted')
    
    results[name] = {
        'accuracy': round(accuracy * 100, 2),
        'precision': round(precision * 100, 2),
        'recall': round(recall * 100, 2),
        'f1_score': round(f1 * 100, 2)
    }
    
    # Confusion matrix
    cm = confusion_matrix(y_test, y_pred)
    confusion_matrices[name] = cm.tolist()
    
    print(f"    Accuracy: {accuracy*100:.2f}% | F1-Score: {f1*100:.2f}%")

# ─────────────────────────────────────────────
# 4. Feature Importance Analysis
# ─────────────────────────────────────────────
print("\n[4] Analyzing feature importance...")

# Get feature importance from Random Forest
rf_model = models['Random Forest']
feature_importance = rf_model.feature_importances_

feature_importance_df = pd.DataFrame({
    'Feature': feature_cols,
    'Importance': feature_importance
}).sort_values('Importance', ascending=False)

print("Feature Importance (Random Forest):")
for idx, row in feature_importance_df.iterrows():
    print(f"  {row['Feature']}: {row['Importance']:.4f}")

# ─────────────────────────────────────────────
# 5. Generate Visualizations
# ─────────────────────────────────────────────
print("\n[5] Generating visualizations...")

# Set style
plt.style.use('seaborn-v0_8-whitegrid')

# Figure 1: Class Distribution
fig1, ax1 = plt.subplots(figsize=(10, 6))
class_counts = df['Academic_Performance'].value_counts()
colors = ['#e74c3c', '#f39c12', '#27ae60']
bars = ax1.bar(class_counts.index, class_counts.values, color=colors)
ax1.set_xlabel('Performance Category', fontsize=12, fontweight='bold')
ax1.set_ylabel('Number of Students', fontsize=12, fontweight='bold')
ax1.set_title('Distribution of Academic Performance Categories', fontsize=14, fontweight='bold')
ax1.grid(axis='y', alpha=0.3)
for bar in bars:
    height = bar.get_height()
    ax1.text(bar.get_x() + bar.get_width()/2., height,
             f'{int(height)}',
             ha='center', va='bottom', fontsize=11, fontweight='bold')
plt.tight_layout()
plt.savefig('/workspace/dlc-performance-predictor/data/class_distribution.png', dpi=300, bbox_inches='tight')
print("  Saved: class_distribution.png")

# Figure 2: Model Performance Comparison
fig2, ax2 = plt.subplots(figsize=(12, 6))
metrics = ['accuracy', 'precision', 'recall', 'f1_score']
x = np.arange(len(models))
width = 0.2

for i, metric in enumerate(metrics):
    values = [results[model][metric] for model in models.keys()]
    offset = (i - 1.5) * width
    bars = ax2.bar(x + offset, values, width, label=metric.capitalize())

ax2.set_xlabel('Machine Learning Algorithm', fontsize=12, fontweight='bold')
ax2.set_ylabel('Performance Score (%)', fontsize=12, fontweight='bold')
ax2.set_title('Model Performance Comparison', fontsize=14, fontweight='bold')
ax2.set_xticks(x)
ax2.set_xticklabels(models.keys(), fontsize=11)
ax2.legend(loc='upper left', fontsize=10)
ax2.set_ylim([60, 100])
ax2.grid(axis='y', alpha=0.3)

# Add value labels on bars
for bars_group in ax2.containers:
    ax2.bar_label(bars_group, fmt='%.1f', fontsize=9)

plt.tight_layout()
plt.savefig('/workspace/dlc-performance-predictor/data/model_comparison.png', dpi=300, bbox_inches='tight')
print("  Saved: model_comparison.png")

# Figure 3: Feature Importance
fig3, ax3 = plt.subplots(figsize=(10, 6))
colors_importance = plt.cm.viridis(np.linspace(0.7, 0.3, len(feature_importance_df)))
bars = ax3.barh(feature_importance_df['Feature'], feature_importance_df['Importance'], color=colors_importance)
ax3.set_xlabel('Importance Score', fontsize=12, fontweight='bold')
ax3.set_ylabel('Feature', fontsize=12, fontweight='bold')
ax3.set_title('Feature Importance Analysis (Random Forest)', fontsize=14, fontweight='bold')
ax3.grid(axis='x', alpha=0.3)
for i, bar in enumerate(bars):
    width = bar.get_width()
    ax3.text(width + 0.005, bar.get_y() + bar.get_height()/2.,
             f'{width:.3f}',
             ha='left', va='center', fontsize=10)
plt.tight_layout()
plt.savefig('/workspace/dlc-performance-predictor/data/feature_importance.png', dpi=300, bbox_inches='tight')
print("  Saved: feature_importance.png")

# Figure 4: Confusion Matrix for Best Model (Random Forest)
fig4, ax4 = plt.subplots(figsize=(8, 6))
cm_rf = np.array(confusion_matrices['Random Forest'])
class_names = ['Low', 'Average', 'High']
sns.heatmap(cm_rf, annot=True, fmt='d', cmap='Blues', cbar_kws={'label': 'Count'},
            xticklabels=class_names, yticklabels=class_names, ax=ax4)
ax4.set_xlabel('Predicted Class', fontsize=12, fontweight='bold')
ax4.set_ylabel('Actual Class', fontsize=12, fontweight='bold')
ax4.set_title('Confusion Matrix - Random Forest Model', fontsize=14, fontweight='bold')
plt.tight_layout()
plt.savefig('/workspace/dlc-performance-predictor/data/confusion_matrix.png', dpi=300, bbox_inches='tight')
print("  Saved: confusion_matrix.png")

# ─────────────────────────────────────────────
# 6. Save Results for Web App
# ─────────────────────────────────────────────
print("\n[6] Saving results for web application...")

# Save model results
with open('/workspace/dlc-performance-predictor/data/results.json', 'w') as f:
    json.dump({
        'models': results,
        'feature_importance': feature_importance_df.to_dict('records'),
        'class_distribution': class_counts.to_dict(),
        'dataset_info': {
            'total_samples': n_samples,
            'training_samples': X_train.shape[0],
            'testing_samples': X_test.shape[0],
            'features': feature_cols
        }
    }, f, indent=2)

print("  Saved: results.json")

# Save sample predictions for demo
sample_students = X_test[:10].values.tolist()
sample_predictions = {}
for name, model in models.items():
    sample_predictions[name] = model.predict(X_test[:10]).tolist()

with open('/workspace/dlc-performance-predictor/data/sample_predictions.json', 'w') as f:
    json.dump({
        'samples': sample_students,
        'predictions': sample_predictions,
        'feature_names': feature_cols,
        'class_names': le_target.classes_.tolist()
    }, f, indent=2)

print("  Saved: sample_predictions.json")

# ─────────────────────────────────────────────
# 7. Summary Statistics
# ─────────────────────────────────────────────
print("\n" + "=" * 60)
print("TRAINING SUMMARY")
print("=" * 60)
print(f"\nDataset Statistics:")
print(f"  Total samples: {n_samples}")
print(f"  Features: {len(feature_cols)}")
print(f"  Classes: {len(le_target.classes_)}")
print(f"\nClass Distribution:")
for cls, count in class_counts.items():
    pct = (count / n_samples) * 100
    print(f"  {cls}: {count} ({pct:.1f}%)")

print(f"\nModel Performance Rankings:")
sorted_models = sorted(results.items(), key=lambda x: x[1]['accuracy'], reverse=True)
for i, (name, metrics) in enumerate(sorted_models, 1):
    print(f"  {i}. {name}: {metrics['accuracy']}% accuracy, {metrics['f1_score']}% F1-Score")

print(f"\nTop 3 Most Important Features:")
for idx, row in feature_importance_df.head(3).iterrows():
    print(f"  {row['Feature']}: {row['Importance']:.4f}")

print("\n" + "=" * 60)
print("Training completed successfully!")
print("=" * 60)