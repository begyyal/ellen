import { s_appSymbol, s_bgSymbol } from "@/const/config";
import { ElnConfig } from "@/obj/eln-config";
import { ILogObj, Logger } from "tslog";
import { fileTransport } from "tslog/transports/file";
import { getAppDir, getAppLocalDir, joinPath, UFile } from "xjs-node";

export class ElnContext {
    private readonly l: Logger<ILogObj>;
    private constructor(
        public readonly isDev: boolean,
        public readonly dir: {
            root: string,
            local: string,
            config: string,
            data: string,
            storage: string
        },
        public readonly config: ElnConfig) {
        this.l = new Logger();
        this.l.attachTransport(fileTransport({ path: "info.txt", append: true }));
    }
    static async newi(): Promise<ElnContext> {
        const isDev = process.env.NODE_ENV === 'development';
        const rootDir = isDev ? process.cwd() : getAppDir(s_bgSymbol, s_appSymbol);
        const localDir = getAppLocalDir(s_bgSymbol, s_appSymbol);
        const dir = {
            root: rootDir, local: localDir,
            config: joinPath(rootDir, "config"),
            data: joinPath(localDir, "data"),
            storage: joinPath(localDir, "storage")
        };
        UFile.mkdir(dir.data);
        UFile.mkdir(dir.storage);
        const conf = await ElnConfig.load(dir.config);
        return new this(isDev, dir, conf);
    }
    info(v: any, ...extra: any[]): void { this.l.info(v, ...extra); }
    warn(v: any, ...extra: any[]): void { this.l.warn(v, ...extra); }
    error(v: any, ...extra: any[]): void { this.l.error(v, ...extra); }
}