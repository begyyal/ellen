import { NextRequest, NextResponse } from 'next/server';
import { Type, UArray, UType } from 'xjs-common';

export async function POST(request: NextRequest): Promise<NextResponse> {
    const reqHashes = await request.json();
    if (!UType.isArray(reqHashes, Type.string))
        return NextResponse.json({ msg: "the request form is invalid." }, { status: 400 });
    return NextResponse.json(ellen.recordStorage.checkFileHashExistence(reqHashes));
}
