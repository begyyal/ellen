import { NextRequest, NextResponse } from 'next/server';
import { SearchResult } from '@/obj/search-result';
import { UType } from 'xjs-common';
import { C_FileEntry } from '@/obj/file-entry';

export async function PUT(request: NextRequest): Promise<NextResponse> {
    const entry = await request.json() as SearchResult;
    const invalid = UType.validate(entry, C_FileEntry);
    if (invalid.length > 0) {
        elnc.error("the request format is invalid.", invalid);
        return NextResponse.json({ msg: "the request format is invalid." }, { status: 400 });
    }
    ellen.recordStorage.saveFileEntry(entry);
    return new NextResponse(null, { status: 204 });
}
