import { s_appSymbol, s_bgSymbol } from "@/const/config";
import { DatabaseSync } from "node:sqlite";
import { getAppLocalDir, joinPath, UFile } from "xjs-node";

const sqlPath = [__dirname, "temp-query.sql"];
(async () => {
    let q = process.argv[2]?.trim();
    if (!q && !UFile.exists(sqlPath)) return;
    const localDir = getAppLocalDir(s_bgSymbol, s_appSymbol);
    const db = new DatabaseSync(joinPath(localDir, "data", "main.db"));
    if (q) db.prepare(q).all().forEach(r => console.log(r));
    else db.exec(await UFile.read(sqlPath, "utf-8"));
})().catch(e => console.error(e));