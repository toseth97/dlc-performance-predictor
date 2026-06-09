import fs from 'fs';
import path from 'path';
import { connectToDatabase } from './mongoose';
import { DatasetRecord } from './models/DatasetRecord';

function parseCSV(content: string): string[][] {
    // Minimal CSV parsing that supports quoted fields.
    const lines = content.split(/\r?\n/).filter(Boolean);
    return lines.map((line) => {
        const row: string[] = [];
        let current = '';
        let inQuotes = false;

        for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (ch === '"') {
                const next = line[i + 1];
                if (inQuotes && next === '"') {
                    current += '"';
                    i++;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (ch === ',' && !inQuotes) {
                row.push(current);
                current = '';
            } else {
                current += ch;
            }
        }
        row.push(current);
        return row;
    });
}

function toNumberOrUndefined(v: string | undefined) {
    if (v === undefined) return undefined;
    const trimmed = v.trim();
    if (!trimmed) return undefined;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : undefined;
}

export async function migrateDatasetIfNeeded() {
    await connectToDatabase();

    const existingCount = await DatasetRecord.estimatedDocumentCount();
    if (existingCount > 0) return;

    const datasetPath = path.join(process.cwd(), 'data', 'dataset.csv');
    const content = fs.readFileSync(datasetPath, 'utf8');
    const rows = parseCSV(content);

    if (rows.length < 2) {
        throw new Error('dataset.csv has no data');
    }

    const header = rows[0];
    const dataRows = rows.slice(1);

    const idx = (col: string) => header.indexOf(col);

    const idxTarget = idx('Academic_Performance');
    if (idxTarget < 0) {
        throw new Error('dataset.csv missing Academic_Performance column');
    }

    const records = dataRows.map((r) => {
        const get = (col: string) => {
            const i = idx(col);
            if (i < 0) return undefined;
            return r[i];
        };

        return {
            Age: toNumberOrUndefined(get('Age')),
            Gender: get('Gender')?.trim() || undefined,
            Entry_Qualification_Score: toNumberOrUndefined(get('Entry_Qualification_Score')),
            Attendance_Percentage: toNumberOrUndefined(get('Attendance_Percentage')),
            Continuous_Assessment_Score: toNumberOrUndefined(get('Continuous_Assessment_Score')),
            Assignment_Submission_Rate: toNumberOrUndefined(get('Assignment_Submission_Rate')),
            LMS_Login_Frequency: toNumberOrUndefined(get('LMS_Login_Frequency')),
            Study_Hours_per_Week: toNumberOrUndefined(get('Study_Hours_per_Week')),
            Previous_Semester_GPA: toNumberOrUndefined(get('Previous_Semester_GPA')),

            Academic_Performance: (get('Academic_Performance') || '').trim(),
        };
    });

    await DatasetRecord.insertMany(records, { ordered: false });
}

