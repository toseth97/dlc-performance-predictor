import { MongoClient, Db } from 'mongodb';

const mongoUri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB_NAME || 'dlc_performance';

let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;

export async function getDb(): Promise<Db> {
    if (cachedDb) return cachedDb;

    if (!mongoUri) {
        throw new Error('Missing MONGODB_URI. Please set it in .env.local');
    }

    if (!cachedClient) {
        cachedClient = new MongoClient(mongoUri, {
            maxPoolSize: 10,
        });
        await cachedClient.connect();
    }

    cachedDb = cachedClient.db(dbName);
    return cachedDb;
}

