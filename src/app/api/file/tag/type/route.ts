import { C_TagType, TagType } from "@/obj/tag-type";
import { NextRequest, NextResponse } from "next/server";
import { UType } from "xjs-common";

export async function GET(_req: NextRequest): Promise<NextResponse<TagType[]>> {
    const types = ellen.recordStorage.selectTagTypes();
    return NextResponse.json(types);
}
export async function POST(req: NextRequest): Promise<NextResponse> {
    const payload = await req.json();
    const invalids = UType.validate(payload, C_TagType, ["id"]);
    if (invalids.length > 0) {
        elnc.error("the request format is invalid.", invalids);
        return NextResponse.json({ msg: "the request format is invalid." }, { status: 400 });
    }
    const tt = ellen.recordStorage.insertTagTypes(payload);
    return NextResponse.json(tt, { status: 200 });
}