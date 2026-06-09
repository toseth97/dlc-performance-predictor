import mongoose from 'mongoose';

const mongoUri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB_NAME || 'dlc_performance';

if (!mongoUri) {
    // Fail fast during dev; in production you may prefer lazy failure.
    console.warn('[mongoose] Missing MONGODB_URI in environment variables');
}


let cached: typeof mongoose | null = null;

export async function connectToDatabase() {
    if (cached && mongoose.connection.readyState === 1) {
        return mongoose;
    }

    if (!mongoUri) {
        throw new Error('Missing MONGODB_URI. Please set it in .env.local');
    }

    // Keep mongoose from opening multiple connections in hot-reload
    if (mongoose.connection.readyState === 1) {
        cached = mongoose;
        return mongoose;
    }

    await mongoose.connect(mongoUri, {
        dbName,
        // `maxPoolSize` is supported by mongoose for connection pooling
        maxPoolSize: 10,
    });


    cached = mongoose;
    return mongoose;
}

