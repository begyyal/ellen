import { DType, Unique } from "xjs-common";
import { C_FileTag, FileTag } from "./file-tag";

export interface FileEntry extends Unique {
    hash: string;
    type: string;
    name: string;
    file?: File;
    selected?: boolean;
    creationTime?: number;
    updateTime?: number;
    tags?: FileTag[];
}
export class C_FileEntry implements FileEntry {
    @DType.required(-1)
    @DType.number
    id: number = -1;
    @DType.required("")
    @DType.string
    hash: string = "";
    @DType.required("")
    @DType.string
    type: string = "";
    @DType.required("")
    @DType.string
    name: string = "";
    @DType.number
    creationTime?: number | undefined;
    @DType.number
    updateTime?: number | undefined;
    @DType.array(C_FileTag)
    tags?: FileTag[] | undefined;
}