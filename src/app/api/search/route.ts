
import { SearchResult } from "@/obj/search-result";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest): Promise<NextResponse<SearchResult[]>> {
    const params = req.nextUrl.searchParams;
    const results = await ellen.searchEngine
        .exe({ tags: params.getAll("tags") ?? [], noTags: !!params.get("noTags") });
    return NextResponse.json(results);
}