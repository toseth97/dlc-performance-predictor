import { NextResponse } from 'next/server';
import { execSync } from 'child_process';
import { connectToDatabase } from '@/lib/mongoose';
import { migrateDatasetIfNeeded } from '@/lib/migrateDataset';
import { PredictionModel } from '@/lib/models/Prediction';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      // identity fields
      name,
      matric,
      level,

      // model input features
      age,
      gender,
      entryScore,
      attendance,
      caScore,
      assignmentRate,
      lmsLogin,
      studyHours,
      prevGPA,
    } = body;

    if (!name || !matric || !level) {
      return NextResponse.json(
        { error: 'name, matric, and level are required' },
        { status: 400 }
      );
    }

    // Validate input (features)
    if (
      age === undefined ||
      !gender ||
      entryScore === undefined ||
      attendance === undefined ||
      caScore === undefined ||
      assignmentRate === undefined ||
      lmsLogin === undefined ||
      studyHours === undefined ||
      prevGPA === undefined
    ) {
      return NextResponse.json(
        { error: 'All feature fields are required' },
        { status: 400 }
      );
    }

    // Ensure DB connection + dataset is migrated
    await connectToDatabase();
    await migrateDatasetIfNeeded();

    // Call Python prediction script (SVM)
    const inputData = JSON.stringify({
      age: Number(age),
      gender,
      entryScore: Number(entryScore),
      attendance: Number(attendance),
      caScore: Number(caScore),
      assignmentRate: Number(assignmentRate),
      lmsLogin: Number(lmsLogin),
      studyHours: Number(studyHours),
      prevGPA: Number(prevGPA),
    });

    const command = `cd /workspace/dlc-performance-predictor && python3 ml_models/predict.py '${inputData.replace(/'/g, "\\'")}'`;
    const output = execSync(command, { encoding: 'utf8', timeout: 30000 });
    const result = JSON.parse(output.trim());

    // Save prediction to MongoDB via Mongoose
    await PredictionModel?.create({
      name: String(name),
      matric: String(matric),
      level: String(level),
      features: {
        age: Number(age),
        gender: String(gender),
        entryScore: Number(entryScore),
        attendance: Number(attendance),
        caScore: Number(caScore),
        assignmentRate: Number(assignmentRate),
        lmsLogin: Number(lmsLogin),
        studyHours: Number(studyHours),
        prevGPA: Number(prevGPA),
      },
      prediction: result.prediction,
      probabilities: result.probabilities,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Prediction error:', error);
    return NextResponse.json(
      { error: 'Prediction failed. Please try again.' },
      { status: 500 }
    );
  }
}


