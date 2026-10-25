import { FileManager } from "./domain/file-manager";
import { SearchEngine } from "./domain/search-engine";
import { RecordStorage } from "./infra/record-storage";

export class Ellen {
    private constructor(
        public readonly searchEngine: SearchEngine,
        public readonly recordStorage: RecordStorage,
        public readonly fileManager: FileManager) { }
    static async newi(): Promise<Ellen> {
        const se = new SearchEngine();
        const rs = await RecordStorage.newi();
        const fm = new FileManager();
        return new this(se, rs, fm);
    }
}