import { FileEntry } from "@/obj/file-entry";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest): Promise<NextResponse<FileEntry[]>> {
    const params = req.nextUrl.searchParams;
    const results = ellen.recordStorage.selectFileEntries
        ({ tags: params.getAll("tags") ?? [], noTags: !!params.get("noTags") });
    return NextResponse.json(results);
}