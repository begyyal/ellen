import { FileEntry } from "@/obj/file-entry";
import { UFile } from "xjs-node";
import { createHash } from "node:crypto";

export class FileManager {
    constructor() { }
    async upload(entries: FileEntry[]): Promise<string[]> {
        let _entries = await this.checkHash(entries);
        const now = Date.now();
        for (const entry of _entries)
            entry.creationTime = entry.updateTime = now;
        ellen.recordStorage.beggin();
        try {
            _entries = ellen.recordStorage.insertFiles(_entries);
            const rels: { fileId: number, tagId: number }[] = [];
            for (const entry of _entries.filter(e => e.tags && e.tags.length > 0)) {
                const tags = ellen.recordStorage.insertTags(entry.tags!);
                rels.push(...tags.map(t => ({ fileId: entry.id, tagId: t.id })));
            }
            ellen.recordStorage.insertFile2tag(rels);
            for (const entry of _entries)
                await UFile.write([elnc.dir.storage, entry.id.toString()], Buffer.from(await entry.file?.arrayBuffer()!));
            ellen.recordStorage.commit();
            return _entries.map(e => e.hash);
        } catch (e) {
            elnc.error("file uploading was failed.", e);
            ellen.recordStorage.rollback();
            for (const entry of _entries)
                await UFile.rm([elnc.dir.storage, entry.id.toString()]);
            return [];
        }
    }
    async delete(ids: number[]): Promise<void> {
        const entries = ellen.recordStorage.selectFiles({ ids });
        ellen.recordStorage.deleteFileEntries({ ids });
        for (const e of entries)
            await UFile.rm([elnc.dir.storage, e.id.toString()])
    }
    private async checkHash(entries: FileEntry[]): Promise<FileEntry[]> {
        const valids = [];
        for (const entry of entries) {
            const hash = createHash("sha256").update(Buffer.from(await entry.file!.arrayBuffer())).digest("hex");
            if (entry.hash === hash) valids.push(entry);
            else elnc.warn("a calculated hash didn't match the hash calculated in the client.", entry.name, entry.hash, hash);
        }
        const dups = ellen.recordStorage.checkFileHashExistence(valids.map(e => e.hash));
        dups.forEach(h => elnc.warn("the file hash already exists.", h))
        return valids.filter(e => !dups.includes(e.hash));
    }
}