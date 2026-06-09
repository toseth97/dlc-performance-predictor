import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongoose';
import { migrateDatasetIfNeeded } from '@/lib/migrateDataset';
import { DatasetRecord } from '@/lib/models/DatasetRecord';

export async function GET() {
    try {
        await connectToDatabase();
        await migrateDatasetIfNeeded();

        const total_samples = await DatasetRecord.estimatedDocumentCount();

        const grouped = await DatasetRecord.aggregate([
            {
                $group: {
                    _id: '$Academic_Performance',
                    count: { $sum: 1 },
                },
            },
            { $sort: { count: -1 } },
        ]);

        const class_distribution: Record<string, number> = {};
        for (const g of grouped) {
            const key = String(g._id ?? '');
            if (!key) continue;
            class_distribution[key] = g.count;
        }

        const features = [
            'Age',
            'Gender',
            'Entry_Qualification_Score',
            'Attendance_Percentage',
            'Continuous_Assessment_Score',
            'Assignment_Submission_Rate',
            'LMS_Login_Frequency',
            'Study_Hours_per_Week',
            'Previous_Semester_GPA',
        ];

        return NextResponse.json({
            total_samples,
            class_distribution,
            features,
            academic_performance_column: 'Academic_Performance',
            // keep compatibility with existing UI typing
            training_samples: null,
            testing_samples: null,
        });

    } catch (error) {
        console.error('dataset-metadata error:', error);
        return NextResponse.json(
            { error: 'Failed to compute dataset metadata from DB' },
            { status: 500 }
        );
    }
}

