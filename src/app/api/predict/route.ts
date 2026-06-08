import { NextResponse } from 'next/server';
import { execSync } from 'child_process';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Validate input
    const {
      age, gender, entryScore, attendance,
      caScore, assignmentRate, lmsLogin,
      studyHours, prevGPA
    } = body;

    if (!age || !gender || !entryScore || !attendance || !caScore || 
        !assignmentRate || !lmsLogin || !studyHours || !prevGPA) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Call Python prediction script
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

    return NextResponse.json(result);
  } catch (error) {
    console.error('Prediction error:', error);
    return NextResponse.json(
      { error: 'Prediction failed. Please try again.' },
      { status: 500 }
    );
  }
}