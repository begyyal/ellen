import { NextRequest, NextResponse } from "next/server";
import { IdName, UType } from "xjs-common";

export async function GET(_request: NextRequest): Promise<NextResponse<IdName[]>> {
    const tags = ellen.recordStorage.selectTagTypes();
    return NextResponse.json(tags);
}
export async function POST(request: NextRequest): Promise<NextResponse> {
    const { name } = await request.json();
    if (!UType.isString(name) || !name.trim()) {
        elnc.error("the request format is invalid.", name);
        return NextResponse.json({ msg: "the request format is invalid." }, { status: 400 });
    }
    const tt = ellen.recordStorage.insertTagTypes(name);
    return NextResponse.json(tt, { status: 200 });
}