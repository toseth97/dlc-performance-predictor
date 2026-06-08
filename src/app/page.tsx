'use client';

import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface ModelResults {
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
}

interface ResultsData {
  models: {
    'Decision Tree': ModelResults;
    'Random Forest': ModelResults;
    'Support Vector Machine': ModelResults;
    'Naive Bayes': ModelResults;
  };
  feature_importance: Array<{ Feature: string; Importance: number }>;
  class_distribution: Record<string, number>;
  dataset_info: {
    total_samples: number;
    training_samples: number;
    testing_samples: number;
    features: string[];
  };
}

export default function Home() {
  const [results, setResults] = useState<ResultsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'models' | 'features' | 'prediction'>('overview');

  useEffect(() => {
    const load = async () => {
      try {
        const [resultsData, datasetMeta] = await Promise.all([
          fetch('/api/results').then((r) => r.json()),
          fetch('/api/dataset-metadata').then((r) => r.json()),
        ]);

        setResults({
          ...resultsData,
          dataset_info: {
            ...resultsData.dataset_info,
            total_samples: datasetMeta.total_samples,
            training_samples: resultsData.dataset_info.training_samples,
            testing_samples: resultsData.dataset_info.testing_samples,
            features: datasetMeta.features,
          },
          class_distribution: datasetMeta.class_distribution,
        });
      } catch (err) {
        console.error('Error loading dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const COLORS = ['#e74c3c', '#f39c12', '#27ae60', '#3498db'];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading ML Results...</p>
        </div>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <p className="text-red-600 text-lg">Error loading results. Please ensure the ML models have been trained.</p>
      </div>
    );
  }

  const modelComparisonData = Object.entries(results.models).map(([name, metrics]) => ({
    name: name.length > 15 ? name.split(' ').map((w, i) => i === 0 ? w : '\n' + w).join(' ') : name,
    Accuracy: metrics.accuracy,
    Precision: metrics.precision,
    Recall: metrics.recall,
    'F1-Score': metrics.f1_score,
  }));

  const classDistributionData = Object.entries(results.class_distribution).map(([name, value]) => ({
    name,
    value,
  }));

  const featureImportanceData = results.feature_importance.slice(0, 9).map(item => ({
    name: item.Feature.replace(/_/g, ' '),
    importance: parseFloat((item.Importance * 100).toFixed(2)),
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <img
              src="/ui_logo.png"
              alt="UI Logo"
              className="w-12 h-12 object-contain"
            />
            <h1 className="text-3xl font-bold text-gray-800">
              DLC Student Performance Prediction System
            </h1>
          </div>
          <p className="text-gray-600 mt-2">
            Machine Learning-Based Academic Performance Forecasting for Distance Learning Centre Students
          </p>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 mt-6">
        <div className="bg-white rounded-lg shadow-md p-2 flex space-x-2">
          {(['overview', 'models', 'features', 'prediction'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 px-4 rounded-md font-medium transition-all ${
                activeTab === tab
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Dataset Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-gray-500 text-sm font-medium">Total Samples</h3>
                <p className="text-3xl font-bold text-indigo-600 mt-2">{results.dataset_info.total_samples}</p>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-gray-500 text-sm font-medium">Training Samples</h3>
                <p className="text-3xl font-bold text-green-600 mt-2">{results.dataset_info.training_samples}</p>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-gray-500 text-sm font-medium">Testing Samples</h3>
                <p className="text-3xl font-bold text-orange-600 mt-2">{results.dataset_info.testing_samples}</p>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-gray-500 text-sm font-medium">Features</h3>
                <p className="text-3xl font-bold text-purple-600 mt-2">{results.dataset_info.features.length}</p>
              </div>
            </div>

            {/* Class Distribution */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Class Distribution</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={classDistributionData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(1)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {classDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-3">
                  {classDistributionData.map((item, index) => (
                    <div key={item.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <div
                          className="w-4 h-4 rounded mr-3"
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        ></div>
                        <span className="font-medium text-gray-700">{item.name}</span>
                      </div>
                      <span className="text-lg font-bold text-gray-800">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Best Model Highlight */}
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg shadow-md p-6 text-white">
              <h2 className="text-xl font-bold mb-2">Best Performing Model</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-indigo-100 text-sm">Algorithm</p>
                  <p className="text-2xl font-bold">Support Vector Machine</p>
                </div>
                <div>
                  <p className="text-indigo-100 text-sm">Accuracy</p>
                  <p className="text-2xl font-bold">{results.models['Support Vector Machine'].accuracy}%</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'models' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Model Performance Comparison</h2>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={modelComparisonData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[60, 100]} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Accuracy" fill="#3b82f6" name="Accuracy" />
                  <Bar dataKey="Precision" fill="#10b981" name="Precision" />
                  <Bar dataKey="Recall" fill="#f59e0b" name="Recall" />
                  <Bar dataKey="F1-Score" fill="#8b5cf6" name="F1-Score" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.entries(results.models).map(([name, metrics]) => (
                <div key={name} className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">{name}</h3>
                  <div className="space-y-3">
                    {[
                      { label: 'Accuracy', value: metrics.accuracy, color: 'text-blue-600' },
                      { label: 'Precision', value: metrics.precision, color: 'text-green-600' },
                      { label: 'Recall', value: metrics.recall, color: 'text-orange-600' },
                      { label: 'F1-Score', value: metrics.f1_score, color: 'text-purple-600' },
                    ].map(m => (
                      <div key={m.label} className="flex justify-between items-center">
                        <span className="text-gray-600">{m.label}</span>
                        <span className={`text-xl font-bold ${m.color}`}>{m.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'features' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Feature Importance Analysis</h2>
              <p className="text-gray-600 mb-4">
                Based on Random Forest algorithm - features are ranked by their contribution to prediction accuracy.
              </p>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={featureImportanceData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" domain={[0, 25]} />
                  <YAxis dataKey="name" type="category" width={180} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="importance" fill="#6366f1" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Feature Descriptions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.dataset_info.features.map((feature) => {
                  const descriptions: Record<string, string> = {
                    Age: 'Student age in years',
                    Gender: 'Student gender (Male/Female)',
                    Entry_Qualification_Score: 'Score from qualifying examination',
                    Attendance_Percentage: 'Percentage of lectures attended',
                    Continuous_Assessment_Score: 'Score from continuous assessments',
                    Assignment_Submission_Rate: 'Percentage of assignments submitted on time',
                    LMS_Login_Frequency: 'Number of LMS logins per semester',
                    Study_Hours_per_Week: 'Average weekly study hours',
                    Previous_Semester_GPA: 'GPA from previous semester',
                  };
                  return (
                    <div key={feature} className="p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-semibold text-gray-800">{feature.replace(/_/g, ' ')}</h4>
                      <p className="text-sm text-gray-600 mt-1">{descriptions[feature] || ''}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'prediction' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Make a Prediction</h2>
              <p className="text-gray-600 mb-6">
                Enter student details below to predict their programming performance using the trained SVM model.
              </p>
              <PredictionForm />
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-white border-t mt-12 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-600">
          <p>DLC Student Performance Prediction System | Final Year Project</p>
          <p className="text-sm mt-1">Lawal Tobiloba Samuel (E045470) | Computer Science Department</p>
        </div>
      </footer>
    </div>
  );
}

function PredictionForm() {
  const [formData, setFormData] = useState({
    name: '',
    matric: '',
    level: '200',

    age: 22,
    gender: 'Male',
    entryScore: 70,
    attendance: 80,
    caScore: 75,
    assignmentRate: 85,
    lmsLogin: 50,
    studyHours: 10,
    prevGPA: 3.5,
  });
  const [prediction, setPrediction] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setPrediction(null);

    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      setPrediction(data.prediction);
    } catch (error) {
      console.error('Prediction error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Student Identity */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Student Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Matric Number</label>
          <input
            type="text"
            value={formData.matric}
            onChange={(e) => setFormData({ ...formData, matric: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Level</label>
          <select
            value={formData.level}
            onChange={(e) => setFormData({ ...formData, level: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="100">100</option>
            <option value="200">200</option>
            <option value="300">300</option>
            <option value="400">400</option>
          </select>
        </div>

        {/* Feature Inputs */}
        {[
          { label: 'Age', key: 'age', type: 'number', min: 18, max: 50 },
          { label: 'Entry Qualification Score (50-95)', key: 'entryScore', type: 'number', min: 50, max: 95 },
          { label: 'Attendance Percentage (40-100)', key: 'attendance', type: 'number', min: 40, max: 100 },
          { label: 'Continuous Assessment Score (30-95)', key: 'caScore', type: 'number', min: 30, max: 95 },
          { label: 'Assignment Submission Rate (30-100)', key: 'assignmentRate', type: 'number', min: 30, max: 100 },
          { label: 'LMS Login Frequency (5-100)', key: 'lmsLogin', type: 'number', min: 5, max: 100 },
          { label: 'Study Hours per Week (2-25)', key: 'studyHours', type: 'number', min: 2, max: 25 },
          { label: 'Previous Semester GPA (1.5-5.0)', key: 'prevGPA', type: 'number', min: 1.5, max: 5.0, step: 0.1 },
        ].map((field) => (
          <div key={field.key}>
            <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
            <input
              type={field.type}
              min={field.min}
              max={field.max}
              step={field.key === 'prevGPA' ? 0.1 : undefined}
              value={String((formData as Record<string, unknown>)[field.key])}
              onChange={(e) => {
                const raw = e.target.value;
                const parsed = field.key === 'prevGPA' ? parseFloat(raw) : parseInt(raw, 10);
                const safe = Number.isNaN(parsed) ? 0 : parsed;
                setFormData({
                  ...formData,
                  [field.key]: safe,
                });
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
        ))}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
          <select
            value={formData.gender}
            onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-indigo-600 text-white py-3 px-4 rounded-md font-medium hover:bg-indigo-700 transition-colors disabled:bg-gray-400"
      >
        {loading ? 'Predicting...' : 'Predict Performance'}
      </button>

      {prediction && (
        <div className="mt-6 p-6 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg text-white">
          <h3 className="text-lg font-bold mb-2">Prediction Result</h3>
          <p className="text-3xl font-bold">{prediction}</p>
        </div>
      )}
    </form>
  );
}