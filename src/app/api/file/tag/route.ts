import { FileTag } from "@/obj/file-tag";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest): Promise<NextResponse<FileTag[]>> {
    const params = req.nextUrl.searchParams;
    const typeId = Number(params.get("typeId")), prefix = params.get("prefix");
    const tags = ellen.recordStorage.selectTags
        ({ typeId: Number.isNaN(typeId) ? undefined : typeId, prefix: prefix ? prefix : undefined });
    return NextResponse.json(tags);
}