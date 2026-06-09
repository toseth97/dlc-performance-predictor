import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const PredictionSchema = new Schema(
    {
        name: { type: String, required: true },
        matric: { type: String, required: true },
        level: { type: String, required: true },

        features: {
            age: { type: Number, required: true },
            gender: { type: String, required: true },
            entryScore: { type: Number, required: true },
            attendance: { type: Number, required: true },
            caScore: { type: Number, required: true },
            assignmentRate: { type: Number, required: true },
            lmsLogin: { type: Number, required: true },
            studyHours: { type: Number, required: true },
            prevGPA: { type: Number, required: true },
        },

        prediction: { type: String, required: true },
        probabilities: { type: Schema.Types.Mixed, required: false },
    },
    { timestamps: true }
);

PredictionSchema.index({ createdAt: -1 });

export type PredictionDoc = InferSchemaType<typeof PredictionSchema>;
export const PredictionModel = (mongoose.models.Prediction as
    | mongoose.Model<PredictionDoc>
    | undefined) as mongoose.Model<PredictionDoc> | undefined;

export const Prediction =
    mongoose.models.Prediction ||
    mongoose.model<PredictionDoc>('Prediction', PredictionSchema);

