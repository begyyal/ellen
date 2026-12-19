import { NextRequest, NextResponse } from "next/server";
import { IdName, UType } from "xjs-common";

export async function GET(_req: NextRequest): Promise<NextResponse<IdName[]>> {
    const types = ellen.recordStorage.selectTagTypes();
    return NextResponse.json(types);
}
export async function POST(req: NextRequest): Promise<NextResponse> {
    const { name } = await req.json();
    if (!UType.isString(name) || !name.trim()) {
        elnc.error("the request format is invalid.", name);
        return NextResponse.json({ msg: "the request format is invalid." }, { status: 400 });
    }
    const tt = ellen.recordStorage.insertTagTypes(name);
    return NextResponse.json(tt, { status: 200 });
}