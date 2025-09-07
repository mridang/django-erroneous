import { NextResponse } from 'next/server';
import { PROFILE_NAMES } from '@/lib/quality';

export async function GET() {
    return NextResponse.json(PROFILE_NAMES);
}
