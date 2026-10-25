import { SearchResult } from "@/obj/search-result";
import { joinPath } from "xjs-node";

export class SearchEngine {
    constructor() { }
    async exe({ tags, noTags }: { tags?: string[], noTags?: boolean }): Promise<SearchResult[]> {
        elnc.info(`search engine starts. | tags:${tags} noTags:${!!noTags}`);
        const entries = ellen.recordStorage.selectFileEntries({ tags, noTags }) as SearchResult[];
        entries.map(e => e.imagePath = joinPath(elnc.dir.storage, e.id.toString()));
        return entries;
    }
}