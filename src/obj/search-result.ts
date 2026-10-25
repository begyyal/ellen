import { FileEntry } from "./file-entry";

export interface SearchResult extends FileEntry {
    imagePath: string;
}