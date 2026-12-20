import { C_TagType, TagType } from "@/obj/tag-type";
import { NextRequest, NextResponse } from "next/server";
import { UType } from "xjs-common";

export async function PUT(request: NextRequest): Promise<NextResponse> {
    const tt: TagType = await request.json();
    const invalid = UType.validate(tt, C_TagType);
    if (invalid.length > 0) {
        elnc.error("the request format is invalid.", invalid);
        return NextResponse.json({ msg: "the request format is invalid." }, { status: 400 });
    }
    ellen.recordStorage.updateTagType(tt);
    return new NextResponse(null, { status: 204 });
}
export async function DELETE(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }): Promise<NextResponse> {
    const { id } = await params;
    if (Number.isNaN(id)) return NextResponse.json({ msg: "no id was found in the request." }, { status: 404 });
    try {
        ellen.recordStorage.deleteTagTypes([Number(id)]);
        return new NextResponse(null, { status: 204 });
    } catch (e) {
        elnc.error(e);
        return NextResponse.json({ error: 'failed to delete the file.' }, { status: 500 });
    }
}