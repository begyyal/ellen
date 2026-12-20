import { DType, IdName } from "xjs-common";
import { C_IdName } from "./id-name";

export interface TagType extends IdName {
    color: string;
    sortOrder: number;
}
export class C_TagType extends C_IdName implements TagType {
    @DType.string
    @DType.required("")
    color: string = "";
    @DType.number
    @DType.required(-1)
    sortOrder: number = -1;
}