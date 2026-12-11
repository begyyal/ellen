import { NextRequest, NextResponse } from 'next/server';
import { UFile } from 'xjs-node';

export async function GET(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }): Promise<NextResponse> {
    const { id } = await params;
    if (Number.isNaN(id)) return NextResponse.json({ msg: "no file was found." }, { status: 404 });
    try {
        const fileBuffer = await UFile.read([elnc.dir.storage, id.toString()]);
        const entry = ellen.recordStorage.selectFiles({ ids: [Number(id)] })?.[0];
        if (!entry) return NextResponse.json({ msg: "no file was found." }, { status: 404 });
        return new NextResponse(Buffer.from(fileBuffer), {
            headers: { 'Content-Type': entry.type },
        });
    } catch (e) {
        elnc.error(e);
        return NextResponse.json({ error: 'file not found or inaccessible.' }, { status: 404 });
    }
}
export async function DELETE(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }): Promise<NextResponse> {
    const { id } = await params;
    if (Number.isNaN(id)) return NextResponse.json({ msg: "no file was found." }, { status: 404 });
    try {
        ellen.recordStorage.deleteFiles({ ids: [Number(id)] });
        return new NextResponse(null, { status: 204 });
    } catch (e) {
        elnc.error(e);
        return NextResponse.json({ error: 'failed to delete the file.' }, { status: 500 });
    }
}
