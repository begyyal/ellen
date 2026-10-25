import { UObj, UType } from "xjs-common";
import { UFile } from "xjs-node";

export class ElnConfig {
    constructor() { }
    static async load(confDir: string): Promise<ElnConfig> {
        const p = [confDir, "config.json"];
        if (!UFile.exists(p)) throw new Error("no config file was found.");
        const conf = new this();
        UObj.assignProperties(conf, await UFile.readAsJson(p), { keepDtypeClass: true });
        const invalid = UType.validate(conf);
        if (invalid.length > 0) throw new Error(`eln config has an invalid format. ${invalid}`);
        return conf;
    }
}