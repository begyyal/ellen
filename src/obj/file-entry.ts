import { DType, Type, Unique } from "xjs-common";

export interface FileEntry extends Unique {
    hash: string;
    type: string;
    name: string;
    file?: File;
    selected?: boolean;
    creationTime?: number;
    updateTime?: number;
    tags?: string[];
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
    @DType.array({ t: Type.string })
    tags?: string[] | undefined;
}