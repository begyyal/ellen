import { FileManager } from "./domain/file-manager";
import { RecordStorage } from "./infra/record-storage";

export class Ellen {
    private constructor(
        public readonly recordStorage: RecordStorage,
        public readonly fileManager: FileManager) { }
    static async newi(): Promise<Ellen> {
        const rs = await RecordStorage.newi();
        const fm = new FileManager();
        return new this(rs, fm);
    }
}