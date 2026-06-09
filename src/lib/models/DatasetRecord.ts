import mongoose, { Schema, type InferSchemaType } from 'mongoose';

// Represents a single row from `data/dataset.csv`.
// We store the ML input features + the target label.
// If the CSV contains extra columns, they can be added later.
const DatasetRecordSchema = new Schema(
    {
        // features (must align with how ml_models/predict.py preprocesses)
        Age: { type: Number, required: false },
        Gender: { type: String, required: false },
        Entry_Qualification_Score: { type: Number, required: false },
        Attendance_Percentage: { type: Number, required: false },
        Continuous_Assessment_Score: { type: Number, required: false },
        Assignment_Submission_Rate: { type: Number, required: false },
        LMS_Login_Frequency: { type: Number, required: false },
        Study_Hours_per_Week: { type: Number, required: false },
        Previous_Semester_GPA: { type: Number, required: false },

        // target
        Academic_Performance: { type: String, required: true },

    },
    { timestamps: true }
);

DatasetRecordSchema.index({ Academic_Performance: 1 });

export type DatasetRecordDoc = InferSchemaType<typeof DatasetRecordSchema>;

export const DatasetRecord =
    mongoose.models.DatasetRecord ||
    mongoose.model<DatasetRecordDoc>('DatasetRecord', DatasetRecordSchema);

