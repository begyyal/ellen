import { FileEntry } from "@/obj/file-entry";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest): Promise<NextResponse<FileEntry[]>> {
    const params = req.nextUrl.searchParams;
    const results = ellen.recordStorage.selectFileEntries({
        tagIds: (params.getAll("tags") ?? []).map(t => Number(t)).filter(t => !Number.isNaN(t)),
        noTags: !!params.get("noTags")
    });
    return NextResponse.json(results);
}