import { NextRequest, NextResponse } from 'next/server';
import { FileEntry } from '@/obj/file-entry';
import { UType } from 'xjs-common';

export async function POST(request: NextRequest): Promise<NextResponse> {
    const formData = await request.formData();
    const metaStr = formData.get("metadata");
    if (!UType.isString(metaStr))
        return NextResponse.json({ msg: "the request form is invalid." }, { status: 400 });
    const meta: Record<string, FileEntry> = JSON.parse(metaStr);
    const requestIds = Object.keys(meta);
    let entries: FileEntry[] = [];
    for (const id of requestIds) {
        const file = formData.get(`file-${id}`);
        if (!file || !(file instanceof File)) {
            elnc.warn(`it received a file entry ${id}, but no file was found.`);
            continue;
        }
        const entry = meta[id];
        entry.file = file;
        entries.push(entry);
    }
    const uploadedIds = await ellen.fileManager.upload(entries);
    return NextResponse.json({ skipped: requestIds.filter(id => !uploadedIds.includes(id)) });
}
