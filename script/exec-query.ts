import { s_appSymbol, s_bgSymbol } from "@/const/config";
import { DatabaseSync } from "node:sqlite";
import { getAppLocalDir, joinPath } from "xjs-node";

(async () => {
    const q = process.argv[2]?.trim();
    if (!q) return;
    const localDir = getAppLocalDir(s_bgSymbol, s_appSymbol);
    const db = new DatabaseSync(joinPath(localDir, "data", "main.db"));
    db.prepare(q).all().forEach(r => console.log(r));
})().catch(e => console.error(e));