import { DType, IdName } from "xjs-common";
import { C_IdName } from "./id-name";
import { C_TagType, TagType } from "./tag-type";

export interface FileTag extends IdName {
    type?: TagType;
    key: string;
}
export class C_FileTag extends C_IdName implements FileTag {
    @DType.object(C_TagType)
    type?: TagType;
    @DType.string
    @DType.required("")
    key: string = "";
}