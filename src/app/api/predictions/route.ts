import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongoose';
import { PredictionModel } from '@/lib/models/Prediction';

export async function GET() {
    try {
        await connectToDatabase();

        const predictions = await PredictionModel?.find({})
            .sort({ createdAt: -1 })
            .limit(50)
            .lean();

        return NextResponse.json({ predictions: predictions ?? [] });
    } catch (error) {
        console.error('Predictions history error:', error);
        return NextResponse.json(
            { error: 'Failed to load predictions history.' },
            { status: 500 }
        );
    }
}



