// Deprecated: native MongoDB driver has been replaced with Mongoose.
// Keep this file only to avoid breaking imports in older code.

export async function getDb() {
    throw new Error(
        'getDb() was replaced by Mongoose. Update your code to use connectToDatabase() + Mongoose models.'
    );
}


