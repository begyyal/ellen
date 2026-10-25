import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(request: NextRequest): Promise<NextResponse> {
    const { searchParams } = new URL(request.url);
    const filePath = searchParams.get("path"); // Expecting full absolute local path
    if (!filePath) return NextResponse.json({ error: "path is required." }, { status: 400 });
    try {
        // Read the file from your external absolute path
        const fileBuffer = fs.readFileSync(filePath);
        // Determine the content type automatically (simple extension check)
        const ext = path.extname(filePath).toLowerCase();
        const contentType = ext === '.png' ? 'image/png' : ext === '.gif' ? 'image/gif' : 'image/jpeg';
        return new NextResponse(fileBuffer, {
            headers: { 'Content-Type': contentType },
        });
    } catch (e) {
        elnc.error(e);
        return NextResponse.json({ error: 'file not found or inaccessible.' }, { status: 404 });
    }
}
