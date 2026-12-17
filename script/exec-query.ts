import { s_appSymbol, s_bgSymbol } from "@/const/config";
import { DatabaseSync } from "node:sqlite";
import { getAppLocalDir, joinPath, UFile } from "xjs-node";

const sqlPath = [__dirname, "temp-query.sql"];
(async () => {
    let q = process.argv[2]?.trim();
    if (UFile.exists(sqlPath)) q = await UFile.read(sqlPath, "utf-8");
    if (!q) return;
    const localDir = getAppLocalDir(s_bgSymbol, s_appSymbol);
    const db = new DatabaseSync(joinPath(localDir, "data", "main.db"));
    db.prepare(q).all().forEach(r => console.log(r));
})().catch(e => console.error(e));