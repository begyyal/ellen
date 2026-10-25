import { s_appSymbol, s_bgSymbol } from "@/const/config";
import { getAppLocalDir, joinPath, UFile } from "xjs-node";

(async () => {
    const localDir = getAppLocalDir(s_bgSymbol, s_appSymbol);
    await UFile.rm(localDir);
    // await UFile.rm(joinPath(localDir, "data"));
    // await UFile.rm(joinPath(localDir, "storage"));
})();