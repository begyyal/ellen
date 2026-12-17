import { DatabaseSync } from "node:sqlite";
import { joinPath, UFile } from "xjs-node";
import { FileEntry } from "@/obj/file-entry";
import { Array2, IdName } from "xjs-common";
import { FileTag } from "@/obj/file-tag";

export class RecordStorage {
    private constructor(
        private readonly _db: DatabaseSync) { }
    static async newi(): Promise<RecordStorage> {
        const dbPath = joinPath(elnc.dir.data, "main.db");
        const alreadyExists = UFile.exists(dbPath);
        const db = new DatabaseSync(dbPath);
        // todo: migration...
        if (!alreadyExists) db.exec(await UFile.read([elnc.dir.config, "schema.sql"], "utf-8"));
        return new this(db);
    }
    beggin(): void {
        this._db.exec("begin immediate;");
    }
    commit(): void {
        this._db.exec("commit;");
    }
    rollback(): void {
        this._db.exec("rollback;");
    }
    insertFiles(entries: FileEntry[]): FileEntry[] {
        if (entries.length === 0) return [];
        const q = `insert into files(name, hash, type, creationTime, updateTime) values${entries.map(_ => "(?, ?, ?, ?, ?)").join(",")} returning id,name;`;
        const stmt = this._db.prepare(q);
        const results = stmt.all(...entries.flatMap(e => [e.name, e.hash, e.type, e.creationTime!, e.updateTime!])) as IdName[];
        const name2id = Array2.map(results, e => e.name, { accumulate: false });
        entries.forEach(e => e.id = name2id.get(e.name)?.id!);
        return entries;
    }
    selectFiles({ ids = [] }: { ids: number[] }): Omit<FileEntry, "tags">[] {
        if (ids.length === 0) return [];
        const q = `select * from files where ${this.generateWhereIn("id", ids)};`;
        return this._db.prepare(q).all(...ids) as any as Omit<FileEntry, "tags">[];
    }
    deleteFileEntries({ ids = [] }: { ids: number[] }): void {
        if (ids.length === 0) return;
        this.beggin();
        try {
            // no need to delete relations due to "on delete cascade" constraint.
            let q = `delete from files where ${this.generateWhereIn("id", ids)};`;
            this._db.prepare(q).all(...ids);
            this.deleteUnusedTags();
            this.commit();
        } catch (e) {
            this.rollback();
            throw e;
        }
    }
    selectFileEntries({ tags = [], noTags }: { tags?: string[], noTags?: boolean }): FileEntry[] {
        const selectAll = !noTags && tags.length === 0;
        let qWhere = "";
        if (!selectAll) qWhere = `where ${noTags
            ? `t.id is null`
            : `f.id in (select file_id from file2tag left join tags as t on t.id = tag_id where ${this.generateWhereIn("t.name", tags)})`}`;
        const q = `
            select f.*, json_group_array(t.name) as tags
            from files as f 
            left join file2tag as ft on f.id = ft.file_id 
            left join tags as t on t.id = ft.tag_id
            ${qWhere} group by f.id;`;
        return this._db.prepare(q).all(...(noTags ? [] : tags))
            .map(r => ({ ...r, tags: (JSON.parse(r.tags as string) as string[])?.filter(t => t) })) as FileEntry[];
    }
    saveFileEntry(entry: FileEntry): void {
        this.beggin();
        try {
            let q = `update files 
                set name = '${entry.name}',
                    type = '${entry.type}',
                    ${entry.creationTime ? `creationTime = ${entry.creationTime},` : ""}
                    ${entry.updateTime ? `updateTime = ${entry.updateTime},` : ""}
                    hash = '${entry.hash}'
                where id = ${entry.id};`;
            this._db.exec(q);
            if (entry.tags && entry.tags.filter(t => t?.trim()).length > 0) {
                const tagname2id = Array2.map(this.insertTags(entry.tags), e => e.name, { accumulate: false });
                q = `delete from file2tag where file_id = ${entry.id};`
                this._db.exec(q);
                q = `insert into file2tag (file_id, tag_id) values${entry.tags.map(t => `(${entry.id},${tagname2id.get(t)!.id})`).join(",")};`
                this._db.exec(q);
            }
            this.commit();
        } catch (e) {
            this.rollback();
            throw e;
        }
    }
    checkFileHashExistence(hashes: string[]): string[] {
        if (hashes.length === 0) return [];
        return this._db.prepare(`select hash from files where ${this.generateWhereIn("hash", hashes)};`).all(...hashes).map(e => e.hash as string);
    }
    insertTags(names: string[]): FileTag[] {
        const _names = names.filter(n => n?.trim());
        if (_names.length === 0) return [];
        this._db.prepare(`insert into tags(name) values${_names.map(_ => "(?)").join(",")} on conflict do nothing;`).run(..._names);
        const stmt = this._db.prepare(`select id,name from tags where ${this.generateWhereIn("name", _names)};`);
        return stmt.all(..._names) as any as FileTag[];
    }
    selectTags(ids?: number[]): FileTag[] {
        const qWhere = ids ? `where ${this.generateWhereIn("id", ids)}` : "";
        const q = `select * from tags ${qWhere};`;
        return this._db.prepare(q).all(...(ids ?? []).map(id => id.toString())) as any as FileTag[];
    }
    deleteUnusedTags(): void {
        const q = `delete from tags where not exists (select 1 from file2tag as ft where ft.tag_id = id);`;
        this._db.exec(q);
    }
    insertFile2tag(rels: { fileId: number, tagId: number }[]): void {
        if (rels.length === 0) return;
        this._db.prepare(`insert into file2tag(file_id, tag_id) values${rels.map(_ => "(?, ?)").join(",")};`).run(...rels.flatMap(r => [r.fileId, r.tagId]));
    }
    selectTagTypes(): IdName[] {
        return this._db.prepare("select * from tag_types;").all() as IdName[];
    }
    deleteTagTypes(ids: number[] = []): void {
        if (ids.length === 0) return;
        this._db.prepare(`delete from tag_types where ${this.generateWhereIn("id", ids)};`).all(...ids);
    }
    insertTagTypes(type: string): IdName {
        const ret = this._db.prepare(`insert into tag_types(name) values('${type}') returning id,name;`).all() as IdName[];
        return ret[0];
    }
    private generateWhereIn(colName: string, collection: any[]): string {
        return `${colName} in (${collection.map(_ => "?").join(",")})`;
    }
}