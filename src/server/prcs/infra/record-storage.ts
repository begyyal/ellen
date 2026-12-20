import { DatabaseSync } from "node:sqlite";
import { joinPath, UFile } from "xjs-node";
import { FileEntry } from "@/obj/file-entry";
import { Array2, IdName, UArray } from "xjs-common";
import { FileTag } from "@/obj/file-tag";
import { TagType } from "@/obj/tag-type";
import { genTagKey } from "@/func/u";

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
        const q = `insert into files(name, hash, type, creationTime, updateTime) values${entries.map(_ => "(?, ?, ?, ?, ?)").join(",")} returning id,name,hash;`;
        const stmt = this._db.prepare(q);
        const results = stmt.all(...entries.flatMap(e => [e.name, e.hash, e.type, e.creationTime!, e.updateTime!])) as (IdName & { hash: string })[];
        const hash2id = Array2.map(results, e => e.hash, { accumulate: false });
        entries.forEach(e => e.id = hash2id.get(e.hash)?.id!);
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
    selectFileEntries({ tagIds = [], noTags }: { tagIds?: number[], noTags?: boolean }): FileEntry[] {
        const selectAll = !noTags && tagIds.length === 0;
        let qWhere = "";
        if (!selectAll) qWhere = `where ${noTags
            ? `t.id is null`
            : `f.id in (select file_id from file2tag where ${this.generateWhereIn("tag_id", tagIds)})`}`;
        const q = `
            select f.*,json_group_array(
                json_object(
                    'name',t.name,
                    'id',t.id,
                    'type',json_object(
                        'id',tt.id,
                        'name',tt.name,
                        'color',tt.color,
                        'sortOrder',tt.sort_order))) as tags
            from files as f 
            left join file2tag as ft on f.id = ft.file_id 
            left join tags as t on t.id = ft.tag_id
            left join tag_types as tt on t.type_id = tt.id
            ${qWhere} group by f.id;`;
        return this._db.prepare(q).all(...(noTags ? [] : tagIds))
            .map(r => ({
                ...r,
                tags: (JSON.parse(r.tags as string) as FileTag[])?.filter(t => t.id)?.map(normalizeTagType)?.sort((a, b) => b.id - a.id)
            })) as FileEntry[];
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
            if (entry.tags && entry.tags.length > 0) {
                entry.tags = UArray.distinct(this.insertTags(entry.tags).concat(entry.tags).filter(t => t.id > 0), { k: "id" });
                q = `delete from file2tag where file_id = ${entry.id};`
                this._db.exec(q);
                q = `insert into file2tag (file_id, tag_id) values${entry.tags.map(t => `(${entry.id},${t.id})`).join(",")};`;
                this._db.exec(q);
            }
            this.deleteUnusedTags();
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
    insertTags(tags: FileTag[]): FileTag[] {
        const _tags = tags.filter(t => !(t.id > 0));
        if (_tags.length === 0) return tags;
        return this._db.prepare(`
            insert into tags(name,type_id) values${_tags.map(_ => "(?,?)").join(",")} 
            on conflict(name,type_id) do update set name = name
            returning *;`)
            .all(..._tags.flatMap(t => [t.name, t.type?.id ?? null])) as any as FileTag[];
    }
    selectTags({ typeId, prefix }: { typeId?: number, prefix?: string } = {}): FileTag[] {
        const whereConds = [typeId ? `type_id = ${typeId}` : "type_id is null"];
        if (prefix) whereConds.push(`t.name like '${prefix}%'`);
        const qWhere = whereConds.length === 0 ? "" : `where ${whereConds.join(" and ")}`;
        return this._db.prepare(`
            select t.id,t.name,json_object('id',tt.id,'name',tt.name,'color',tt.color,'sortOrder',tt.sort_order) as type
            from tags as t 
            left join tag_types as tt on type_id = tt.id 
            ${qWhere};`).all().map(r => normalizeTagType({ ...r, type: JSON.parse(r.type as string) } as FileTag));
    }
    deleteUnusedTags(): void {
        const q = `delete from tags where not exists (select 1 from file2tag as ft where ft.tag_id = id);`;
        this._db.exec(q);
    }
    insertFile2tag(rels: { fileId: number, tagId: number }[]): void {
        if (rels.length === 0) return;
        this._db.prepare(`insert into file2tag(file_id, tag_id) values${rels.map(_ => "(?,?)").join(",")};`).run(...rels.flatMap(r => [r.fileId, r.tagId]));
    }
    selectTagTypes(): TagType[] {
        return this._db.prepare("select *,sort_order as sortOrder from tag_types;").all() as any as TagType[];
    }
    updateTagType(tt: TagType): void {
        const q = `update tag_types
            set name = '${tt.name}',
                color = '${tt.color}',
                sort_order = ${tt.sortOrder}
            where id = ${tt.id};`;
        this._db.exec(q);
    }
    deleteTagTypes(ids: number[] = []): void {
        if (ids.length === 0) return;
        this._db.prepare(`delete from tag_types where ${this.generateWhereIn("id", ids)};`).all(...ids);
    }
    insertTagTypes(type: TagType): TagType {
        const ret = this._db.prepare(`insert into tag_types(name,color) values('${type.name}','${type.color}') returning *;`).all() as any as TagType[];
        return ret[0];
    }
    private generateWhereIn(colName: string, collection: any[]): string {
        return `${colName} in (${collection.map(_ => "?").join(",")})`;
    }
}
function normalizeTagType(t: FileTag): FileTag {
    if (t.type && !t.type.id) t.type = undefined;
    t.key = genTagKey(t.name, t.type);
    return t;
}