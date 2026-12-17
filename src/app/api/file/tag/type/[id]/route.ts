import { NextRequest, NextResponse } from "next/server";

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