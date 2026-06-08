import { NextResponse } from 'next/server';

// MongoDB disabled. No prediction history endpoint.
export async function GET() {
    return NextResponse.json({ error: 'Predictions history is not available (MongoDB disabled).' }, { status: 501 });
}


