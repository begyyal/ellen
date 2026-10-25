import { NextRequest, NextResponse } from "next/server";

export async function GET(_request: NextRequest): Promise<NextResponse<string[]>> {
    const tags = ellen.recordStorage.selectTags();
    return NextResponse.json(tags.map(t => t.name));
}